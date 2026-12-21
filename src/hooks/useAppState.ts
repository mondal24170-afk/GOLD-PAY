import { useCallback, useEffect, useState } from 'react';
import {
  BOOST_BASE_DAILY_USES,
  BOOST_BONUS_THRESHOLD,
  formatINR,
  formatLedgerTimestamp,
  generateLedgerId,
  getOrderRewardDetails,
  getTodayDateKey,
  INITIAL_TASKS,
  SELL_BOOST_DURATION_MS,
  WALLET_EXPIRY_MS,
  ZERO_TEAM_TIERS,
} from '../data/mockData';
import {
  AdminOrderRequest,
  AppState,
  DailyArchiveEntry,
  EarnOrder,
  PointsLedgerEntry,
  SellerWallet,
  TaskItem,
  ToastMessage,
} from '../types';
import { pushAdminOrderRequest, recordUsedUtr } from '../utils/adminLedger';

const LEGACY_STORAGE_KEY = 'goldpay_3d_zero_state_v3';
const getStorageKey = (accountId?: string) =>
  accountId ? `goldpay_3d_zero_state_v4_${accountId}` : LEGACY_STORAGE_KEY;

const createZeroState = (dateKey = getTodayDateKey()): AppState => ({
  lastResetDate: dateKey,
  boostResetDate: dateKey,
  loggedOut: false,
  balance: 0,
  buyQuantity: 0,
  buyAmount: 0,
  sellToday: 0,
  sellCount: 0,
  totalRevenue: 0,
  shareCount: 0,
  rebateCount: 0,
  rebateTotal: 0,
  teamAdditionsToday: 0,
  milestoneOrdersCompleted: 0,
  referralMilestoneClaimed: false,
  referrals: [],
  firstTimeOfferUsed: false,
  hasPlacedQualifyingOrder: false,
  teamTiers: ZERO_TEAM_TIERS.map((t) => ({ ...t })),
  rebateFeed: [],
  tasks: INITIAL_TASKS.map((t) => ({ ...t })),
  orderHistory: [],
  pointsLedger: [],
  dailyArchives: [],
  sellerWallets: [], // strictly ZERO pre-added wallets
  expiredWalletNotice: false,
  boostsUsedToday: 0,
  bonusBoostEarnedToday: false,
  sellBoostEndsAt: null,
  walletBound: false,
  walletAddress: '',
  walletApp: 'UPI Vault',
  telegramBound: false,
  telegramHandle: '',
  lastUpdatedAt: formatLedgerTimestamp().timestamp,
});

const pruneExpiredWallets = (
  wallets: SellerWallet[],
  existingNotice: boolean
): { wallets: SellerWallet[]; expiredNotice: boolean; removedCount: number } => {
  const now = Date.now();
  const valid = wallets.filter(
    (w) => typeof w.addedAt === 'number' && now - w.addedAt < WALLET_EXPIRY_MS
  );
  const removedCount = wallets.length - valid.length;
  if (valid.length > 0 && !valid.some((w) => w.isPrimary)) {
    valid[0] = { ...valid[0], isPrimary: true };
  }
  return {
    wallets: valid,
    expiredNotice: removedCount > 0 ? true : existingNotice,
    removedCount,
  };
};

const applyDailyRolloverAndExpiry = (prev: AppState): AppState => {
  const today = getTodayDateKey();
  const pruned = pruneExpiredWallets(prev.sellerWallets, prev.expiredWalletNotice);

  let next: AppState = {
    ...prev,
    sellerWallets: pruned.wallets,
    expiredWalletNotice: pruned.expiredNotice,
  };

  if (prev.boostResetDate !== today) {
    next = {
      ...next,
      boostResetDate: today,
      boostsUsedToday: 0,
      bonusBoostEarnedToday: false,
      sellBoostEndsAt:
        prev.sellBoostEndsAt && prev.sellBoostEndsAt > Date.now()
          ? prev.sellBoostEndsAt
          : null,
    };
  }

  if (prev.lastResetDate !== today) {
    const hasActivity =
      prev.buyQuantity > 0 ||
      prev.buyAmount > 0 ||
      prev.sellToday > 0 ||
      prev.totalRevenue > 0 ||
      prev.rebateTotal > 0;

    const archivedEntry: DailyArchiveEntry | null = hasActivity
      ? {
          date: prev.lastResetDate,
          buyQuantity: prev.buyQuantity,
          buyAmount: prev.buyAmount,
          sellToday: prev.sellToday,
          totalRevenue: prev.totalRevenue,
          rebatesEarned: prev.rebateTotal,
          teamMembers: prev.teamTiers.reduce((sum, t) => sum + t.members, 0),
        }
      : null;

    next = {
      ...next,
      lastResetDate: today,
      balance: 0,
      buyQuantity: 0,
      buyAmount: 0,
      sellToday: 0,
      sellCount: 0,
      totalRevenue: 0,
      rebateTotal: 0,
      teamAdditionsToday: 0,
      dailyArchives: archivedEntry
        ? [archivedEntry, ...prev.dailyArchives.slice(0, 29)]
        : prev.dailyArchives,
      lastUpdatedAt: formatLedgerTimestamp().timestamp,
    };
  }

  return next;
};

const migrateTasks = (saved?: TaskItem[]): TaskItem[] => {
  if (!Array.isArray(saved) || saved.length === 0) {
    return INITIAL_TASKS.map((t) => ({ ...t }));
  }
  const byId = new Map(saved.map((t) => [t.id, t]));
  return INITIAL_TASKS.map((template) => {
    const existing = byId.get(template.id);
    if (!existing) return { ...template };
    return {
      ...template,
      claimed: Boolean(existing.claimed),
    };
  });
};

const loadState = (storageKey: string): AppState => {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return createZeroState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createZeroState(parsed.lastResetDate || getTodayDateKey());
    const merged: AppState = {
      ...defaults,
      ...parsed,
      boostResetDate: parsed.boostResetDate || defaults.boostResetDate,
      tasks: migrateTasks(parsed.tasks),
      teamTiers:
        Array.isArray(parsed.teamTiers) && parsed.teamTiers.length === 3
          ? parsed.teamTiers
          : defaults.teamTiers,
      rebateFeed: [],
      referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
      firstTimeOfferUsed: Boolean(parsed.firstTimeOfferUsed),
      hasPlacedQualifyingOrder: Boolean(parsed.hasPlacedQualifyingOrder),
      orderHistory: Array.isArray(parsed.orderHistory) ? parsed.orderHistory : [],
      pointsLedger: Array.isArray(parsed.pointsLedger) ? parsed.pointsLedger : [],
      dailyArchives: Array.isArray(parsed.dailyArchives) ? parsed.dailyArchives : [],
      sellerWallets: Array.isArray(parsed.sellerWallets) ? parsed.sellerWallets : [],
      expiredWalletNotice: Boolean(parsed.expiredWalletNotice),
      boostsUsedToday:
        typeof parsed.boostsUsedToday === 'number' ? parsed.boostsUsedToday : 0,
      bonusBoostEarnedToday: Boolean(parsed.bonusBoostEarnedToday),
      sellBoostEndsAt:
        typeof parsed.sellBoostEndsAt === 'number' && parsed.sellBoostEndsAt > Date.now()
          ? parsed.sellBoostEndsAt
          : null,
      teamAdditionsToday:
        typeof parsed.teamAdditionsToday === 'number' ? parsed.teamAdditionsToday : 0,
      milestoneOrdersCompleted:
        typeof parsed.milestoneOrdersCompleted === 'number'
          ? parsed.milestoneOrdersCompleted
          : 0,
      referralMilestoneClaimed: Boolean(parsed.referralMilestoneClaimed),
    };
    return applyDailyRolloverAndExpiry(merged);
  } catch {
    return createZeroState();
  }
};

export const isFirstTimeOfferEligible = (state: AppState): boolean =>
  !state.firstTimeOfferUsed &&
  !state.hasPlacedQualifyingOrder &&
  !state.orderHistory.some((o) => o.status !== 'Locked' && o.amount >= 100);

export const getTaskProgress = (state: AppState, task: TaskItem): number => {
  switch (task.conditionKey) {
    case 'free_welcome':
      return 1;
    case 'orders_completed':
      return state.milestoneOrdersCompleted;
    default:
      return 0;
  }
};

export const getBoostStats = (state: AppState) => {
  const totalAllowed = BOOST_BASE_DAILY_USES + (state.bonusBoostEarnedToday ? 1 : 0);
  const remaining = Math.max(0, totalAllowed - state.boostsUsedToday);
  return { totalAllowed, remaining };
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useAppState(accountId?: string) {
  const storageKey = getStorageKey(accountId);
  const [state, setState] = useState<AppState>(() => loadState(storageKey));
  const [loadedKey, setLoadedKey] = useState<string>(storageKey);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Reload isolated per-account state whenever the logged-in account changes
  useEffect(() => {
    if (loadedKey === storageKey) return;
    setState(loadState(storageKey));
    setLoadedKey(storageKey);
  }, [loadedKey, storageKey]);

  useEffect(() => {
    if (loadedKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [loadedKey, state, storageKey]);

  const showToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'gold') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Periodic 24h rollover + 10-day wallet auto-expiry check
  useEffect(() => {
    const checkRollover = () => {
      setState((prev) => {
        const next = applyDailyRolloverAndExpiry(prev);
        if (next.lastResetDate !== prev.lastResetDate) {
          showToast(
            'Daily 24h Reset Complete',
            `Previous day archived · Stats reset for ${next.lastResetDate}`,
            'blue'
          );
        } else if (next.sellerWallets.length < prev.sellerWallets.length) {
          showToast(
            'Wallet Expired',
            'Wallet expired after 10 days — re-add to continue.',
            'crimson'
          );
        }
        return next;
      });
    };

    const interval = window.setInterval(checkRollover, 60_000);
    window.addEventListener('visibilitychange', checkRollover);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('visibilitychange', checkRollover);
    };
  }, [showToast]);

  const receiveOrder = useCallback(
    (
      order: EarnOrder,
      meta?: {
        status?: 'Completed' | 'System Check' | 'Pending' | 'Locked';
        orderCode?: string;
        utr?: string;
        methodName?: string;
        userMeta?: {
          userId: string;
          userName: string;
          userMobile: string;
        };
      }
    ) => {
      const { reward, finalAmount } = getOrderRewardDetails(order);
      const { timestamp, dateKey } = formatLedgerTimestamp();
      const status = meta?.status ?? 'Completed';
      const isLocked = status === 'Locked';
      const isSell = order.tab === 'sell';
      let grantedBonusBoost = false;

      if (!isLocked && meta?.orderCode && meta?.userMeta) {
        pushAdminOrderRequest({
          id: `adm-ord-${Date.now()}`,
          orderCode: meta.orderCode,
          userId: meta.userMeta.userId,
          userName: meta.userMeta.userName,
          userMobile: meta.userMeta.userMobile,
          tab: order.tab,
          level: order.level,
          amount: order.amount,
          reward,
          finalAmount,
          utr: meta.utr,
          methodName: meta.methodName,
          timestamp,
          status: 'Pending',
        });
      }

      setState((prev) => {
        const rolled = applyDailyRolloverAndExpiry(prev);
        const nextBuyAmount =
          isLocked || isSell ? rolled.buyAmount : round2(rolled.buyAmount + order.amount);
        const nextSellToday =
          isLocked || !isSell ? rolled.sellToday : round2(rolled.sellToday + order.amount);

        const qualifiesForBonus =
          !isLocked &&
          !rolled.bonusBoostEarnedToday &&
          (order.amount > BOOST_BONUS_THRESHOLD ||
            nextBuyAmount + nextSellToday > BOOST_BONUS_THRESHOLD);

        if (qualifiesForBonus) {
          grantedBonusBoost = true;
        }

        const ledgerEntry: PointsLedgerEntry = isLocked
          ? {
              id: generateLedgerId('WH'),
              timestamp,
              dateKey,
              type: 'Order Withholding',
              detail: `${order.tab.toUpperCase()} ${order.level} locked${meta?.orderCode ? ` · ${meta.orderCode.slice(-6)}` : ''}`,
              amount: order.amount,
              direction: 'debit',
            }
          : isSell
            ? {
                id: generateLedgerId('SL'),
                timestamp,
                dateKey,
                type: 'Sell Settlement',
                detail: `${order.level} settlement ₹${formatINR(order.amount)} + ₹${formatINR(reward)} reward`,
                amount: round2(order.amount + reward),
                direction: 'credit',
              }
            : {
                id: generateLedgerId(order.isFirstTimeOffer ? 'WO' : 'OR'),
                timestamp,
                dateKey,
                type: order.isFirstTimeOffer
                  ? 'First-Time Welcome Offer'
                  : `${order.tab.toUpperCase()} Order Reward`,
                detail: order.isFirstTimeOffer
                  ? `Welcome ₹${formatINR(order.amount, 0)} → +₹${formatINR(reward)} income${meta?.utr ? ` · UTR ${meta.utr}` : ''}`
                  : `Order ₹${formatINR(order.amount, 1)} (${order.level})${meta?.utr ? ` · UTR ${meta.utr}` : ''}`,
                amount: reward,
                direction: 'credit',
              };

        return {
          ...rolled,
          balance: isLocked
            ? round2(Math.max(0, rolled.balance))
            : isSell
              ? round2(rolled.balance + order.amount + reward)
              : round2(rolled.balance + reward),
          buyQuantity: isLocked || isSell ? rolled.buyQuantity : rolled.buyQuantity + 1,
          buyAmount: nextBuyAmount,
          sellToday: nextSellToday,
          sellCount: isLocked || !isSell ? rolled.sellCount : rolled.sellCount + 1,
          totalRevenue: isLocked ? rolled.totalRevenue : round2(rolled.totalRevenue + reward),
          milestoneOrdersCompleted: isLocked
            ? rolled.milestoneOrdersCompleted
            : rolled.milestoneOrdersCompleted + 1,
          firstTimeOfferUsed:
            !isLocked && order.isFirstTimeOffer ? true : rolled.firstTimeOfferUsed,
          hasPlacedQualifyingOrder:
            !isLocked && order.amount >= 100 ? true : rolled.hasPlacedQualifyingOrder,
          bonusBoostEarnedToday: qualifiesForBonus ? true : rolled.bonusBoostEarnedToday,
          orderHistory: [
            {
              id: `ord-${Date.now()}`,
              tab: order.tab,
              level: order.level,
              amount: order.amount,
              reward,
              finalAmount,
              timestamp,
              status,
              orderCode: meta?.orderCode,
              utr: meta?.utr,
              methodName: meta?.methodName,
            },
            ...rolled.orderHistory.slice(0, 49),
          ],
          pointsLedger: [ledgerEntry, ...rolled.pointsLedger.slice(0, 99)],
          lastUpdatedAt: timestamp,
        };
      });

      if (status === 'System Check') {
        showToast(
          isSell ? 'Sell Settlement Credited' : 'Pending Verification · System Check',
          isSell
            ? `+₹${formatINR(order.amount + reward)} added to balance & ledger`
            : `₹${formatINR(order.amount, 1)} submitted${meta?.utr ? ` (UTR: ${meta.utr})` : ''} · +₹${formatINR(reward)} reward logged`,
          'blue'
        );
      } else if (isLocked) {
        showToast(
          'Order Locked · Withholding Logged',
          `Order ${meta?.orderCode?.slice(-8) ?? ''} recorded as debit in Points Details.`,
          'crimson'
        );
      } else {
        showToast(
          `Order Completed · +₹${formatINR(reward)}`,
          `₹${formatINR(order.amount, 1)} ${order.tab.toUpperCase()} → Ledger updated`,
          'gold'
        );
      }

      if (grantedBonusBoost) {
        window.setTimeout(() => {
          showToast(
            '+1 Bonus Sell Faster Boost Unlocked!',
            'You crossed ₹3,000+ in orders today.',
            'gold'
          );
        }, 450);
      }
    },
    [showToast]
  );

  const completeVerifiedOrder = useCallback(
    (
      order: EarnOrder,
      meta: {
        orderCode: string;
        utr: string;
        methodName?: string;
        receiverName: string;
        userMeta?: {
          userId: string;
          userName: string;
          userMobile: string;
        };
      }
    ) => {
      const { reward, finalAmount } = getOrderRewardDetails(order);
      const { timestamp, dateKey } = formatLedgerTimestamp();
      const isSell = order.tab === 'sell';
      const cleanUtr = meta.utr.replace(/\D/g, '');
      const totalCredit = round2(order.amount + reward);
      let grantedBonusBoost = false;

      // Record UTR globally so it can never be reused
      recordUsedUtr(cleanUtr, meta.orderCode);

      // Log verified transaction inside the Admin Panel ledger
      pushAdminOrderRequest({
        id: `adm-ord-${Date.now()}`,
        orderCode: meta.orderCode,
        userId: meta.userMeta?.userId ?? accountId ?? 'guest',
        userName: meta.userMeta?.userName ?? 'User',
        userMobile: meta.userMeta?.userMobile ?? 'N/A',
        tab: order.tab,
        level: order.level,
        amount: order.amount,
        reward,
        finalAmount,
        utr: cleanUtr,
        methodName: meta.methodName,
        timestamp,
        status: 'Approved',
      });

      setState((prev) => {
        const rolled = applyDailyRolloverAndExpiry(prev);
        const nextBuyAmount = isSell ? rolled.buyAmount : round2(rolled.buyAmount + order.amount);
        const nextSellToday = !isSell ? rolled.sellToday : round2(rolled.sellToday + order.amount);

        const qualifiesForBonus =
          !rolled.bonusBoostEarnedToday &&
          (order.amount > BOOST_BONUS_THRESHOLD ||
            nextBuyAmount + nextSellToday > BOOST_BONUS_THRESHOLD);

        if (qualifiesForBonus) {
          grantedBonusBoost = true;
        }

        const ledgerEntry: PointsLedgerEntry = {
          id: generateLedgerId(order.isFirstTimeOffer ? 'WO' : 'PS'),
          timestamp,
          dateKey,
          type: order.isFirstTimeOffer
            ? 'Verified First-Time Offer'
            : `${order.tab.toUpperCase()} Payment Success`,
          detail: `₹${formatINR(order.amount)} + ₹${formatINR(reward)} reward · ${meta.receiverName} · UTR ${cleanUtr}`,
          amount: totalCredit,
          direction: 'credit',
        };

        return {
          ...rolled,
          balance: round2(rolled.balance + totalCredit),
          buyQuantity: isSell ? rolled.buyQuantity : rolled.buyQuantity + 1,
          buyAmount: nextBuyAmount,
          sellToday: nextSellToday,
          sellCount: !isSell ? rolled.sellCount : rolled.sellCount + 1,
          totalRevenue: round2(rolled.totalRevenue + reward),
          milestoneOrdersCompleted: rolled.milestoneOrdersCompleted + 1,
          firstTimeOfferUsed: order.isFirstTimeOffer ? true : rolled.firstTimeOfferUsed,
          hasPlacedQualifyingOrder: order.amount >= 100 ? true : rolled.hasPlacedQualifyingOrder,
          bonusBoostEarnedToday: qualifiesForBonus ? true : rolled.bonusBoostEarnedToday,
          orderHistory: [
            {
              id: `ord-${Date.now()}`,
              tab: order.tab,
              level: order.level,
              amount: order.amount,
              reward,
              finalAmount: totalCredit,
              timestamp,
              status: 'Payment Success',
              orderCode: meta.orderCode,
              utr: cleanUtr,
              methodName: meta.methodName,
            },
            ...rolled.orderHistory.slice(0, 49),
          ],
          pointsLedger: [ledgerEntry, ...rolled.pointsLedger.slice(0, 99)],
          lastUpdatedAt: timestamp,
        };
      });

      showToast(
        'Payment Success!',
        `+₹${formatINR(totalCredit)} (₹${formatINR(order.amount, 0)} + ₹${formatINR(reward)} reward) credited`,
        'gold'
      );

      if (grantedBonusBoost) {
        window.setTimeout(() => {
          showToast(
            '+1 Bonus Sell Faster Boost Unlocked!',
            'You crossed ₹3,000+ in orders today.',
            'gold'
          );
        }, 450);
      }

      return { reward, totalCredit };
    },
    [accountId, showToast]
  );

  const resetAccountState = useCallback((newAccountId: string) => {
    const fresh = createZeroState();
    const key = getStorageKey(newAccountId);
    try {
      window.localStorage.setItem(key, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
    setLoadedKey(key);
    setState(fresh);
  }, []);

  const refreshBalance = useCallback(() => {
    setState((prev) => {
      const rolled = applyDailyRolloverAndExpiry(prev);
      showToast('Balance Synced', `Available: ₹${formatINR(rolled.balance)}`, 'blue');
      return {
        ...rolled,
        lastUpdatedAt: formatLedgerTimestamp().timestamp,
      };
    });
  }, [showToast]);

  const recordShareInvite = useCallback(() => {
    setState((prev) => {
      const rolled = applyDailyRolloverAndExpiry(prev);
      return {
        ...rolled,
        shareCount: rolled.shareCount + 1,
        lastUpdatedAt: formatLedgerTimestamp().timestamp,
      };
    });
  }, []);

  const claimTask = useCallback(
    (taskId: string) => {
      let claimedReward: number | null = null;
      let blockedReason: string | null = null;

      setState((prev) => {
        const rolled = applyDailyRolloverAndExpiry(prev);
        const task = rolled.tasks.find((t) => t.id === taskId);
        if (!task || task.claimed) return rolled;

        const progress = getTaskProgress(rolled, task);
        if (progress < task.targetCount) {
          blockedReason = `${progress}/${task.targetCount} completed`;
          return rolled;
        }

        const { timestamp, dateKey } = formatLedgerTimestamp();
        claimedReward = task.reward;

        const ledgerEntry: PointsLedgerEntry = {
          id: generateLedgerId('TK'),
          timestamp,
          dateKey,
          type: 'Task Claim Bonus',
          detail: task.title,
          amount: task.reward,
          direction: 'credit',
        };

        return {
          ...rolled,
          balance: round2(rolled.balance + task.reward),
          totalRevenue: round2(rolled.totalRevenue + task.reward),
          tasks: rolled.tasks.map((t) =>
            t.id === taskId ? { ...t, claimed: true } : t
          ),
          pointsLedger: [ledgerEntry, ...rolled.pointsLedger.slice(0, 99)],
          lastUpdatedAt: timestamp,
        };
      });

      if (blockedReason) {
        showToast('Task Locked', `Complete requirement first (${blockedReason}).`, 'crimson');
      } else if (claimedReward !== null) {
        showToast(
          'Task Reward Claimed',
          `+₹${formatINR(claimedReward)} credited & logged in Points Details.`,
          'gold'
        );
      }
    },
    [showToast]
  );



  const addSellerWallet = useCallback(
    (payload: {
      methodId: string;
      methodName: string;
      upiId: string;
      qrLabel: string;
      qrPreviewUrl?: string;
    }) => {
      const now = Date.now();
      const newWallet: SellerWallet = {
        id: `wallet-${now}`,
        methodId: payload.methodId,
        methodName: payload.methodName,
        upiId: payload.upiId.trim(),
        qrLabel: payload.qrLabel,
        qrPreviewUrl: payload.qrPreviewUrl,
        status: 'Normal',
        isPrimary: false,
        acceptingOrders: true,
        addedAt: now,
        createdAt: formatLedgerTimestamp(new Date(now)).timestamp,
      };
      setState((prev) => {
        const rolled = applyDailyRolloverAndExpiry(prev);
        const hasPrimary = rolled.sellerWallets.some((w) => w.isPrimary);
        return {
          ...rolled,
          expiredWalletNotice: false,
          sellerWallets: [
            { ...newWallet, isPrimary: !hasPrimary },
            ...rolled.sellerWallets,
          ],
          lastUpdatedAt: formatLedgerTimestamp(new Date(now)).timestamp,
        };
      });
      showToast(
        'Wallet Added',
        `${payload.methodName} (${payload.upiId.trim()}) saved for 10 days.`,
        'gold'
      );
    },
    [showToast]
  );

  const dismissExpiredWalletNotice = useCallback(() => {
    setState((prev) => ({ ...prev, expiredWalletNotice: false }));
  }, []);

  const toggleSellerWalletPause = useCallback((walletId: string) => {
    setState((prev) => ({
      ...prev,
      sellerWallets: prev.sellerWallets.map((w) => {
        if (w.id !== walletId) return w;
        const nextAccepting = !w.acceptingOrders;
        return {
          ...w,
          acceptingOrders: nextAccepting,
          status: nextAccepting ? 'Normal' : 'Paused',
        };
      }),
    }));
  }, []);

  const setPrimarySellerWallet = useCallback(
    (walletId: string) => {
      setState((prev) => ({
        ...prev,
        sellerWallets: prev.sellerWallets.map((w) => ({
          ...w,
          isPrimary: w.id === walletId,
        })),
      }));
      showToast('Primary Wallet Updated', 'Automatic payouts will route here.', 'blue');
    },
    [showToast]
  );

  const updateSellerWalletUpi = useCallback(
    (walletId: string, upiId: string) => {
      setState((prev) => ({
        ...prev,
        sellerWallets: prev.sellerWallets.map((w) =>
          w.id === walletId ? { ...w, upiId: upiId.trim() } : w
        ),
      }));
      showToast('UPI ID Updated', upiId.trim(), 'gold');
    },
    [showToast]
  );

  const removeSellerWallet = useCallback(
    (walletId: string) => {
      setState((prev) => {
        const remaining = prev.sellerWallets.filter((w) => w.id !== walletId);
        if (remaining.length > 0 && !remaining.some((w) => w.isPrimary)) {
          remaining[0] = { ...remaining[0], isPrimary: true };
        }
        return { ...prev, sellerWallets: remaining };
      });
      showToast('Wallet Removed', 'Wallet deleted from Seller Manager.', 'crimson');
    },
    [showToast]
  );

  const activateSellFaster = useCallback(() => {
    let activated = false;
    setState((prev) => {
      const rolled = applyDailyRolloverAndExpiry(prev);
      if (rolled.sellBoostEndsAt && rolled.sellBoostEndsAt > Date.now()) {
        return rolled;
      }
      const { remaining } = getBoostStats(rolled);
      if (remaining <= 0) {
        return rolled;
      }
      activated = true;
      return {
        ...rolled,
        boostsUsedToday: rolled.boostsUsedToday + 1,
        sellBoostEndsAt: Date.now() + SELL_BOOST_DURATION_MS,
      };
    });
    return activated;
  }, []);

  const bindWallet = useCallback(
    (walletApp: string, walletAddress: string) => {
      setState((prev) => ({
        ...prev,
        walletBound: true,
        walletApp,
        walletAddress: walletAddress.trim(),
      }));
      showToast('Wallet Bound', `${walletApp} saved in local session.`, 'gold');
    },
    [showToast]
  );

  const bindTelegram = useCallback(
    (handle: string) => {
      const normalized = handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`;
      setState((prev) => ({
        ...prev,
        telegramBound: true,
        telegramHandle: normalized,
      }));
      showToast('Telegram Bot Connected', `Alerts linked to ${normalized}`, 'blue');
    },
    [showToast]
  );

  const resetPasswordDemo = useCallback(() => {
    showToast('Password Updated', 'Local session password updated.', 'blue');
  }, [showToast]);

  const logout = useCallback(() => {
    const fresh = { ...createZeroState(), loggedOut: true };
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage restrictions
    }
    setState(fresh);
    showToast('Signed Out', 'Active session cleared and reset.', 'crimson');
  }, [showToast, storageKey]);

  const loginBack = useCallback(() => {
    setState((prev) => ({
      ...applyDailyRolloverAndExpiry(prev),
      loggedOut: false,
    }));
    showToast('Session Started', 'All live stats initialized from ₹0.00.', 'gold');
  }, [showToast]);

  const claimReferralMilestone = useCallback(() => {
    const MILESTONE_TARGET = 20;
    const MILESTONE_REWARD = 401;

    if (state.referralMilestoneClaimed) {
      showToast('Already Claimed', 'The ₹401 referral bonus is one-time only.', 'blue');
      return;
    }
    if (state.milestoneOrdersCompleted < MILESTONE_TARGET) {
      showToast(
        'Milestone Locked',
        `Complete ${MILESTONE_TARGET} tasks/orders first (${state.milestoneOrdersCompleted}/${MILESTONE_TARGET}).`,
        'crimson'
      );
      return;
    }

    const { timestamp, dateKey } = formatLedgerTimestamp();
    const ledgerEntry: PointsLedgerEntry = {
      id: generateLedgerId('RF'),
      timestamp,
      dateKey,
      type: 'Referral Milestone Bonus',
      detail: 'Refer & Earn ₹401 (20/20 completed)',
      amount: MILESTONE_REWARD,
      direction: 'credit',
    };

    setState((prev) => {
      const rolled = applyDailyRolloverAndExpiry(prev);
      if (rolled.referralMilestoneClaimed || rolled.milestoneOrdersCompleted < MILESTONE_TARGET) {
        return rolled;
      }
      return {
        ...rolled,
        balance: round2(rolled.balance + MILESTONE_REWARD),
        totalRevenue: round2(rolled.totalRevenue + MILESTONE_REWARD),
        referralMilestoneClaimed: true,
        pointsLedger: [ledgerEntry, ...rolled.pointsLedger.slice(0, 99)],
        lastUpdatedAt: timestamp,
      };
    });

    showToast(
      '₹401 Milestone Claimed!',
      '+₹401.00 credited to your balance & Points Details.',
      'gold'
    );
  }, [showToast, state.milestoneOrdersCompleted, state.referralMilestoneClaimed]);

  const applyAdminOrderDecision = useCallback(
    (
      orderCode: string,
      status: AdminOrderRequest['status'],
      amount: number,
      failureReason?: string
    ) => {
      const { timestamp, dateKey } = formatLedgerTimestamp();
      setState((prev) => {
        const rolled = applyDailyRolloverAndExpiry(prev);
        const target = rolled.orderHistory.find((item) => item.orderCode === orderCode);
        if (!target) return rolled;

        const alreadyApproved =
          target.status === 'Approved' || target.status === 'Payment Success';
        const trimmedReason = failureReason?.trim() || 'Rejected by admin';

        const nextHistory = rolled.orderHistory.map((item) =>
          item.orderCode === orderCode
            ? {
                ...item,
                status,
                failureReason: status === 'Failed' ? trimmedReason : undefined,
              }
            : item
        );

        let nextBalance = rolled.balance;
        let nextLedger = rolled.pointsLedger;

        if (status === 'Approved' && !alreadyApproved) {
          nextBalance = round2(Math.max(0, rolled.balance - amount));
          const entry: PointsLedgerEntry = {
            id: generateLedgerId('AP'),
            timestamp,
            dateKey,
            type: 'Admin Approved / Deducted',
            detail: `Order ${orderCode.slice(-8)} approved · ₹${formatINR(amount)} confirmed`,
            amount,
            direction: 'debit',
          };
          nextLedger = [entry, ...rolled.pointsLedger.slice(0, 99)];
        } else if (status === 'Failed' && target.status !== 'Failed') {
          const entry: PointsLedgerEntry = {
            id: generateLedgerId('FL'),
            timestamp,
            dateKey,
            type: 'Order Failed',
            detail: trimmedReason,
            amount: 0,
            direction: 'debit',
          };
          nextLedger = [entry, ...rolled.pointsLedger.slice(0, 99)];
        }

        return {
          ...rolled,
          balance: nextBalance,
          orderHistory: nextHistory,
          pointsLedger: nextLedger,
          lastUpdatedAt: timestamp,
        };
      });
    },
    []
  );

  const syncExternalBalanceUpdate = useCallback(
    (userId: string, newBalance: number, ledgerEntry: PointsLedgerEntry) => {
      if (accountId !== userId) return;
      setState((prev) => ({
        ...prev,
        balance: round2(newBalance),
        pointsLedger: [ledgerEntry, ...prev.pointsLedger.filter((e) => e.id !== ledgerEntry.id).slice(0, 99)],
        lastUpdatedAt: ledgerEntry.timestamp,
      }));
    },
    [accountId]
  );

  const activeTasks = state.tasks.filter((t) => !t.claimed);
  const pendingTaskCount = activeTasks.length;

  return {
    state,
    activeTasks,
    pendingTaskCount,
    toasts,
    showToast,
    dismissToast,
    receiveOrder,
    completeVerifiedOrder,
    resetAccountState,
    applyAdminOrderDecision,
    syncExternalBalanceUpdate,
    refreshBalance,
    recordShareInvite,
    claimTask,
    claimReferralMilestone,
    addSellerWallet,
    dismissExpiredWalletNotice,
    toggleSellerWalletPause,
    setPrimarySellerWallet,
    updateSellerWalletUpi,
    removeSellerWallet,
    activateSellFaster,
    bindWallet,
    bindTelegram,
    resetPasswordDemo,
    logout,
    loginBack,
  };
}

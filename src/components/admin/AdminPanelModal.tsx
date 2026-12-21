import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Delete,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  MinusCircle,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { AdminOrderRequest, PointsLedgerEntry, SupportTicket } from '../../types';
import {
  AdminAdjustmentRecord,
  deductUserAccountBalance,
  getAdminAdjustments,
  getAdminOrderQueue,
  getHiddenAdminRecord,
  getSupportTickets,
  getUserAccountBalance,
  HiddenAdminRecord,
  recordHiddenAdminLogin,
  replyToSupportTicket,
  updateAdminOrderStatus,
  verifyAdminCredentials,
  verifyAdminPin,
} from '../../utils/adminLedger';
import {
  getRegisteredAccounts,
  getStoredSession,
  RegisteredAccount,
} from '../../utils/authStorage';

type AdminStage = 'login' | 'pin' | 'dashboard';
type AdminTab = 'overview' | 'orders' | 'support';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  initialUnlocked?: boolean;
  activeUserId?: string;
  activeUserBalance?: number;
  onOrderDecision: (
    orderCode: string,
    status: AdminOrderRequest['status'],
    amount: number,
    failureReason?: string
  ) => void;
  onUserBalanceAdjusted?: (
    userId: string,
    newBalance: number,
    ledgerEntry: PointsLedgerEntry
  ) => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

const ORDER_STATUS_STYLE: Record<AdminOrderRequest['status'], string> = {
  Pending: 'border-[#F5B942]/45 bg-[#F5B942]/14 text-[#FFD372]',
  Processing: 'border-[#38BDF8]/45 bg-[#38BDF8]/14 text-[#7DD3FC]',
  Approved: 'border-emerald-400/45 bg-emerald-500/14 text-emerald-300',
  Failed: 'border-[#EF4444]/45 bg-[#EF4444]/14 text-[#FCA5A5]',
};

const TICKET_STATUS_STYLE: Record<SupportTicket['status'], string> = {
  Open: 'border-[#F5B942]/45 bg-[#F5B942]/14 text-[#FFD372]',
  Replied: 'border-[#38BDF8]/45 bg-[#38BDF8]/14 text-[#7DD3FC]',
  Resolved: 'border-emerald-400/45 bg-emerald-500/14 text-emerald-300',
};

export function AdminPanelModal({
  open,
  onClose,
  initialUnlocked = false,
  activeUserId,
  activeUserBalance,
  onOrderDecision,
  onUserBalanceAdjusted,
  onToast,
}: AdminPanelModalProps) {
  const [stage, setStage] = useState<AdminStage>(initialUnlocked ? 'dashboard' : 'login');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Login stage state
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [verifyingLogin, setVerifyingLogin] = useState(false);

  // PIN stage state
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinShake, setPinShake] = useState(false);
  const [verifyingPin, setVerifyingPin] = useState(false);

  // Dashboard data
  const [accounts, setAccounts] = useState<RegisteredAccount[]>([]);
  const [userBalances, setUserBalances] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<AdminOrderRequest[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [adjustments, setAdjustments] = useState<AdminAdjustmentRecord[]>([]);
  const [hiddenAdmin, setHiddenAdmin] = useState<HiddenAdminRecord | null>(null);
  const [hasActiveSession, setHasActiveSession] = useState(false);

  // Adjust / Deduct Balance state
  const [adjustingUserId, setAdjustingUserId] = useState<string | null>(null);
  const [deductAmount, setDeductAmount] = useState('');
  const [deductReason, setDeductReason] = useState('');
  const [allowNegative, setAllowNegative] = useState(false);
  const [adjustError, setAdjustError] = useState('');

  // Order fail reason UI
  const [failingOrderCode, setFailingOrderCode] = useState<string | null>(null);
  const [failReason, setFailReason] = useState('');

  // Support reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const refreshData = useCallback(() => {
    const loadedAccounts = getRegisteredAccounts();
    const balancesMap: Record<string, number> = {};
    for (const acc of loadedAccounts) {
      balancesMap[acc.id] =
        acc.id === activeUserId && typeof activeUserBalance === 'number'
          ? Math.round(activeUserBalance * 100) / 100
          : getUserAccountBalance(acc.id);
    }
    setAccounts(loadedAccounts);
    setUserBalances(balancesMap);
    setOrders(getAdminOrderQueue());
    setTickets(getSupportTickets());
    setAdjustments(getAdminAdjustments());
    setHiddenAdmin(getHiddenAdminRecord());
    setHasActiveSession(Boolean(getStoredSession()));
  }, [activeUserBalance, activeUserId]);

  // Safe body scroll lock & stage sync when modal opens
  useEffect(() => {
    if (!open) return;
    if (initialUnlocked) {
      setStage('dashboard');
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    refreshData();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [initialUnlocked, open, refreshData]);

  // Reset sensitive inputs when closed
  useEffect(() => {
    if (!open) {
      setPassword('');
      setShowPassword(false);
      setLoginError('');
      setPin('');
      setPinError('');
      setFailingOrderCode(null);
      setFailReason('');
    }
  }, [open]);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const digits = mobile.replace(/\D/g, '');
    if (!digits || !password) {
      setLoginError('Enter admin mobile number and password.');
      return;
    }
    setVerifyingLogin(true);
    const valid = await verifyAdminCredentials(digits, password);
    setVerifyingLogin(false);
    if (!valid) {
      setLoginError('Invalid admin credentials.');
      return;
    }
    setPassword('');
    setPin('');
    setPinError('');
    setStage('pin');
  };

  const triggerPinSubmit = useCallback(
    async (candidatePin: string) => {
      setVerifyingPin(true);
      const valid = await verifyAdminPin(candidatePin);
      setVerifyingPin(false);
      if (!valid) {
        setPinError('Incorrect PIN');
        setPinShake(true);
        setPin('');
        window.setTimeout(() => setPinShake(false), 450);
        return;
      }
      const record = recordHiddenAdminLogin();
      setHiddenAdmin(record);
      refreshData();
      setPin('');
      setPinError('');
      setStage('dashboard');
      onToast('Admin Console Unlocked', 'Hidden admin record synced to ledger.', 'gold');
    },
    [onToast, refreshData]
  );

  const handlePinKeyPress = useCallback(
    (digit: string) => {
      if (verifyingPin || stage !== 'pin') return;
      setPinError('');
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = `${prev}${digit}`;
        if (next.length === 4) {
          void triggerPinSubmit(next);
        }
        return next;
      });
    },
    [stage, triggerPinSubmit, verifyingPin]
  );

  const handlePinDelete = useCallback(() => {
    if (verifyingPin || stage !== 'pin') return;
    setPinError('');
    setPin((prev) => prev.slice(0, -1));
  }, [stage, verifyingPin]);

  // Physical keyboard support for PIN stage
  useEffect(() => {
    if (!open || stage !== 'pin') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handlePinKeyPress(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handlePinDelete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePinDelete, handlePinKeyPress, open, stage]);

  const handleLockAdmin = () => {
    setStage('login');
    setMobile('');
    setPassword('');
    setPin('');
    setPinError('');
    setLoginError('');
    onToast('Admin Locked', 'Admin console locked securely.', 'blue');
  };

  const handleOrderAction = (
    order: AdminOrderRequest,
    status: AdminOrderRequest['status'],
    reason?: string
  ) => {
    const trimmedReason = status === 'Failed' ? (reason ?? '').trim() || 'Rejected by admin' : undefined;
    const nextOrders = updateAdminOrderStatus(order.orderCode, status, trimmedReason);
    setOrders(nextOrders);
    onOrderDecision(order.orderCode, status, order.amount, trimmedReason);
    setFailingOrderCode(null);
    setFailReason('');
    onToast(
      `Order ${status}`,
      status === 'Failed'
        ? `Reason sent to ${order.userName}: ${trimmedReason}`
        : `${order.orderCode.slice(-8)} · ₹${formatINR(order.amount)} updated`,
      status === 'Approved' ? 'gold' : status === 'Failed' ? 'crimson' : 'blue'
    );
  };

  const handleReplySubmit = (ticket: SupportTicket, status: 'Replied' | 'Resolved') => {
    const draft = (replyDrafts[ticket.id] ?? '').trim();
    if (!draft && status === 'Replied' && !ticket.adminReply) {
      onToast('Reply Required', 'Enter a reply message before sending.', 'crimson');
      return;
    }
    const nextTickets = replyToSupportTicket(
      ticket.id,
      draft || ticket.adminReply || 'Marked resolved by support.',
      status
    );
    setTickets(nextTickets);
    setReplyDrafts((prev) => ({ ...prev, [ticket.id]: '' }));
    onToast(
      status === 'Resolved' ? 'Ticket Resolved' : 'Reply Sent',
      `Updated status for ${ticket.userName}.`,
      status === 'Resolved' ? 'gold' : 'blue'
    );
  };

  const handleDeductBalance = (acc: RegisteredAccount) => {
    setAdjustError('');
    const numericAmount = Number(deductAmount.trim());
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setAdjustError('Enter a valid positive amount greater than ₹0.00.');
      return;
    }
    const result = deductUserAccountBalance({
      userId: acc.id,
      userName: acc.name,
      userMobile: acc.mobile,
      amount: numericAmount,
      reason: deductReason,
      allowNegative,
    });
    if (!result.ok) {
      setAdjustError(result.error);
      onToast('Deduction Blocked', result.error, 'crimson');
      return;
    }

    setUserBalances((prev) => ({ ...prev, [acc.id]: result.newBalance }));
    setAdjustments((prev) => [result.record, ...prev]);
    onUserBalanceAdjusted?.(acc.id, result.newBalance, result.ledgerEntry);

    setAdjustingUserId(null);
    setDeductAmount('');
    setDeductReason('');
    setAllowNegative(false);
    setAdjustError('');

    onToast(
      'Balance Deducted',
      `₹${formatINR(result.record.amount)} deducted from ${acc.name} · New: ₹${formatINR(result.newBalance)}`,
      'gold'
    );
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;
  const openTicketsCount = tickets.filter((t) => t.status === 'Open').length;
  const totalDepositVolume = orders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[75] flex flex-col bg-[#0B0D14]/98 backdrop-blur-2xl"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Console"
        >
          {/* Ambient glow pools */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute -top-20 left-1/2 h-56 w-[440px] -translate-x-1/2 rounded-full bg-[#F5B942]/10 blur-[110px]" />
            <div className="absolute bottom-10 -right-16 h-56 w-56 rounded-full bg-[#38BDF8]/8 blur-[110px]" />
          </div>

          {/* Top Bar */}
          <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-white/8 bg-[#0B0D14]/90 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5B942]/45 bg-[#F5B942]/14 text-[#F5B942]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold tracking-tight text-white">
                  Admin Console
                </h2>
                <p className="text-[10px] font-medium text-slate-400">
                  {stage === 'dashboard'
                    ? 'Protected Control Ledger'
                    : stage === 'pin'
                      ? 'Security PIN Verification'
                      : 'Restricted Access'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {stage === 'dashboard' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      refreshData();
                      onToast('Ledger Refreshed', 'Synced latest users, orders & tickets.', 'blue');
                    }}
                    aria-label="Refresh admin data"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#38BDF8] transition-colors hover:bg-white/10"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleLockAdmin}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#F5B942]/35 bg-[#F5B942]/10 px-3 text-xs font-bold text-[#FFD372] hover:bg-[#F5B942]/20"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Lock</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Console"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/12 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Main Scrollable Content */}
          <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mx-auto w-full max-w-4xl pb-10">
              {/* STAGE 1: ADMIN LOGIN */}
              {stage === 'login' && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto mt-6 max-w-sm rounded-[28px] border border-white/12 bg-[#111522]/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                >
                  <div className="mb-5 flex flex-col items-center text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5B942]/40 bg-gradient-to-br from-[#F5B942]/25 to-[#0B0D14] text-[#F5B942] shadow-[0_0_24px_-4px_rgba(245,185,66,0.45)]">
                      <Lock className="h-6 w-6" />
                    </span>
                    <h3 className="font-display mt-3 text-xl font-extrabold text-white">
                      Admin Verification
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Enter authorized mobile number and password to continue.
                    </p>
                  </div>

                  <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="admin-mobile" className="text-xs font-semibold text-slate-300">
                        Admin Mobile
                      </label>
                      <input
                        id="admin-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="off"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter admin mobile"
                        className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#F5B942]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-pass" className="text-xs font-semibold text-slate-300">
                        Admin Password
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="admin-pass"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="off"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter admin password"
                          className="h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pl-4 pr-11 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#F5B942]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {loginError && (
                      <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 py-2 text-xs font-medium text-[#FCA5A5]">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={verifyingLogin}
                      className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold disabled:opacity-60"
                    >
                      {verifyingLogin ? 'Verifying...' : 'Continue to PIN'}
                    </button>
                  </form>
                </motion.div>
              )}

              {/* STAGE 2: ADMIN 4-DIGIT PIN */}
              {stage === 'pin' && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto mt-6 max-w-xs rounded-[28px] border border-white/12 bg-[#111522]/90 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#38BDF8]/40 bg-[#38BDF8]/12 text-[#38BDF8]">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                  <h3 className="font-display mt-3 text-lg font-extrabold text-white">
                    Enter 4-Digit Admin PIN
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Required to unlock the protected admin ledger.
                  </p>

                  {/* PIN Dots */}
                  <motion.div
                    animate={pinShake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mt-6 flex items-center justify-center gap-4"
                  >
                    {[0, 1, 2, 3].map((idx) => {
                      const filled = idx < pin.length;
                      return (
                        <span
                          key={idx}
                          className={`h-4 w-4 rounded-full border-2 transition-all ${
                            pinError
                              ? 'border-[#EF4444] bg-[#EF4444]/25'
                              : filled
                                ? 'scale-110 border-[#F5B942] bg-[#F5B942] shadow-[0_0_16px_rgba(245,185,66,0.75)]'
                                : 'border-white/25 bg-white/5'
                          }`}
                        />
                      );
                    })}
                  </motion.div>

                  {pinError && (
                    <p className="mt-3 text-xs font-semibold text-[#FCA5A5]">{pinError}</p>
                  )}

                  {/* Keypad */}
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    {KEYPAD_KEYS.map((key, idx) => {
                      if (key === '') return <div key={`empty-${idx}`} />;
                      if (key === 'del') {
                        return (
                          <button
                            key="del"
                            type="button"
                            onClick={handlePinDelete}
                            aria-label="Delete digit"
                            className="glass-3d-raised flex h-14 items-center justify-center rounded-2xl border border-white/10 text-slate-300 active:scale-95"
                          >
                            <Delete className="h-5 w-5" />
                          </button>
                        );
                      }
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handlePinKeyPress(key)}
                          className="glass-3d-raised font-mono-num flex h-14 items-center justify-center rounded-2xl border border-white/12 text-lg font-bold text-white transition-colors hover:border-[#F5B942]/40 hover:text-[#FFD372] active:scale-95"
                        >
                          {key}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPin('');
                      setPinError('');
                      setStage('login');
                    }}
                    className="mt-5 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Back to Admin Login
                  </button>
                </motion.div>
              )}

              {/* STAGE 3: ADMIN DASHBOARD */}
              {stage === 'dashboard' && (
                <div className="space-y-5">
                  {/* Tab Switcher */}
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#111522]/85 p-1.5">
                    {(
                      [
                        { id: 'overview', label: 'Overview', badge: accounts.length },
                        { id: 'orders', label: 'Orders', badge: pendingOrdersCount },
                        { id: 'support', label: 'Support', badge: openTicketsCount },
                      ] as const
                    ).map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all ${
                            active
                              ? 'btn-gold-3d shadow-[0_0_20px_-6px_rgba(245,185,66,0.55)]'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {tab.badge > 0 && (
                            <span
                              className={`font-mono-num rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                                active
                                  ? 'bg-[#0B0D14]/25 text-[#0B0D14]'
                                  : tab.id === 'orders' || tab.id === 'support'
                                    ? 'bg-[#EF4444]/25 text-[#FCA5A5]'
                                    : 'bg-white/10 text-slate-200'
                              }`}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB: OVERVIEW */}
                  {activeTab === 'overview' && (
                    <div className="space-y-5">
                      {/* 4 KPI Cards */}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="text-[11px] font-semibold">Registered Users</span>
                            <Users className="h-4 w-4 text-[#F5B942]" />
                          </div>
                          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
                            {accounts.length}
                          </p>
                        </div>

                        <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="text-[11px] font-semibold">Active / Logged In</span>
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          </div>
                          <p className="font-mono-num mt-2 text-2xl font-extrabold text-emerald-400">
                            {hasActiveSession ? 1 : 0}
                          </p>
                        </div>

                        <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="text-[11px] font-semibold">Total Deposits</span>
                            <Wallet className="h-4 w-4 text-[#38BDF8]" />
                          </div>
                          <p className="font-mono-num mt-2 text-xl font-extrabold text-[#38BDF8]">
                            ₹{formatINR(totalDepositVolume, 0)}
                          </p>
                          <p className="font-mono-num text-[10px] text-slate-400">
                            {orders.length} order{orders.length === 1 ? '' : 's'}
                          </p>
                        </div>

                        <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="text-[11px] font-semibold">Pending Requests</span>
                            <Clock className="h-4 w-4 text-[#FCA5A5]" />
                          </div>
                          <p className="font-mono-num mt-2 text-2xl font-extrabold text-[#FFD372]">
                            {pendingOrdersCount + openTicketsCount}
                          </p>
                        </div>
                      </div>

                      {/* Hidden Admin Record */}
                      {hiddenAdmin && (
                        <div className="rounded-2xl border border-[#F5B942]/35 bg-gradient-to-r from-[#F5B942]/12 via-[#111522] to-[#111522] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5B942]/45 bg-[#F5B942]/15 text-[#F5B942]">
                                <ShieldCheck className="h-5 w-5" />
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-bold text-white">{hiddenAdmin.name}</p>
                                  <span className="rounded-md border border-[#F5B942]/50 bg-[#F5B942]/20 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#FFD372]">
                                    ADMIN · HIDDEN
                                  </span>
                                </div>
                                <p className="font-mono-num text-xs text-slate-300">
                                  Mobile: {hiddenAdmin.mobile}
                                </p>
                              </div>
                            </div>
                            <div className="text-right text-[11px] text-slate-400">
                              <p className="font-mono-num text-[#38BDF8]">
                                Logins: {hiddenAdmin.loginCount}
                              </p>
                              <p className="font-mono-num">Last: {hiddenAdmin.lastLoginAt}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Registered Users List */}
                      <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold text-white">
                            Registered Users ({accounts.length})
                          </h3>
                          <span className="text-[11px] text-slate-400">Local ledger</span>
                        </div>

                        {accounts.length === 0 ? (
                          <div className="rounded-xl border border-white/8 bg-[#0B0D14]/70 p-5 text-center text-xs text-slate-400">
                            No registered users yet.
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {accounts.map((acc) => {
                              const isOnline = acc.id === activeUserId && hasActiveSession;
                              const balance = userBalances[acc.id] ?? 0;
                              const isAdjustOpen = adjustingUserId === acc.id;
                              const parsedDeduct = Number(deductAmount.trim());
                              const hasValidDeduct =
                                Number.isFinite(parsedDeduct) && parsedDeduct > 0;
                              const previewNext = hasValidDeduct
                                ? Math.round((balance - parsedDeduct) * 100) / 100
                                : balance;
                              const previewNegativeBlocked =
                                hasValidDeduct && previewNext < 0 && !allowNegative;

                              return (
                                <div
                                  key={acc.id}
                                  className="rounded-xl border border-white/8 bg-[#0B0D14]/80 p-3.5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-white">{acc.name}</p>
                                        <span
                                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                                            isOnline
                                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                              : 'border-white/15 bg-white/5 text-slate-400'
                                          }`}
                                        >
                                          {isOnline ? 'Active' : 'Offline'}
                                        </span>
                                      </div>
                                      <p className="font-mono-num mt-0.5 text-xs text-slate-300">
                                        {acc.mobile} · UID: {acc.uid}
                                      </p>
                                      <p className="font-mono-num mt-1 text-xs font-bold text-[#F5B942]">
                                        Balance: ₹{formatINR(balance)}
                                      </p>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                      <div className="text-right text-[11px] text-slate-400">
                                        <p className="font-mono-num text-[#38BDF8]">
                                          {acc.inviteCode}
                                        </p>
                                        <p>Joined {acc.createdAt}</p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isAdjustOpen) {
                                            setAdjustingUserId(null);
                                            setAdjustError('');
                                          } else {
                                            setAdjustingUserId(acc.id);
                                            setDeductAmount('');
                                            setDeductReason('');
                                            setAllowNegative(false);
                                            setAdjustError('');
                                          }
                                        }}
                                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#EF4444]/45 bg-[#EF4444]/12 px-3 text-[11px] font-bold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/22"
                                      >
                                        <MinusCircle className="h-3.5 w-3.5" />
                                        <span>Adjust / Deduct Balance</span>
                                      </button>
                                    </div>
                                  </div>

                                  {isAdjustOpen && (
                                    <div className="mt-3 space-y-2.5 rounded-xl border border-[#EF4444]/35 bg-[#111522]/90 p-3.5">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-white">
                                          Deduct from {acc.name}
                                        </span>
                                        <span className="font-mono-num text-[#FFD372]">
                                          Current: ₹{formatINR(balance)}
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        <div>
                                          <label
                                            htmlFor={`deduct-amt-${acc.id}`}
                                            className="text-[11px] font-semibold text-slate-300"
                                          >
                                            Amount to Deduct (₹)
                                          </label>
                                          <input
                                            id={`deduct-amt-${acc.id}`}
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            value={deductAmount}
                                            onChange={(e) => {
                                              setAdjustError('');
                                              setDeductAmount(e.target.value);
                                            }}
                                            placeholder="e.g. 100.00"
                                            className="font-mono-num mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#0B0D14] px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#EF4444]"
                                          />
                                        </div>

                                        <div>
                                          <label
                                            htmlFor={`deduct-rsn-${acc.id}`}
                                            className="text-[11px] font-semibold text-slate-300"
                                          >
                                            Reason (Logged in Points Details)
                                          </label>
                                          <input
                                            id={`deduct-rsn-${acc.id}`}
                                            type="text"
                                            value={deductReason}
                                            onChange={(e) => {
                                              setAdjustError('');
                                              setDeductReason(e.target.value);
                                            }}
                                            placeholder="e.g. Order settlement / correction"
                                            className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#0B0D14] px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#EF4444]"
                                          />
                                        </div>
                                      </div>

                                      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
                                        <input
                                          type="checkbox"
                                          checked={allowNegative}
                                          onChange={(e) => {
                                            setAdjustError('');
                                            setAllowNegative(e.target.checked);
                                          }}
                                          className="h-4 w-4 rounded border-white/20 bg-[#0B0D14] accent-[#EF4444]"
                                        />
                                        <span>Allow negative balance (override safeguard)</span>
                                      </label>

                                      {hasValidDeduct && (
                                        <div
                                          className={`font-mono-num rounded-lg border px-3 py-2 text-[11px] font-semibold ${
                                            previewNegativeBlocked
                                              ? 'border-[#EF4444]/45 bg-[#EF4444]/14 text-[#FCA5A5]'
                                              : 'border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#7DD3FC]'
                                          }`}
                                        >
                                          Preview: ₹{formatINR(balance)} − ₹
                                          {formatINR(parsedDeduct)} = ₹{formatINR(previewNext)}
                                          {previewNegativeBlocked
                                            ? ' (Blocked: negative balance disallowed)'
                                            : ''}
                                        </div>
                                      )}

                                      {adjustError && (
                                        <div className="flex items-start gap-2 rounded-lg border border-[#EF4444]/45 bg-[#EF4444]/14 px-3 py-2 text-[11px] font-medium text-[#FCA5A5]">
                                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                          <span>{adjustError}</span>
                                        </div>
                                      )}

                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleDeductBalance(acc)}
                                          className="btn-crimson-3d inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                                        >
                                          <MinusCircle className="h-3.5 w-3.5" />
                                          <span>Deduct Balance</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setAdjustingUserId(null);
                                            setAdjustError('');
                                          }}
                                          className="min-h-[36px] rounded-xl border border-white/12 bg-white/5 px-3 text-xs font-semibold text-slate-300"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Admin Balance Deduction History */}
                      <div className="glass-3d-card rounded-2xl border border-white/10 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold text-white">
                            Balance Adjustment History ({adjustments.length})
                          </h3>
                          <span className="text-[11px] text-slate-400">Admin debits</span>
                        </div>

                        {adjustments.length === 0 ? (
                          <div className="rounded-xl border border-white/8 bg-[#0B0D14]/70 p-4 text-center text-xs text-slate-400">
                            No manual balance deductions recorded yet.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {adjustments.map((adj) => (
                              <div
                                key={adj.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#0B0D14]/80 p-3 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="font-bold text-white">
                                    {adj.userName}{' '}
                                    <span className="font-mono-num font-normal text-slate-400">
                                      ({adj.userMobile})
                                    </span>
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-slate-300">{adj.reason}</p>
                                  <p className="font-mono-num mt-0.5 text-[10px] text-slate-500">
                                    {adj.timestamp}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-mono-num text-sm font-extrabold text-[#FCA5A5]">
                                    -₹{formatINR(adj.amount)}
                                  </p>
                                  <p className="font-mono-num text-[10px] text-slate-400">
                                    ₹{formatINR(adj.previousBalance)} → ₹{formatINR(adj.newBalance)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB: ORDERS QUEUE */}
                  {activeTab === 'orders' && (
                    <div className="space-y-3">
                      {orders.length === 0 ? (
                        <div className="glass-3d-card rounded-2xl border border-white/10 p-8 text-center">
                          <Wallet className="mx-auto h-8 w-8 text-slate-500" />
                          <p className="mt-2 text-sm font-semibold text-white">No Deposit / Order Requests</p>
                          <p className="mt-1 text-xs text-slate-400">
                            Submitted user orders will appear here in real time for approval.
                          </p>
                        </div>
                      ) : (
                        orders.map((order) => (
                          <div
                            key={order.orderCode}
                            className="glass-3d-card rounded-2xl border border-white/10 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-bold text-white">{order.userName}</p>
                                  <span className="font-mono-num text-xs text-slate-400">
                                    {order.userMobile}
                                  </span>
                                  <span
                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS_STYLE[order.status]}`}
                                  >
                                    {order.status}
                                  </span>
                                </div>
                                <p className="font-mono-num mt-1 text-xs text-slate-300">
                                  {order.orderCode} · {order.tab.toUpperCase()} {order.level}
                                  {order.methodName ? ` · ${order.methodName}` : ''}
                                </p>
                                {order.utr && (
                                  <p className="font-mono-num mt-0.5 text-[11px] text-[#38BDF8]">
                                    UTR: {order.utr}
                                  </p>
                                )}
                                <p className="mt-0.5 text-[11px] text-slate-500">{order.timestamp}</p>
                              </div>

                              <div className="text-right">
                                <p className="font-mono-num text-lg font-extrabold text-white">
                                  ₹{formatINR(order.amount)}
                                </p>
                                <p className="font-mono-num text-[11px] text-[#F5B942]">
                                  Reward +₹{formatINR(order.reward)}
                                </p>
                              </div>
                            </div>

                            {order.status === 'Failed' && order.failureReason && (
                              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
                                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>Reason: {order.failureReason}</span>
                              </div>
                            )}

                            {/* Action Buttons */}
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleOrderAction(order, 'Approved')}
                                className="btn-gold-3d inline-flex min-h-[38px] items-center justify-center rounded-xl px-3.5 text-xs font-bold"
                              >
                                Approve / Deduct
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOrderAction(order, 'Processing')}
                                className="btn-blue-3d inline-flex min-h-[38px] items-center justify-center rounded-xl px-3.5 text-xs font-bold"
                              >
                                Process
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (failingOrderCode === order.orderCode) {
                                    setFailingOrderCode(null);
                                    setFailReason('');
                                  } else {
                                    setFailingOrderCode(order.orderCode);
                                    setFailReason(order.failureReason || '');
                                  }
                                }}
                                className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/12 px-3.5 text-xs font-bold text-[#FCA5A5] hover:bg-[#EF4444]/22"
                              >
                                Fail
                              </button>
                            </div>

                            {/* Inline Fail Reason Input */}
                            {failingOrderCode === order.orderCode && (
                              <div className="mt-3 space-y-2 rounded-xl border border-[#EF4444]/35 bg-[#0B0D14]/90 p-3">
                                <label
                                  htmlFor={`fail-reason-${order.orderCode}`}
                                  className="text-[11px] font-semibold text-[#FCA5A5]"
                                >
                                  Failure Reason (shown in user&apos;s Order History)
                                </label>
                                <input
                                  id={`fail-reason-${order.orderCode}`}
                                  type="text"
                                  value={failReason}
                                  onChange={(e) => setFailReason(e.target.value)}
                                  placeholder="e.g. UTR mismatch or payment not received"
                                  className="h-10 w-full rounded-xl border border-white/12 bg-[#111522] px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#EF4444]"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOrderAction(order, 'Failed', failReason)}
                                    className="btn-crimson-3d min-h-[36px] rounded-xl px-4 text-xs font-bold"
                                  >
                                    Confirm Fail
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFailingOrderCode(null);
                                      setFailReason('');
                                    }}
                                    className="rounded-xl border border-white/12 bg-white/5 px-3 text-xs font-semibold text-slate-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* TAB: SUPPORT INBOX */}
                  {activeTab === 'support' && (
                    <div className="space-y-3">
                      {tickets.length === 0 ? (
                        <div className="glass-3d-card rounded-2xl border border-white/10 p-8 text-center">
                          <Headphones className="mx-auto h-8 w-8 text-slate-500" />
                          <p className="mt-2 text-sm font-semibold text-white">Support Inbox Empty</p>
                          <p className="mt-1 text-xs text-slate-400">
                            User messages submitted from Online Service appear here.
                          </p>
                        </div>
                      ) : (
                        tickets.map((ticket) => (
                          <div
                            key={ticket.id}
                            className="glass-3d-card rounded-2xl border border-white/10 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-bold text-white">{ticket.userName}</p>
                                  <span className="font-mono-num text-xs text-slate-400">
                                    {ticket.userMobile}
                                  </span>
                                  <span
                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${TICKET_STATUS_STYLE[ticket.status]}`}
                                  >
                                    {ticket.status}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-500">{ticket.createdAt}</p>
                              </div>
                            </div>

                            <div className="mt-3 rounded-xl border border-white/8 bg-[#0B0D14]/85 p-3 text-xs leading-relaxed text-slate-200">
                              {ticket.message}
                            </div>

                            {ticket.adminReply && (
                              <div className="mt-2.5 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 p-3 text-xs text-[#7DD3FC]">
                                <span className="font-bold text-white">Admin Reply: </span>
                                {ticket.adminReply}
                                {ticket.repliedAt && (
                                  <span className="ml-2 text-[10px] text-slate-400">
                                    ({ticket.repliedAt})
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="mt-3 space-y-2">
                              <input
                                type="text"
                                value={replyDrafts[ticket.id] ?? ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({
                                    ...prev,
                                    [ticket.id]: e.target.value,
                                  }))
                                }
                                placeholder="Write reply or resolution note..."
                                className="h-10 w-full rounded-xl border border-white/12 bg-[#0B0D14] px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleReplySubmit(ticket, 'Replied')}
                                  className="btn-blue-3d inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                                >
                                  <Send className="h-3.5 w-3.5" />
                                  <span>Send Reply</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReplySubmit(ticket, 'Resolved')}
                                  className="btn-gold-3d inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>Mark Resolved</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

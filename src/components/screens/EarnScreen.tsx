import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronDown,
  FileText,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  calculateReturn,
  EARN_ORDERS,
  formatINR,
  getRewardRateLabel,
} from '../../data/mockData';
import { isFirstTimeOfferEligible } from '../../hooks/useAppState';
import { AppState, EarnOrder, EarnTab, LevelId, ModalId, SortFilter } from '../../types';
import { TiltCard3D } from '../TiltCard3D';
import { SellWalletManager } from './SellWalletManager';

interface EarnScreenProps {
  state: AppState;
  onReceiveOrder: (order: EarnOrder) => void;
  onOpenFirstTimeOffer: () => void;
  onOpenModal: (modal: ModalId) => void;
  onAddWallet: (payload: {
    methodId: string;
    methodName: string;
    upiId: string;
    qrLabel: string;
    qrPreviewUrl?: string;
  }) => void;
  onDismissExpiredNotice: () => void;
  onToggleWalletPause: (walletId: string) => void;
  onSetPrimaryWallet: (walletId: string) => void;
  onUpdateWalletUpi: (walletId: string, upiId: string) => void;
  onRemoveWallet: (walletId: string) => void;
  onActivateSellFaster: () => boolean;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const TABS: { id: EarnTab; label: string; Icon: typeof ArrowDownToLine }[] = [
  { id: 'buy', label: 'Buy', Icon: ArrowDownToLine },
  { id: 'sell', label: 'Sell', Icon: ArrowUpFromLine },
];

const LEVELS: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5'];

const FILTER_OPTIONS: { id: SortFilter; label: string }[] = [
  { id: 'exclusive', label: 'Exclusive Picks' },
  { id: 'lowest', label: 'Lowest Amount' },
  { id: 'highest', label: 'Highest Reward' },
  { id: 'quantity', label: 'Most Quantity' },
];

export function EarnScreen({
  state,
  onReceiveOrder,
  onOpenFirstTimeOffer,
  onOpenModal,
  onAddWallet,
  onDismissExpiredNotice,
  onToggleWalletPause,
  onSetPrimaryWallet,
  onUpdateWalletUpi,
  onRemoveWallet,
  onActivateSellFaster,
  onToast,
}: EarnScreenProps) {
  const [activeTab, setActiveTab] = useState<EarnTab>('buy');
  const [activeLevel, setActiveLevel] = useState<LevelId>('L1');
  const [sortFilter, setSortFilter] = useState<SortFilter>('exclusive');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const visibleOrders = useMemo(() => {
    const base = EARN_ORDERS.filter((o) => o.tab === 'buy' && o.level === activeLevel);
    const list = [...base];

    if (sortFilter === 'lowest') {
      list.sort((a, b) => a.amount - b.amount);
    } else if (sortFilter === 'highest') {
      list.sort((a, b) => b.amount - a.amount);
    } else if (sortFilter === 'quantity') {
      list.sort((a, b) => b.quantity - a.quantity);
    } else {
      list.sort((a, b) => (b.exclusive ? 1 : 0) - (a.exclusive ? 1 : 0) || a.amount - b.amount);
    }

    if (refreshTick % 2 === 1 && list.length > 1) {
      return [...list.slice(1), list[0]];
    }
    return list;
  }, [activeLevel, sortFilter, refreshTick]);

  const activeFilterLabel =
    FILTER_OPTIONS.find((opt) => opt.id === sortFilter)?.label ?? 'Exclusive Picks';

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshTick((t) => t + 1);
    onToast('Orders Refreshed', `Showing live BUY · ${activeLevel} offers`, 'blue');
    window.setTimeout(() => setRefreshing(false), 550);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <h1 className="font-display metallic-silver-text text-[28px] font-extrabold leading-none tracking-tight sm:text-3xl">
            {activeTab === 'sell' ? 'Sell & Wallet' : 'Earn'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            {activeTab === 'sell' ? (
              'Manage connected UPI wallets, automatic payouts & daily boost'
            ) : (
              <>
                <span className="font-mono-num font-semibold text-[#F5B942]">12%</span> commission on all orders ·{' '}
                <span className="font-mono-num font-semibold text-[#F5B942]">₹120</span> on ₹1,000 orders
              </>
            )}
          </p>
        </div>
      </div>

      {/* Primary 2-Tab Switcher: ONLY Buy & Sell (USDT removed) */}
      <div
        role="tablist"
        aria-label="Order Market"
        className="glass-3d-raised grid grid-cols-2 gap-1.5 rounded-[22px] p-1.5"
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`relative flex min-h-[46px] items-center justify-center gap-2 rounded-[16px] px-3 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                isActive ? 'text-[#161005]' : 'text-slate-300 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="earn-tab-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="btn-gold-3d absolute inset-0 rounded-[16px]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Switch cleanly between Buy Order Cards and Sell Wallet & UPI Manager */}
      <AnimatePresence mode="wait">
        {activeTab === 'sell' ? (
          <motion.div
            key="sell-wallet-manager"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <SellWalletManager
              state={state}
              onOpenModal={onOpenModal}
              onAddWallet={onAddWallet}
              onDismissExpiredNotice={onDismissExpiredNotice}
              onTogglePause={onToggleWalletPause}
              onSetPrimary={onSetPrimaryWallet}
              onUpdateUpi={onUpdateWalletUpi}
              onRemoveWallet={onRemoveWallet}
              onActivateSellFaster={onActivateSellFaster}
              onToast={onToast}
            />
          </motion.div>
        ) : (
          <motion.div
            key="buy-order-market"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-4 sm:space-y-5"
          >
            {/* Level Filter Row: Optional 3D Color-Shifting Offer Circle + Circular L1 - L5 */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto py-1.5 no-scrollbar sm:justify-start sm:gap-3">
              {isFirstTimeOfferEligible(state) && (
                <motion.button
                  type="button"
                  onClick={onOpenFirstTimeOffer}
                  whileTap={{ scale: 0.92 }}
                  aria-label="Open First-Time Welcome Offer: ₹1,000 order for ₹201 income"
                  className="offer-ring-spin relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full p-[2.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
                >
                  <span className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#1A1D2C] via-[#10131F] to-[#0B0D14] text-[9px] leading-none font-extrabold tracking-tight text-[#FFD372] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                    <Sparkles className="mb-0.5 h-3 w-3 text-[#FFD372]" />
                    <span>OFFER</span>
                  </span>
                </motion.button>
              )}

              {LEVELS.map((lvl) => {
                const isActive = activeLevel === lvl;
                return (
                  <motion.button
                    key={lvl}
                    type="button"
                    onClick={() => setActiveLevel(lvl)}
                    whileTap={{ scale: 0.92 }}
                    className={`font-mono-num relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] ${
                      isActive
                        ? 'border-[#38BDF8] bg-gradient-to-b from-[#38BDF8]/30 via-[#17253B] to-[#0E1729] text-[#7DD3FC] shadow-[0_0_20px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]'
                        : 'glass-3d-raised border-white/10 text-slate-300 hover:border-[#F5B942]/40 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </motion.button>
                );
              })}
            </div>

            {/* Filter Bar: Exclusive Picks Dropdown + Refresh + History */}
            <div className="relative flex items-center justify-between gap-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  aria-expanded={dropdownOpen}
                  className="glass-3d-raised flex min-h-[42px] items-center gap-2 rounded-2xl px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-[#F5B942]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <span>{activeFilterLabel}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#F5B942] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute top-12 left-0 z-30 w-48 overflow-hidden rounded-2xl border border-white/12 bg-[#121622]/98 p-1.5 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
                    >
                      {FILTER_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSortFilter(opt.id);
                            setDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                            sortFilter === opt.id
                              ? 'bg-[#38BDF8]/18 text-[#7DD3FC]'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefresh}
                  aria-label="Refresh orders"
                  className="glass-3d-raised flex h-11 w-11 items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-[#38BDF8]/40 hover:text-[#38BDF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-[#38BDF8]' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('history')}
                  aria-label="Order History"
                  className="glass-3d-raised flex h-11 w-11 items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <FileText className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Buy Order Cards List */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {visibleOrders.map((order, idx) => {
                const { reward, finalAmount } = calculateReturn(order.amount);
                return (
                  <motion.div
                    key={`${order.id}-${refreshTick}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.035, duration: 0.24 }}
                  >
                    <TiltCard3D
                      intensity={5}
                      glareColor="gold"
                      className="glass-3d-card flex items-center justify-between gap-4 rounded-[22px] p-4 sm:p-5"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono-num text-[24px] font-bold leading-none tracking-tight text-white">
                            ₹{order.amount.toFixed(1)}
                          </span>
                          <span className="font-mono-num text-xs font-medium text-slate-400">
                            {order.level}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400">
                          Order quantity:{' '}
                          <span className="font-mono-num font-semibold text-slate-200">
                            {order.quantity}
                          </span>
                        </p>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                          <span className="font-mono-num inline-flex items-center rounded-full border border-[#F5B942]/35 bg-[#F5B942]/14 px-2.5 py-0.5 text-[11px] font-bold text-[#FFD372]">
                            Rewards ({getRewardRateLabel(order.amount)}): +₹{formatINR(reward)}
                          </span>
                        </div>

                        <p className="font-mono-num text-xs font-semibold text-[#38BDF8]">
                          Final: ₹{formatINR(finalAmount)}
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onReceiveOrder(order)}
                        className="btn-gold-3d inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-2xl px-5 text-sm font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                      >
                        Receive
                      </motion.button>
                    </TiltCard3D>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

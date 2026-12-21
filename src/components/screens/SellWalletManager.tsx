import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Edit3,
  FileText,
  MoreVertical,
  Plus,
  QrCode,
  Star,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  formatCountdown,
  formatINR,
  UPI_ID_REGEX,
  WALLET_EXPIRY_MS,
} from '../../data/mockData';
import { getBoostStats } from '../../hooks/useAppState';
import { AppState, ModalId, SellerWallet } from '../../types';
import { AddWalletModal } from '../AddWalletModal';
import { TiltCard3D } from '../TiltCard3D';

interface SellWalletManagerProps {
  state: AppState;
  onOpenModal: (modal: ModalId) => void;
  onAddWallet: (payload: {
    methodId: string;
    methodName: string;
    upiId: string;
    qrLabel: string;
    qrPreviewUrl?: string;
  }) => void;
  onDismissExpiredNotice: () => void;
  onTogglePause: (walletId: string) => void;
  onSetPrimary: (walletId: string) => void;
  onUpdateUpi: (walletId: string, upiId: string) => void;
  onRemoveWallet: (walletId: string) => void;
  onActivateSellFaster: () => boolean;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

export function SellWalletManager({
  state,
  onOpenModal,
  onAddWallet,
  onDismissExpiredNotice,
  onTogglePause,
  onSetPrimary,
  onUpdateUpi,
  onRemoveWallet,
  onActivateSellFaster,
  onToast,
}: SellWalletManagerProps) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const boostSecondsLeft = state.sellBoostEndsAt
    ? Math.max(0, Math.ceil((state.sellBoostEndsAt - nowMs) / 1000))
    : 0;
  const boostActive = boostSecondsLeft > 0;
  const { totalAllowed, remaining } = getBoostStats(state);
  const boostDisabled = !boostActive && remaining === 0;

  useEffect(() => {
    if (!state.sellBoostEndsAt || state.sellBoostEndsAt <= Date.now()) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.sellBoostEndsAt]);

  const getDaysRemaining = (addedAt: number) => {
    const msLeft = Math.max(0, addedAt + WALLET_EXPIRY_MS - Date.now());
    return Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
  };

  const startEdit = (wallet: SellerWallet) => {
    setEditingId(wallet.id);
    setEditValue(wallet.upiId);
    setOpenMenuId(null);
  };

  const commitEdit = (walletId: string) => {
    const trimmed = editValue.trim();
    if (!UPI_ID_REGEX.test(trimmed)) {
      onToast('Invalid UPI ID', 'Use handle@bank format (e.g., name@paytm).', 'crimson');
      return;
    }
    onUpdateUpi(walletId, trimmed);
    setEditingId(null);
  };

  const handleSellFasterClick = () => {
    if (boostActive) {
      onToast(
        'Boost Already Active',
        `Priority queue ends in ${formatCountdown(boostSecondsLeft)}`,
        'blue'
      );
      return;
    }
    if (remaining === 0) {
      onToast(
        'No Boosts Remaining',
        'Complete a ₹3,000+ order today for +1 bonus boost.',
        'crimson'
      );
      return;
    }
    const ok = onActivateSellFaster();
    if (ok) {
      setNowMs(Date.now());
      onToast('Sell Faster Activated', '5-minute priority receipt matching enabled.', 'gold');
    }
  };

  return (
    <div className="space-y-4">
      {/* Today's Overview Card */}
      <TiltCard3D
        intensity={4}
        glareColor="gold"
        className="glass-3d-card flex items-center justify-between gap-4 rounded-[26px] border border-[#F5B942]/28 p-5"
      >
        <div>
          <p className="text-xs font-medium text-slate-400">Today&apos;s Overview</p>
          <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-[#38BDF8]">
            Amount of receipt
          </p>
          <p className="font-mono-num metallic-gold-text mt-1.5 text-[32px] font-extrabold leading-none">
            ₹{formatINR(state.sellToday)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenModal('sell_records')}
          className="glass-3d-raised inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-[#38BDF8]/35 px-4 text-xs font-bold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]/15"
        >
          <FileText className="h-4 w-4" />
          <span>Record</span>
        </button>
      </TiltCard3D>

      {/* Wallet Information Section */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-sm font-bold tracking-wide text-white">
            Wallet Information
          </h2>
          <span className="font-mono-num text-[11px] text-slate-400">
            {state.sellerWallets.length} connected
          </span>
        </div>

        {/* 10-Day Expiry Notice Banner */}
        <AnimatePresence>
          {state.expiredWalletNotice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/12 px-4 py-3 text-xs text-[#FECACA]"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                <p className="font-semibold leading-relaxed">
                  Wallet expired after 10 days — re-add to continue
                </p>
              </div>
              <button
                type="button"
                onClick={onDismissExpiredNotice}
                aria-label="Dismiss expiry notice"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#FCA5A5] hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {state.sellerWallets.length === 0 ? (
          <div className="glass-3d-card rounded-[24px] p-6 text-center">
            <QrCode className="mx-auto h-8 w-8 text-slate-500" />
            <p className="mt-2 text-sm font-bold text-white">No Wallets Added Yet</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Add your own UPI ID and QR code below. Connected wallets stay active for 10 days.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {state.sellerWallets.map((wallet) => (
              <div
                key={wallet.id}
                className={`glass-3d-card relative rounded-[24px] border p-4 sm:p-5 ${
                  wallet.isPrimary ? 'border-[#F5B942]/40' : 'border-white/9'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-white">
                        {wallet.methodName} UPI
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          wallet.acceptingOrders
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]'
                        }`}
                      >
                        {wallet.acceptingOrders ? 'Normal' : 'Paused'}
                      </span>
                      {wallet.isPrimary && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#F5B942]/45 bg-[#F5B942]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFD372]">
                          <Star className="h-2.5 w-2.5 fill-current" />
                          Primary
                        </span>
                      )}
                    </div>

                    {/* Editable UPI ID */}
                    {editingId === wallet.id ? (
                      <div className="mt-2.5 flex items-center gap-2">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="font-mono-num h-9 flex-1 rounded-xl border border-[#38BDF8]/50 bg-[#0B0D14] px-3 text-xs text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(wallet.id)}
                          aria-label="Save UPI ID"
                          className="btn-gold-3d flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <p className="font-mono-num mt-1.5 truncate text-xs font-semibold text-slate-300">
                        {wallet.upiId}
                      </p>
                    )}

                    <p className="mt-1 text-[11px] text-slate-400">
                      Status:{' '}
                      <span
                        className={
                          wallet.acceptingOrders
                            ? 'font-semibold text-[#38BDF8]'
                            : 'font-semibold text-[#FCA5A5]'
                        }
                      >
                        {wallet.acceptingOrders ? 'Accepting orders' : 'New orders paused'}
                      </span>{' '}
                      · Expires in {getDaysRemaining(wallet.addedAt)}d
                    </p>
                  </div>

                  {/* Overflow Menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId(openMenuId === wallet.id ? null : wallet.id)
                      }
                      aria-label="Wallet options"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    <AnimatePresence>
                      {openMenuId === wallet.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 4, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.96 }}
                          className="absolute top-10 right-0 z-20 w-44 overflow-hidden rounded-2xl border border-white/12 bg-[#121622]/98 p-1.5 shadow-[0_20px_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
                        >
                          {!wallet.isPrimary && (
                            <button
                              type="button"
                              onClick={() => {
                                onSetPrimary(wallet.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#FFD372] hover:bg-white/6"
                            >
                              <Star className="h-3.5 w-3.5" />
                              <span>Set as Primary</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => startEdit(wallet)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-white/6"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-[#38BDF8]" />
                            <span>Edit UPI ID</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveWallet(wallet.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/14"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Pause New Orders Toggle Row */}
                <div className="mt-3.5 flex items-center justify-between border-t border-white/8 pt-3">
                  <span className="text-xs font-semibold text-slate-300">Pause new orders</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!wallet.acceptingOrders}
                    aria-label={`Pause new orders for ${wallet.methodName}`}
                    onClick={() => onTogglePause(wallet.id)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      !wallet.acceptingOrders ? 'bg-[#EF4444]' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        !wallet.acceptingOrders ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Automatic Payouts Info Card */}
      <div className="rounded-[22px] border border-[#38BDF8]/25 bg-gradient-to-r from-[#38BDF8]/10 via-[#121622] to-[#F5B942]/8 p-4">
        <p className="font-display text-xs font-bold tracking-wide text-[#7DD3FC]">
          Automatic Payouts
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          Matched receipt orders route automatically to your active Primary UPI wallet. Pause new orders anytime to temporarily stop incoming matches.
        </p>
      </div>

      {/* Two Action Buttons: + Add Wallet & Sell Faster (1/day + ₹3,000+ bonus boost) */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setAddModalOpen(true)}
            className="btn-gold-3d flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl px-4 text-sm font-bold"
          >
            <Plus className="h-4 w-4 stroke-[2.6]" />
            <span>Add Wallet</span>
          </motion.button>

          <motion.button
            type="button"
            disabled={boostDisabled}
            whileTap={!boostDisabled ? { scale: 0.96 } : undefined}
            onClick={handleSellFasterClick}
            className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl border px-3 transition-all ${
              boostActive
                ? 'border-[#38BDF8] bg-gradient-to-r from-[#38BDF8]/25 to-[#F5B942]/20 text-white shadow-[0_0_22px_-6px_rgba(56,189,248,0.65)]'
                : boostDisabled
                  ? 'cursor-not-allowed border-white/10 bg-white/8 text-slate-500'
                  : 'btn-blue-3d border-transparent'
            }`}
          >
            <span className="flex items-center gap-1.5 text-sm font-bold leading-none">
              <Zap className="h-4 w-4" />
              <span>{boostActive ? formatCountdown(boostSecondsLeft) : 'Sell Faster'}</span>
            </span>
            <span className="font-mono-num mt-0.5 text-[10px] font-semibold opacity-85">
              {boostActive
                ? `Boost Active · ${remaining} left`
                : `${remaining}/${totalAllowed} left today`}
            </span>
          </motion.button>
        </div>

        <p className="px-1 text-center text-[11px] text-slate-400">
          {state.bonusBoostEarnedToday
            ? '₹3,000+ daily milestone reached — +1 bonus boost unlocked!'
            : '1 free boost/day · Complete ₹3,000+ in orders today to unlock +1 bonus boost.'}
        </p>
      </div>

      {/* 2-Step Add Wallet Modal */}
      <AddWalletModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={onAddWallet}
        onToast={onToast}
      />
    </div>
  );
}

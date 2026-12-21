import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Headphones,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  WalletCards,
  X,
} from 'lucide-react';
import {
  ASSETS,
  FAQ_ITEMS,
  formatINR,
  POLICY_COPY,
  TUTORIAL_STEPS,
} from '../data/mockData';
import { AppState, ModalId, SupportTicket } from '../types';
import { createSupportTicket, getSupportTickets } from '../utils/adminLedger';
import { ActiveUserProfile } from '../utils/authStorage';
import { PWAInstallButton } from './PWAInstallButton';

interface OverlaysProps {
  activeModal: ModalId;
  state: AppState;
  userProfile?: ActiveUserProfile;
  onClose: () => void;
  onOpenModal: (modal: ModalId) => void;
  onOpenAdmin?: () => void;
  onBindWallet: (app: string, address: string) => void;
  onBindTelegram: (handle: string) => void;
  onResetPassword: (oldPass: string, newPass: string) => Promise<boolean> | void;
  onLockApp?: () => void;
  onLogout: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const MODAL_TITLES: Record<Exclude<ModalId, null>, string> = {
  settings: 'Settings',
  return_policy: POLICY_COPY.returnPolicy.title,
  refund_policy: POLICY_COPY.refundPolicy.title,
  risk_notice: POLICY_COPY.riskNotice.title,
  history: 'Order History',
  team_earnings: 'Team Earnings',
  tutorial: 'How to Earn?',
  bind_wallet: 'Bind Wallet APP',
  common_problem: 'Common Problem',
  online_service: 'Online Service',
  reset_password: 'Reset Password',
  bind_telegram: 'Bind Telegram Bot',
  official_channel: 'Official Channel',
  leader_channel: 'Leader Channel',
  sell_records: 'Receipt Records',
  logout: 'Confirm Logout',
};

const WALLET_APPS = ['UPI Vault', 'PhonePe', 'Google Pay', 'Paytm', 'USDT TRC20'];

export function Overlays({
  activeModal,
  state,
  userProfile,
  onClose,
  onOpenModal,
  onOpenAdmin,
  onBindWallet,
  onBindTelegram,
  onResetPassword,
  onLockApp,
  onLogout,
  onToast,
}: OverlaysProps) {
  const [walletApp, setWalletApp] = useState(state.walletApp || 'UPI Vault');
  const [walletAddress, setWalletAddress] = useState(state.walletAddress || '');
  const [telegramHandle, setTelegramHandle] = useState(state.telegramHandle || '');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [supportMsg, setSupportMsg] = useState('');
  const [userTickets, setUserTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    if (activeModal !== 'online_service') return;
    const all = getSupportTickets();
    const uid = userProfile?.id;
    setUserTickets(uid ? all.filter((t) => t.userId === uid) : all);
  }, [activeModal, userProfile?.id]);

  const handleWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress.trim()) {
      onToast('Wallet ID Required', 'Enter your UPI ID or wallet address.', 'crimson');
      return;
    }
    onBindWallet(walletApp, walletAddress);
    onClose();
  };

  const handleTelegramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!telegramHandle.trim()) {
      onToast('Handle Required', 'Enter your Telegram @username to connect.', 'crimson');
      return;
    }
    onBindTelegram(telegramHandle);
    onClose();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 6) {
      onToast('Password Too Short', 'Enter at least 6 characters for the new password.', 'crimson');
      return;
    }
    const result = await onResetPassword(oldPass, newPass);
    if (result === false) return;
    setOldPass('');
    setNewPass('');
    onClose();
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMsg.trim()) {
      onToast('Message Empty', 'Write a short question for support.', 'crimson');
      return;
    }
    const ticket = createSupportTicket({
      userId: userProfile?.id ?? 'guest',
      userName: userProfile?.name ?? 'User',
      userMobile: userProfile?.mobile ?? 'N/A',
      message: supportMsg.trim(),
    });
    setUserTickets((prev) => [ticket, ...prev]);
    onToast('Ticket Sent', 'Support team received your inquiry.', 'blue');
    setSupportMsg('');
  };

  const totalActiveMembers = state.teamTiers.reduce((s, t) => s + t.activeMembers, 0);

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={MODAL_TITLES[activeModal]}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/72 backdrop-blur-sm"
          />

          {/* Sheet / Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-white/12 bg-[#111522]/98 p-5 pb-8 shadow-[0_-18px_50px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl sm:rounded-[28px] sm:p-6"
          >
            {/* Mobile Drag Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/18 sm:hidden" />

            {/* Header */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold tracking-tight text-white">
                {MODAL_TITLES[activeModal]}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/12 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* SETTINGS DRAWER (Replaces Header Demo Mode toggle) */}
            {activeModal === 'settings' && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 px-4 py-3 text-xs text-slate-400">
                  Daily reset cycle:{' '}
                  <span className="font-mono-num font-semibold text-[#38BDF8]">
                    {state.lastResetDate}
                  </span>{' '}
                  · Auto-resets every 24 hours
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D14]/70">
                  {[
                    {
                      id: 'return_policy' as ModalId,
                      label: 'Return Policy',
                      desc: 'Simulated reward rates & cycle rules',
                      Icon: FileText,
                      iconClass: 'text-[#F5B942] bg-[#F5B942]/15 border-[#F5B942]/30',
                    },
                    {
                      id: 'refund_policy' as ModalId,
                      label: 'Refund & Cancellation Policy',
                      desc: 'Order cancel & withholding terms',
                      Icon: RotateCcw,
                      iconClass: 'text-[#38BDF8] bg-[#38BDF8]/15 border-[#38BDF8]/30',
                    },
                    {
                      id: 'risk_notice' as ModalId,
                      label: 'Risk & Compliance Notice',
                      desc: 'Educational simulation disclaimer',
                      Icon: ShieldAlert,
                      iconClass: 'text-[#FCA5A5] bg-[#EF4444]/15 border-[#EF4444]/35',
                    },
                  ].map((item, idx) => {
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => onOpenModal(item.id)}
                        className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.04] ${
                          idx < 2 ? 'border-b border-white/7' : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.iconClass}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">{item.label}</p>
                            <p className="truncate text-[11px] text-slate-400">{item.desc}</p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                      </button>
                    );
                  })}
                </div>

                <PWAInstallButton />

                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className="glass-3d-raised flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F5B942]/35 text-sm font-bold text-[#FFD372] transition-colors hover:border-[#F5B942]/60 hover:bg-[#F5B942]/12"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Admin</span>
                  </button>
                )}

                {onLockApp && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLockApp();
                    }}
                    className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Lock App</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenModal('logout')}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/10 text-sm font-bold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}

            {/* POLICY VIEWS */}
            {(activeModal === 'return_policy' ||
              activeModal === 'refund_policy' ||
              activeModal === 'risk_notice') && (
              <div className="space-y-4">
                <div
                  className={`flex items-start gap-3 rounded-2xl border p-4 ${
                    activeModal === 'risk_notice'
                      ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
                      : 'border-[#F5B942]/30 bg-[#F5B942]/8'
                  }`}
                >
                  {activeModal === 'risk_notice' ? (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
                  ) : (
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F5B942]" />
                  )}
                  <p className="text-xs leading-relaxed text-slate-200">
                    Educational simulation notice: all balances and transactions remain local inside your browser.
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/8 bg-[#0B0D14]/80 p-4">
                  {(activeModal === 'return_policy'
                    ? POLICY_COPY.returnPolicy.body
                    : activeModal === 'refund_policy'
                      ? POLICY_COPY.refundPolicy.body
                      : POLICY_COPY.riskNotice.body
                  ).map((paragraph) => (
                    <p key={paragraph} className="text-xs leading-relaxed text-slate-300">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenModal('settings')}
                  className="glass-3d-raised flex min-h-[44px] w-full items-center justify-center rounded-2xl text-xs font-bold text-[#38BDF8]"
                >
                  Back to Settings
                </button>
              </div>
            )}

            {/* SELL RECEIPT RECORDS */}
            {activeModal === 'sell_records' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Daily receipt &amp; sell settlement history ({state.orderHistory.filter((i) => i.tab === 'sell').length} records)
                </p>
                {state.orderHistory.filter((i) => i.tab === 'sell').length === 0 ? (
                  <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 p-6 text-center text-xs text-slate-400">
                    No sell receipts recorded yet today. Amount of receipt starts at ₹0.00.
                  </div>
                ) : (
                  <div className="max-h-[44vh] space-y-2.5 overflow-y-auto pr-1">
                    {state.orderHistory
                      .filter((i) => i.tab === 'sell')
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0B0D14]/80 p-3.5"
                        >
                          <div>
                            <p className="font-mono-num text-sm font-bold text-white">
                              ₹{formatINR(item.amount)} · SELL {item.level}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {item.timestamp}
                              {item.methodName ? ` · ${item.methodName}` : ''}
                            </p>
                          </div>
                          <span className="font-mono-num text-sm font-bold text-emerald-400">
                            +₹{formatINR(item.finalAmount)}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* ORDER HISTORY + DAILY ARCHIVES */}
            {activeModal === 'history' && (
              <div className="space-y-4">
                {state.dailyArchives.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#F5B942]">Previous 24h Archives</p>
                    {state.dailyArchives.slice(0, 3).map((arch) => (
                      <div
                        key={arch.date}
                        className="flex items-center justify-between rounded-2xl border border-[#F5B942]/20 bg-[#F5B942]/8 px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-mono-num font-bold text-white">{arch.date}</span>
                        <span className="font-mono-num text-[#FFD372]">
                          Orders: {arch.buyQuantity} · Rev: ₹{formatINR(arch.totalRevenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-400">
                  Order history ({state.orderHistory.length} records)
                </p>

                {state.orderHistory.length === 0 ? (
                  <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 p-6 text-center text-xs text-slate-400">
                    No completed orders yet today. Select an order on the Earn tab to begin.
                  </div>
                ) : (
                  <div className="max-h-[44vh] space-y-2.5 overflow-y-auto pr-1">
                    {state.orderHistory.map((item) => {
                      const statusStyle =
                        item.status === 'Approved' || item.status === 'Payment Success'
                          ? 'border-emerald-400/45 bg-emerald-500/14 text-emerald-300'
                          : item.status === 'Failed'
                            ? 'border-[#EF4444]/45 bg-[#EF4444]/14 text-[#FCA5A5]'
                            : item.status === 'Processing'
                              ? 'border-[#38BDF8]/45 bg-[#38BDF8]/14 text-[#7DD3FC]'
                              : item.status === 'Pending' || item.status === 'System Check'
                                ? 'border-[#F5B942]/45 bg-[#F5B942]/14 text-[#FFD372]'
                                : item.status === 'Locked'
                                  ? 'border-[#EF4444]/45 bg-[#EF4444]/14 text-[#FCA5A5]'
                                  : 'border-white/15 bg-white/8 text-slate-300';
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-white/8 bg-[#0B0D14]/80 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-mono-num text-sm font-bold text-white">
                                  ₹{formatINR(item.amount)} · {item.tab.toUpperCase()} {item.level}
                                </p>
                                {item.status && (
                                  <span
                                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${statusStyle}`}
                                  >
                                    {item.status}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {item.timestamp}
                                {item.methodName ? ` · ${item.methodName}` : ''}
                              </p>
                              {item.utr && (
                                <p className="font-mono-num mt-0.5 text-[10px] text-[#38BDF8]">
                                  UTR: {item.utr}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="font-mono-num text-xs font-bold text-[#F5B942]">
                                +₹{formatINR(item.reward)}
                              </p>
                              <p className="font-mono-num text-[11px] text-[#38BDF8]">
                                Final ₹{formatINR(item.finalAmount)}
                              </p>
                            </div>
                          </div>

                          {item.status === 'Failed' && item.failureReason && (
                            <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 py-2 text-xs text-[#FCA5A5]">
                              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>Reason: {item.failureReason}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TEAM EARNINGS (LIVE FROM ZERO) */}
            {activeModal === 'team_earnings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 p-4">
                  <div>
                    <p className="text-xs text-slate-300">Combined 3-Level Rebates</p>
                    <p className="font-mono-num mt-1 text-2xl font-extrabold text-white">
                      ₹{formatINR(state.rebateTotal)}
                    </p>
                  </div>
                  <Users className="h-7 w-7 text-[#38BDF8]" />
                </div>

                <div className="space-y-2.5">
                  {state.teamTiers.map((tier) => (
                    <div
                      key={tier.level}
                      className="flex items-center justify-between rounded-2xl border border-white/8 bg-[#0B0D14]/80 p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          Level {tier.level} ·{' '}
                          <span className="font-mono-num text-[#F5B942]">{tier.rate}% Rebate</span>
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {tier.activeMembers} active / {tier.members} total members
                        </p>
                      </div>
                      <span className="font-mono-num text-sm font-bold text-[#38BDF8]">
                        ₹{formatINR(tier.earnings)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TUTORIAL VIDEO */}
            {activeModal === 'tutorial' && (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src={ASSETS.tutorialThumb}
                    alt="Tutorial video preview"
                    referrerPolicy="no-referrer"
                    className="h-44 w-full object-cover"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45">
                    <span className="btn-gold-3d flex h-14 w-14 items-center justify-center rounded-full">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                    <span className="mt-2.5 text-xs font-semibold text-white">
                      Interactive Walkthrough · 4 Quick Steps
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {TUTORIAL_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="flex items-start gap-3 rounded-2xl border border-white/8 bg-[#0B0D14]/80 p-3.5"
                    >
                      <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5B942]/18 text-xs font-bold text-[#F5B942]">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BIND WALLET APP */}
            {activeModal === 'bind_wallet' && (
              <form onSubmit={handleWalletSubmit} className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-[#EF4444]/35 bg-gradient-to-r from-[#EF4444]/15 to-[#F5B942]/10 p-3.5">
                  <WalletCards className="h-5 w-5 shrink-0 text-[#FFD372]" />
                  <p className="text-xs text-slate-200">
                    Connect your preferred payout wallet for simulated settlement records.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {WALLET_APPS.map((appName) => (
                    <button
                      key={appName}
                      type="button"
                      onClick={() => setWalletApp(appName)}
                      className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        walletApp === appName
                          ? 'border-[#F5B942] bg-[#F5B942]/20 text-[#FFD372]'
                          : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {appName}
                    </button>
                  ))}
                </div>

                <div>
                  <label htmlFor="wallet-addr" className="text-xs font-semibold text-slate-300">
                    UPI ID or Wallet Address
                  </label>
                  <input
                    id="wallet-addr"
                    type="text"
                    placeholder="example@upi or T..."
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    className="mt-2 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#F5B942]"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold"
                >
                  Save Wallet APP
                </button>
              </form>
            )}

            {/* COMMON PROBLEM */}
            {activeModal === 'common_problem' && (
              <div className="space-y-2.5">
                {FAQ_ITEMS.map((faq, idx) => (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-2xl border border-white/8 bg-[#0B0D14]/80"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-white"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#38BDF8] transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="border-t border-white/6 px-4 py-3 text-xs leading-relaxed text-slate-300">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ONLINE SERVICE */}
            {activeModal === 'online_service' && (
              <div className="space-y-4">
                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/12 p-4">
                    <Headphones className="h-6 w-6 shrink-0 text-[#38BDF8]" />
                    <div>
                      <p className="text-sm font-bold text-white">24/7 Support Desk</p>
                      <p className="text-xs text-slate-300">
                        Provide your Order ID and UTR for quick assistance
                      </p>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="support-msg" className="text-xs font-semibold text-slate-300">
                      How can we help?
                    </label>
                    <textarea
                      id="support-msg"
                      rows={3}
                      placeholder="Ask about order rewards, locked UTR, or team rebates..."
                      value={supportMsg}
                      onChange={(e) => setSupportMsg(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-white/12 bg-[#0B0D14] p-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-blue-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold"
                  >
                    Send Message
                  </button>
                </form>

                {userTickets.length > 0 && (
                  <div className="space-y-2.5 border-t border-white/8 pt-4">
                    <p className="text-xs font-semibold text-[#F5B942]">
                      Your Support Tickets ({userTickets.length})
                    </p>
                    <div className="max-h-[30vh] space-y-2.5 overflow-y-auto pr-1">
                      {userTickets.map((ticket) => {
                        const badgeClass =
                          ticket.status === 'Resolved'
                            ? 'border-emerald-400/45 bg-emerald-500/14 text-emerald-300'
                            : ticket.status === 'Replied'
                              ? 'border-[#38BDF8]/45 bg-[#38BDF8]/14 text-[#7DD3FC]'
                              : 'border-[#F5B942]/45 bg-[#F5B942]/14 text-[#FFD372]';
                        return (
                          <div
                            key={ticket.id}
                            className="rounded-2xl border border-white/10 bg-[#0B0D14]/85 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] text-slate-400">{ticket.createdAt}</span>
                              <span
                                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${badgeClass}`}
                              >
                                {ticket.status}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-slate-200">{ticket.message}</p>
                            {ticket.adminReply && (
                              <div className="mt-2 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs text-[#7DD3FC]">
                                <span className="font-bold text-white">Support Reply: </span>
                                {ticket.adminReply}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* RESET PASSWORD */}
            {activeModal === 'reset_password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <KeyRound className="h-4 w-4 text-[#F5B942]" />
                  <span>Local session setting only — no real credentials are sent.</span>
                </div>
                <div>
                  <label htmlFor="old-pw" className="text-xs font-semibold text-slate-300">
                    Current Password
                  </label>
                  <input
                    id="old-pw"
                    type="password"
                    value={oldPass}
                    onChange={(e) => setOldPass(e.target.value)}
                    placeholder="Enter current password"
                    className="mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white outline-none focus:border-[#F5B942]"
                  />
                </div>
                <div>
                  <label htmlFor="new-pw" className="text-xs font-semibold text-slate-300">
                    New Password
                  </label>
                  <input
                    id="new-pw"
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white outline-none focus:border-[#F5B942]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold"
                >
                  Update Password
                </button>
              </form>
            )}

            {/* BIND TELEGRAM BOT */}
            {activeModal === 'bind_telegram' && (
              <form onSubmit={handleTelegramSubmit} className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/12 p-4">
                  <Send className="h-5 w-5 shrink-0 text-[#38BDF8]" />
                  <p className="text-xs leading-relaxed text-slate-200">
                    Receive instant order match alerts, daily task reminders, and rebate updates via the GoldPay 3D bot.
                  </p>
                </div>
                <div>
                  <label htmlFor="tg-handle" className="text-xs font-semibold text-slate-300">
                    Telegram Username
                  </label>
                  <input
                    id="tg-handle"
                    type="text"
                    value={telegramHandle}
                    onChange={(e) => setTelegramHandle(e.target.value)}
                    placeholder="@yourhandle"
                    className="mt-2 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-blue-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold"
                >
                  Bind Telegram Bot
                </button>
              </form>
            )}

            {/* OFFICIAL CHANNEL / LEADER CHANNEL */}
            {(activeModal === 'official_channel' || activeModal === 'leader_channel') && (
              <div className="space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border border-[#F5B942]/30 bg-[#F5B942]/10 p-4">
                  {activeModal === 'official_channel' ? (
                    <Megaphone className="mt-0.5 h-6 w-6 shrink-0 text-[#F5B942]" />
                  ) : (
                    <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#38BDF8]" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      {activeModal === 'official_channel'
                        ? 'GoldPay 3D Official Announcements'
                        : 'Leader Channel Eligibility'}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {activeModal === 'official_channel'
                        ? 'Stay updated with platform rate notices, new L1–L5 order drops, and daily task bonus events.'
                        : `Currently ${totalActiveMembers} active members in your 3-level team. Reach more than 20 active members to unlock agent tiers.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-3.5 text-xs text-slate-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                  <span>
                    {activeModal === 'official_channel'
                      ? 'Channel: @GoldPay3D_Official'
                      : `Progress: ${totalActiveMembers} / 20 active team members`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onToast(
                      activeModal === 'official_channel'
                        ? 'Subscribed to Updates'
                        : 'Leader Channel Opened',
                      'Action confirmed.',
                      'gold'
                    );
                    onClose();
                  }}
                  className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center rounded-2xl text-sm font-bold"
                >
                  {activeModal === 'official_channel' ? 'Follow Channel' : 'Got It'}
                </button>
              </div>
            )}

            {/* LOGOUT CONFIRM */}
            {activeModal === 'logout' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  Sign out of your active session? You can log back in anytime with your registered mobile number and password.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="glass-3d-raised min-h-[46px] rounded-2xl text-sm font-semibold text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="btn-crimson-3d flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl text-sm font-bold"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

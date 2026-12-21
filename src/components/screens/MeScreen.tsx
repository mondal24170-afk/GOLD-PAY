import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronRight,
  Copy,
  FileSpreadsheet,
  Headphones,
  HelpCircle,
  KeyRound,
  LogOut,
  Megaphone,
  RefreshCw,
  Send,
  ShieldCheck,
  WalletCards,
} from 'lucide-react';
import { ASSETS, formatINR, USER_PROFILE } from '../../data/mockData';
import { AppState, ModalId } from '../../types';
import { ActiveUserProfile } from '../../utils/authStorage';
import { TiltCard3D } from '../TiltCard3D';

interface MeScreenProps {
  state: AppState;
  userProfile?: ActiveUserProfile;
  onRefreshBalance: () => void;
  onOpenPointsDetails: () => void;
  onOpenModal: (modal: ModalId) => void;
  onOpenAdmin?: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

export function MeScreen({
  state,
  userProfile,
  onRefreshBalance,
  onOpenPointsDetails,
  onOpenModal,
  onOpenAdmin,
  onToast,
}: MeScreenProps) {
  const [copiedUid, setCopiedUid] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const displayName = userProfile?.name;
  const displayMobile = userProfile?.maskedMobile ?? USER_PROFILE.maskedMobile;
  const displayUid = userProfile?.uid ?? USER_PROFILE.uid;

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(displayUid);
    } catch {
      // Fallback ignored inside restricted iframes
    }
    setCopiedUid(true);
    onToast('UID Copied', `Copied ${displayUid} to clipboard`, 'gold');
    window.setTimeout(() => setCopiedUid(false), 1800);
  };

  const handleRefresh = () => {
    setSpinning(true);
    onRefreshBalance();
    window.setTimeout(() => setSpinning(false), 600);
  };

  const settingsItems: {
    id: ModalId;
    label: string;
    Icon: typeof WalletCards;
    highlight?: boolean;
    badge?: string;
    sublabel?: string;
    iconStyle: string;
  }[] = [
    {
      id: 'bind_wallet',
      label: 'Bind Wallet APP',
      Icon: WalletCards,
      highlight: true,
      sublabel: state.walletBound ? `${state.walletApp} linked` : undefined,
      iconStyle: 'from-[#EF4444]/35 to-[#F5B942]/20 border-[#EF4444]/40 text-[#FFD372]',
    },
    {
      id: 'common_problem',
      label: 'Common Problem',
      Icon: HelpCircle,
      iconStyle: 'from-[#38BDF8]/25 to-[#0284C7]/10 border-[#38BDF8]/25 text-[#38BDF8]',
    },
    {
      id: 'online_service',
      label: 'Online Service',
      Icon: Headphones,
      iconStyle: 'from-[#38BDF8]/25 to-[#1E293B]/60 border-[#38BDF8]/25 text-[#7DD3FC]',
    },
    {
      id: 'reset_password',
      label: 'Reset Password',
      Icon: KeyRound,
      iconStyle: 'from-[#F5B942]/25 to-[#78350F]/20 border-[#F5B942]/25 text-[#F5B942]',
    },
    {
      id: 'bind_telegram',
      label: 'Bind Telegram Bot',
      Icon: Send,
      badge: 'NEW',
      sublabel: state.telegramBound ? state.telegramHandle : undefined,
      iconStyle: 'from-[#38BDF8]/30 to-[#0369A1]/20 border-[#38BDF8]/35 text-[#38BDF8]',
    },
    {
      id: 'official_channel',
      label: 'Official Channel',
      Icon: Megaphone,
      iconStyle: 'from-[#F5B942]/25 to-[#B4690E]/15 border-[#F5B942]/25 text-[#FFD372]',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top 2-col layout on desktop: Profile + Available Balance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Top Profile Card */}
        <div className="lg:col-span-6">
          <TiltCard3D
            glareColor="gold"
            intensity={5}
            className="glass-3d-card flex h-full items-center gap-4 rounded-[26px] p-5"
          >
            <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full border-2 border-[#F5B942]/55 bg-[#0B0D14] shadow-[0_0_24px_-4px_rgba(245,185,66,0.5)]">
              <img
                src={ASSETS.profileAvatar}
                alt="User 3D metallic avatar"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-110 object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              {displayName && (
                <p className="font-display truncate text-base font-extrabold text-white">
                  {displayName}
                </p>
              )}
              <p className="font-mono-num truncate text-sm font-bold tracking-wide text-slate-200 sm:text-[15px]">
                MOBILE: {displayMobile}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="glass-3d-raised inline-flex min-h-[34px] items-center gap-2 rounded-full border border-white/12 px-3 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-[#38BDF8]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <span className="font-mono-num">UID: {displayUid}</span>
                  {copiedUid ? (
                    <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#F5B942]" />
                  )}
                </button>

                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="glass-3d-raised inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#F5B942]/35 bg-[#F5B942]/10 px-3 py-1 text-xs font-bold text-[#FFD372] transition-colors hover:border-[#F5B942]/65 hover:bg-[#F5B942]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </button>
                )}
              </div>
            </div>
          </TiltCard3D>
        </div>

        {/* Available Balance Card with Points Details button */}
        <div className="lg:col-span-6">
          <TiltCard3D
            glareColor="blue"
            intensity={5}
            className="glass-3d-card flex h-full items-center justify-between gap-4 rounded-[26px] border border-[#F5B942]/22 p-5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-slate-300">
                  Available Balance
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  aria-label="Refresh balance"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${spinning ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <p className="font-mono-num metallic-gold-text mt-1.5 text-[32px] font-extrabold leading-none tracking-tight sm:text-[36px]">
                ₹{formatINR(state.balance)}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onOpenPointsDetails}
              className="btn-blue-3d inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-bold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] sm:px-5 sm:text-sm"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Points Details</span>
            </motion.button>
          </TiltCard3D>
        </div>
      </div>

      {/* My Team Card with Hinglish note */}
      <TiltCard3D
        glareColor="blue"
        intensity={4}
        className="glass-3d-card rounded-[26px] border border-[#38BDF8]/20 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-display text-sm font-extrabold tracking-wider text-[#F5B942]">
              3-LEVEL REBATE MECHANISM
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('leader_channel')}
            className="inline-flex min-h-[34px] items-center gap-0.5 text-xs font-semibold text-[#38BDF8] transition-colors hover:text-[#7DD3FC]"
          >
            <span>Leader Channel</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
          Jab aapki team mein 20 se zyada sakriya sadasya honge, to aap agent ban sakte hain aur
          dainik nishchit vetan evam atirikt puraskar prapt kar sakte hain!
        </p>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => onOpenModal('team_earnings')}
            className="btn-blue-3d inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl px-5 text-xs font-bold"
          >
            <span>View earnings</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </TiltCard3D>

      {/* Settings List — EXACT 6 items only */}
      <div className="glass-3d-card overflow-hidden rounded-[26px]">
        {settingsItems.map((item, idx) => {
          const Icon = item.Icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onOpenModal(item.id)}
              className={`group flex min-h-[62px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8] sm:px-5 ${
                idx < settingsItems.length - 1 ? 'border-b border-white/7' : ''
              } ${
                item.highlight
                  ? 'bg-gradient-to-r from-[#EF4444]/12 via-[#F5B942]/8 to-transparent hover:from-[#EF4444]/18 hover:via-[#F5B942]/12'
                  : 'hover:bg-white/[0.035]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span
                  className={`icon-socket-3d flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border bg-gradient-to-br ${item.iconStyle}`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`truncate text-sm font-semibold ${
                        item.highlight ? 'text-[#FFD372]' : 'text-slate-100'
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="rounded-full bg-gradient-to-r from-[#EF4444] to-[#F5B942] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-white shadow-[0_0_14px_rgba(239,68,68,0.6)]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.sublabel && (
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#38BDF8]">
                      {item.sublabel}
                    </p>
                  )}
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  item.highlight ? 'text-[#EF4444]' : 'text-slate-500 group-hover:text-slate-300'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Outlined Logout Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => onOpenModal('logout')}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/8 text-sm font-bold text-[#F87171] transition-all hover:border-[#EF4444] hover:bg-[#EF4444]/16 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

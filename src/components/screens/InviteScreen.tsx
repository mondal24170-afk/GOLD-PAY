import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Gift,
  Globe,
  Lock,
  MessageCircle,
  QrCode,
  Send,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { APP_DOWNLOAD_URL, DEFAULT_INVITE_CODE, formatINR } from '../../data/mockData';
import { AppState } from '../../types';
import { ActiveUserProfile, getReferralsForInviteCode } from '../../utils/authStorage';
import { buildGoldPayShareMessage, SharePosterModal } from '../SharePosterModal';
import { TiltCard3D } from '../TiltCard3D';
import { ViewReferralsModal } from '../ViewReferralsModal';

interface InviteScreenProps {
  state: AppState;
  userProfile?: ActiveUserProfile;
  onShareInvite: () => void;
  onClaimReferralMilestone: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const PURCHASE_REWARD_CONFIG = [
  { level: 1 as const, typeLabel: '1', profitPct: '3.0%', scale: 'L1 Direct' },
  { level: 2 as const, typeLabel: '2', profitPct: '2.0%', scale: 'L2 Team' },
  { level: 3 as const, typeLabel: '3', profitPct: '1.0%', scale: 'L3 Network' },
];

const MILESTONE_TARGET = 20;

export function InviteScreen({
  state,
  userProfile,
  onShareInvite,
  onClaimReferralMilestone,
  onToast,
}: InviteScreenProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [referralsOpen, setReferralsOpen] = useState(false);

  const displayCode = userProfile?.referralCode ?? DEFAULT_INVITE_CODE;
  const displayLink = userProfile?.referralLink || APP_DOWNLOAD_URL;
  const trackedReferrals = getReferralsForInviteCode(displayCode);
  const mergedReferrals = [...trackedReferrals, ...state.referrals].filter(
    (item, idx, arr) => arr.findIndex((other) => other.id === item.id) === idx
  );

  const yesterday = state.dailyArchives[0];
  const yesterdayTopUp = yesterday?.buyAmount ?? 0;
  const yesterdayPurchase = yesterday?.totalRevenue ?? 0;
  const yesterdayTeamMembers = yesterday?.teamMembers ?? 0;

  const completedOrders = Math.min(MILESTONE_TARGET, state.milestoneOrdersCompleted);
  const milestoneUnlocked =
    state.milestoneOrdersCompleted >= MILESTONE_TARGET && !state.referralMilestoneClaimed;
  const milestonePct = Math.round((completedOrders / MILESTONE_TARGET) * 100);

  const shareMessage = buildGoldPayShareMessage(state.totalRevenue, {
    referralCode: displayCode,
    referralLink: displayLink,
  });
  const encodedText = encodeURIComponent(shareMessage);
  const encodedUrl = encodeURIComponent(displayLink);

  const telegramHref = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
  const whatsappHref = `https://wa.me/?text=${encodedText}`;

  const handleCopy = async (text: string, kind: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore iframe clipboard restrictions
    }
    if (kind === 'link') {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } else {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
    onShareInvite();
    onToast(
      kind === 'code' ? 'Invite Code Copied' : 'Invite Link Copied',
      `${text} ready to share.`,
      kind === 'code' ? 'gold' : 'blue'
    );
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'GOLD PAY — Dream Team',
          text: shareMessage,
          url: displayLink,
        });
        onShareInvite();
        onToast('Invite Shared', 'GOLD PAY invite sent successfully.', 'gold');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(shareMessage);
    } catch {
      // Ignore iframe clipboard restrictions
    }
    onShareInvite();
    onToast(
      'Share Message Copied',
      'Full GOLD PAY guide & invite code copied to clipboard.',
      'blue'
    );
  };

  const handleChannelShare = (channel: string) => {
    onShareInvite();
    onToast(`Opening ${channel}`, 'GOLD PAY English invite guide ready to send.', 'blue');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h1 className="font-display metallic-silver-text text-[28px] font-extrabold leading-none tracking-tight sm:text-3xl">
            Invite
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Team Management &amp; 3-level rebate tracking
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPosterOpen(true)}
          className="btn-gold-3d inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold whitespace-nowrap"
        >
          <QrCode className="h-3.5 w-3.5" />
          <span>Share Card</span>
        </button>
      </div>

      {/* Yesterday's Rebates Card */}
      <TiltCard3D
        glareColor="blue"
        intensity={4}
        className="glass-3d-card rounded-[24px] border border-white/10 p-4 sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-white">Yesterday&apos;s Rebates</h2>
          <span className="font-mono-num text-[11px] font-medium text-slate-400">
            {yesterday ? yesterday.date : 'No archive yet'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="text-[11px] font-medium text-slate-400">Top Up</p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-white sm:text-lg">
              ₹{formatINR(yesterdayTopUp, 0)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F5B942]/20 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="inline-flex items-center justify-center gap-1 text-[11px] font-medium text-slate-400">
              <span>Purchase</span>
              <Lock className="h-3 w-3 text-[#F5B942]" aria-hidden="true" />
            </p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-[#F5B942] sm:text-lg">
              ₹{formatINR(yesterdayPurchase)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="text-[11px] font-medium text-slate-400">Team Members</p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-[#38BDF8] sm:text-lg">
              {yesterdayTeamMembers}
            </p>
          </div>
        </div>
      </TiltCard3D>

      {/* Today's Rebates Card */}
      <TiltCard3D
        glareColor="gold"
        intensity={4}
        className="glass-3d-card rounded-[24px] border border-[#F5B942]/25 p-4 sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-white">Today&apos;s Rebates</h2>
          <span className="font-mono-num rounded-full border border-[#F5B942]/30 bg-[#F5B942]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#FFD372]">
            LIVE · {state.lastResetDate}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-white/8 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="text-[11px] font-medium text-slate-400">Top Up</p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-white sm:text-lg">
              ₹{formatINR(state.buyAmount, 0)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F5B942]/25 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="text-[11px] font-medium text-slate-400">Purchase</p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-[#FFD372] sm:text-lg">
              ₹{formatINR(state.rebateTotal)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#38BDF8]/25 bg-[#0B0D14]/75 px-3 py-3 text-center">
            <p className="text-[11px] font-medium text-slate-400">Team Additions</p>
            <p className="font-mono-num mt-1.5 text-base font-bold text-[#38BDF8] sm:text-lg">
              +{state.teamAdditionsToday}
            </p>
          </div>
        </div>
      </TiltCard3D>

      {/* ₹401 Referral Milestone Card (20-Task / 20-Order Rule) */}
      <TiltCard3D
        glareColor="gold"
        intensity={5}
        className="glass-3d-card relative overflow-hidden rounded-[24px] border border-[#F5B942]/35 p-4 sm:p-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#F5B942]/18 blur-[42px]"
        />
        <div className="relative z-10 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="icon-socket-3d flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#F5B942]/45 bg-[#F5B942]/15 text-[#F5B942]">
                <Gift className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-white">
                  Refer &amp; Earn <span className="font-mono-num text-[#FFD372]">₹401</span>
                </h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  Friend installs app, uses invite code, and completes 20 tasks/orders.
                </p>
              </div>
            </div>

            <span className="font-mono-num shrink-0 rounded-full border border-white/12 bg-[#0B0D14]/80 px-2.5 py-1 text-xs font-bold text-[#FFD372]">
              {completedOrders}/{MILESTONE_TARGET}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-white/8 bg-[#0B0D14]/90">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${milestonePct}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#F5B942] to-[#FFD372]"
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                {state.referralMilestoneClaimed
                  ? 'Bonus credited to Points Details'
                  : milestoneUnlocked
                    ? 'Unlocked! Tap Claim to credit ₹401'
                    : `${MILESTONE_TARGET - completedOrders} more orders to unlock`}
              </span>
              <span className="font-mono-num font-semibold text-slate-300">{milestonePct}%</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!milestoneUnlocked}
            onClick={onClaimReferralMilestone}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold transition-all ${
              state.referralMilestoneClaimed
                ? 'cursor-default border border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                : milestoneUnlocked
                  ? 'btn-gold-3d'
                  : 'cursor-not-allowed border border-white/10 bg-[#0B0D14]/70 text-slate-400'
            }`}
          >
            {state.referralMilestoneClaimed ? (
              <>
                <Check className="h-4 w-4" />
                <span>Claimed ₹401 Bonus</span>
              </>
            ) : milestoneUnlocked ? (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Claim ₹401 Bonus</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Locked ({completedOrders}/{MILESTONE_TARGET})</span>
              </>
            )}
          </button>
        </div>
      </TiltCard3D>

      {/* Invite Link Box + More ways */}
      <div className="glass-3d-card space-y-3 rounded-[24px] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-white">App Download Link (APK)</h2>
          <button
            type="button"
            onClick={() => handleCopy(displayCode, 'code')}
            className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#F5B942]/35 bg-[#F5B942]/12 px-2.5 text-[11px] font-bold text-[#FFD372] transition-colors hover:bg-[#F5B942]/20"
          >
            <span className="font-mono-num">{displayCode}</span>
            {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B0D14]/82 px-3.5 py-2.5">
          <p className="font-mono-num min-w-0 flex-1 truncate text-xs font-semibold text-slate-200">
            {displayLink}
          </p>
          <button
            type="button"
            onClick={() => handleCopy(displayLink, 'link')}
            className="btn-gold-3d inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedLink ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* More ways — EXACT 5 3D buttons */}
        <div className="pt-1">
          <p className="mb-2.5 text-xs font-semibold text-slate-300">More ways</p>
          <div className="grid grid-cols-5 gap-2">
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleChannelShare('Telegram')}
              className="glass-3d-raised group flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 p-2 text-center transition-all hover:border-[#38BDF8]/50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#38BDF8]/18 text-[#7DD3FC] transition-transform group-hover:-translate-y-0.5">
                <Send className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-200">Telegram</span>
            </a>

            <a
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleChannelShare('FaceBook')}
              className="glass-3d-raised group flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 p-2 text-center transition-all hover:border-[#38BDF8]/50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 transition-transform group-hover:-translate-y-0.5">
                <Globe className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-200">FaceBook</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleChannelShare('WhatsApp')}
              className="glass-3d-raised group flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 p-2 text-center transition-all hover:border-emerald-400/50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 transition-transform group-hover:-translate-y-0.5">
                <MessageCircle className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-200">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="glass-3d-raised group flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 p-2 text-center transition-all hover:border-[#F5B942]/55"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F5B942]/18 text-[#FFD372] transition-transform group-hover:-translate-y-0.5">
                <QrCode className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-200">QR code</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="glass-3d-raised group flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 p-2 text-center transition-all hover:border-[#EF4444]/50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EF4444]/18 text-[#FCA5A5] transition-transform group-hover:-translate-y-0.5">
                <Share2 className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-200">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Purchase Reward Table + View Referrals Button (Simulate & fake feed removed) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <h2 className="font-display text-base font-bold text-white">Purchase Reward</h2>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setReferralsOpen(true)}
            className="btn-blue-3d inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
          >
            <Users className="h-3.5 w-3.5" />
            <span>View Referrals ({mergedReferrals.length})</span>
          </motion.button>
        </div>

        <div className="glass-3d-card overflow-hidden rounded-[22px] border border-white/10">
          <div className="grid grid-cols-4 border-b border-white/10 bg-[#0B0D14]/75 px-4 py-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <span>Type</span>
            <span className="text-center">Profit%</span>
            <span className="text-center">Scale</span>
            <span className="text-right">DAU</span>
          </div>

          <div className="divide-y divide-white/6">
            {PURCHASE_REWARD_CONFIG.map((cfg) => {
              const tier = state.teamTiers.find((t) => t.level === cfg.level);
              const dau = tier?.activeMembers ?? 0;
              return (
                <div
                  key={cfg.level}
                  className="grid grid-cols-4 items-center px-4 py-3.5 text-sm transition-colors hover:bg-white/[0.02]"
                >
                  <span className="inline-flex items-center gap-2 font-bold text-white">
                    <span
                      className={`font-mono-num flex h-6 w-6 items-center justify-center rounded-lg text-xs font-extrabold ${
                        cfg.level === 1
                          ? 'border border-[#F5B942]/45 bg-[#F5B942]/18 text-[#FFD372]'
                          : cfg.level === 2
                            ? 'border border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#7DD3FC]'
                            : 'border border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]'
                      }`}
                    >
                      {cfg.typeLabel}
                    </span>
                  </span>
                  <span className="font-mono-num text-center font-bold text-[#F5B942]">
                    {cfg.profitPct}
                  </span>
                  <span className="text-center text-xs font-medium text-slate-300">
                    {cfg.scale}
                  </span>
                  <span className="font-mono-num text-right font-bold text-[#38BDF8]">{dau}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* GOLD PAY Share Poster Modal */}
      <SharePosterModal
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        totalRevenue={state.totalRevenue}
        userProfile={userProfile}
        onShared={onShareInvite}
        onToast={onToast}
      />

      {/* Real Tracked Referrals Modal */}
      <ViewReferralsModal
        open={referralsOpen}
        onClose={() => setReferralsOpen(false)}
        referrals={mergedReferrals}
        inviteCode={displayCode}
        inviteLink={displayLink}
        onCopyInvite={onShareInvite}
        onToast={onToast}
      />
    </div>
  );
}

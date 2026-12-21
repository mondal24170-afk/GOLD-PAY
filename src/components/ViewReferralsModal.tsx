import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, UserCheck, Users, X } from 'lucide-react';
import { useState } from 'react';
import { USER_PROFILE } from '../data/mockData';
import { ReferralRecord } from '../types';

interface ViewReferralsModalProps {
  open: boolean;
  onClose: () => void;
  referrals: ReferralRecord[];
  inviteCode?: string;
  inviteLink?: string;
  onCopyInvite: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

export function ViewReferralsModal({
  open,
  onClose,
  referrals,
  inviteCode,
  inviteLink,
  onCopyInvite,
  onToast,
}: ViewReferralsModalProps) {
  const [copied, setCopied] = useState(false);
  const displayCode = inviteCode ?? USER_PROFILE.referralCode;
  const displayLink = inviteLink ?? USER_PROFILE.referralLink;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const activeCount = referrals.filter((r) => r.status === 'Active' || r.ordersCompleted > 0).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayLink);
    } catch {
      // Ignore iframe clipboard restrictions
    }
    setCopied(true);
    onCopyInvite();
    onToast('Invite Link Copied', displayLink, 'gold');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center px-3 pt-4 pb-[92px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tracked Referrals"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05070C]/84 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="glass-3d-card relative z-10 flex max-h-[calc(100dvh-116px)] w-full max-w-md flex-col overflow-hidden rounded-[28px] border border-[#38BDF8]/35 bg-[#0E111B] shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:max-h-[85vh]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/15 text-[#7DD3FC]">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-white">View Referrals</h2>
                  <p className="text-[11px] text-slate-400">Real tracked signups &amp; downloads</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close referrals modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#F5B942]/45 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Summary Strip */}
            <div className="grid shrink-0 grid-cols-2 gap-3 border-b border-white/8 bg-[#0B0D14]/65 px-5 py-3.5">
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-center">
                <p className="text-[11px] text-slate-400">Total Signups</p>
                <p className="font-mono-num mt-0.5 text-xl font-extrabold text-white">
                  {referrals.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-3.5 py-2.5 text-center">
                <p className="text-[11px] text-slate-300">Active Members</p>
                <p className="font-mono-num mt-0.5 text-xl font-extrabold text-[#7DD3FC]">
                  {activeCount}
                </p>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {referrals.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <span className="icon-socket-3d flex h-14 w-14 items-center justify-center rounded-2xl border border-white/12 bg-white/5 text-slate-400">
                    <UserCheck className="h-6 w-6" />
                  </span>
                  <h3 className="font-display mt-4 text-base font-bold text-white">
                    0 Referrals Recorded
                  </h3>
                  <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-slate-400">
                    No fake or simulated signups are shown. Share your invite code or link — real signups and downloads appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {referrals.map((ref) => (
                    <div
                      key={ref.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0B0D14]/82 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-xs font-bold text-white">
                            {ref.uid}
                          </span>
                          <span className="rounded-full border border-[#F5B942]/35 bg-[#F5B942]/14 px-2 py-0.5 text-[10px] font-bold text-[#FFD372]">
                            L{ref.level}
                          </span>
                        </div>
                        <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                          {ref.maskedMobile} · Joined {ref.joinedAt}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            ref.status === 'Active'
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-[#38BDF8]/35 bg-[#38BDF8]/12 text-[#7DD3FC]'
                          }`}
                        >
                          {ref.status}
                        </span>
                        <p className="font-mono-num mt-1 text-[10px] text-slate-400">
                          {ref.ordersCompleted} orders
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pinned Bottom Action Bar */}
            <div className="shrink-0 border-t border-white/10 bg-[#0B0D14]/96 px-5 py-3.5 backdrop-blur-xl">
              <button
                type="button"
                onClick={handleCopy}
                className="btn-gold-3d flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Invite Link Copied' : `Copy Invite Link (${displayCode})`}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

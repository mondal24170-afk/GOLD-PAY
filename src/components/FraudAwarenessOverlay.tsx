import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';

export const FRAUD_AWARENESS_POSTER_URL =
  '/assets/aistudio/file_00000000b90882119f2f02e3202c532f_1366ed2a.png';

const SAFETY_TIPS = [
  {
    title: 'Ignore Fake Lottery & Prize Messages',
    detail:
      'Never trust unsolicited calls, texts, or forwards claiming you won a cash prize or jackpot.',
  },
  {
    title: 'Never Pay Advance Fees',
    detail:
      'Genuine rewards never ask for processing charges, GST transfers, or upfront deposits to claim winnings.',
  },
  {
    title: 'Protect OTPs, PINs & Bank Details',
    detail:
      'Never share one-time passwords, security PINs, UPI approvals, or account credentials with unknown callers.',
  },
  {
    title: 'Avoid Unknown Links & APKs',
    detail:
      'Do not tap suspicious links promising instant money, and verify alerts through official channels only.',
  },
] as const;

interface FraudAwarenessOverlayProps {
  open: boolean;
  onContinue: () => void;
}

export function FraudAwarenessOverlay({
  open,
  onContinue,
}: FraudAwarenessOverlayProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onContinue]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="fraud-awareness-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Fraud Awareness Safety Notice"
          className="fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-[#070508]/97 px-4 py-5 backdrop-blur-2xl sm:items-center sm:justify-center sm:p-6"
        >
          {/* Ambient intense red background pools */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            <motion.div
              animate={{ opacity: [0.34, 0.62, 0.34], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#EF4444]/40 blur-[120px]"
            />
            <div className="absolute -bottom-24 left-1/2 h-64 w-[480px] -translate-x-1/2 rounded-full bg-[#DC2626]/22 blur-[110px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-4 pb-6"
          >
            {/* Top Bar: Notice Badge + Cut/Close (X) Button */}
            <div className="flex w-full items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/70 bg-[#EF4444]/20 px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-[#FEE2E2] shadow-[0_0_26px_-4px_rgba(239,68,68,0.8)]">
                <ShieldAlert className="h-4 w-4 animate-pulse text-[#FF4D4D]" />
                <span>NOTICE · FRAUD ALERT</span>
              </div>

              <button
                type="button"
                onClick={onContinue}
                aria-label="Close notice"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EF4444]/75 bg-[#1B090C]/95 text-[#FEE2E2] shadow-[0_0_20px_rgba(239,68,68,0.55)] transition-all hover:scale-105 hover:bg-[#EF4444] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D4D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Highlighted Full Poster Photo with Intense Running Red Glow & Sheen */}
            <div className="relative w-full">
              {/* Pulsing red backlight halo behind the whole photo */}
              <div
                aria-hidden="true"
                className="red-highlight-halo pointer-events-none absolute -inset-2 rounded-[30px] bg-[#EF4444]/35 blur-xl"
              />

              {/* Animated spinning red border ring around the entire photo */}
              <div className="red-highlight-ring relative rounded-[26px] p-[3.5px]">
                <div className="relative overflow-hidden rounded-[23px] bg-[#0B0D14]">
                  <img
                    src={FRAUD_AWARENESS_POSTER_URL}
                    alt="Public fraud awareness poster warning against lottery scams"
                    className="block max-h-[56vh] w-full object-contain sm:max-h-[60vh]"
                  />
                  {/* Sweeping red highlight sheen across the entire photo */}
                  <div
                    aria-hidden="true"
                    className="red-sweep-overlay pointer-events-none absolute inset-y-0 left-0 w-1/2"
                  />
                  {/* Subtle pulsing red inner vignette frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[23px] ring-2 ring-inset ring-[#FF3B3B]/65 shadow-[inset_0_0_26px_rgba(239,68,68,0.4)]"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="w-full space-y-2.5">
              <button
                type="button"
                onClick={() => setDetailsOpen((prev) => !prev)}
                aria-expanded={detailsOpen}
                className="glass-3d-raised flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/60 bg-[#EF4444]/16 px-4 text-sm font-bold text-[#FEE2E2] transition-colors hover:border-[#FF5555] hover:bg-[#EF4444]/26 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
              >
                <AlertTriangle className="h-4 w-4 text-[#F5B942]" />
                <span>{detailsOpen ? 'Hide Safety Details' : 'View Safety Details'}</span>
                {detailsOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {/* Expandable Generic Safety Warning Card (Zero PII) */}
              <AnimatePresence initial={false}>
                {detailsOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -6 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-[24px] border border-[#EF4444]/45 bg-[#120D14]/96 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
                      <div className="mb-3 flex items-center gap-2.5 border-b border-white/8 pb-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/18 text-[#FCA5A5]">
                          <ShieldCheck className="h-4 w-4" />
                        </span>
                        <div>
                          <h2 className="font-display text-sm font-extrabold text-white">
                            Stay Safe from Lottery &amp; Payment Scams
                          </h2>
                          <p className="text-[11px] text-slate-400">
                            General digital safety guidelines for all users
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {SAFETY_TIPS.map((tip, idx) => (
                          <div
                            key={tip.title}
                            className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-[#0B0D14]/85 p-3"
                          >
                            <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#F5B942]/40 bg-[#F5B942]/14 text-[11px] font-extrabold text-[#FFD372]">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white">{tip.title}</p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {tip.detail}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-[11px] text-[#FECACA]">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                        <span>
                          Never transfer money or disclose sensitive codes to unverified contacts.
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={onContinue}
                className="btn-gold-3d flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold tracking-wide shadow-[0_14px_34px_-10px_rgba(245,185,66,0.6)] sm:text-base"
              >
                <span>Continue to App</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface RedHighlightTopBannerProps {
  onOpenNotice: () => void;
  compact?: boolean;
}

/**
 * Persistent top photo-only banner displayed after the initial notice is closed.
 * Shows the full uncropped awareness poster with a continuous running red highlight
 * border, pulsing red backlight, and sweeping red sheen across the entire photo.
 */
export function RedHighlightTopBanner({
  onOpenNotice,
  compact = false,
}: RedHighlightTopBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4"
    >
      <button
        type="button"
        onClick={onOpenNotice}
        aria-label="Open full fraud awareness notice"
        className="group relative block w-full rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D4D]"
      >
        {/* Continuous pulsing red backlight halo */}
        <div
          aria-hidden="true"
          className="red-highlight-halo pointer-events-none absolute -inset-1.5 rounded-[26px] bg-[#EF4444]/35 blur-lg"
        />

        {/* Continuous spinning red border ring */}
        <div className="red-highlight-ring relative rounded-[22px] p-[3px]">
          <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[19px] bg-gradient-to-r from-[#1A0507] via-[#2B080C] to-[#1A0507]">
            {/* Full uncropped photo highlighted in red */}
            <img
              src={FRAUD_AWARENESS_POSTER_URL}
              alt="Highlighted fraud awareness poster"
              className={`block w-full object-contain transition-transform duration-300 group-hover:scale-[1.015] ${
                compact ? 'max-h-[180px] sm:max-h-[210px]' : 'max-h-[340px] sm:max-h-[380px]'
              }`}
            />

            {/* Sweeping red highlight sheen across the entire photo frame */}
            <div
              aria-hidden="true"
              className="red-sweep-overlay pointer-events-none absolute inset-y-0 left-0 w-1/2"
            />

            {/* Crisp pulsing red inner frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[19px] ring-2 ring-inset ring-[#FF3B3B]/70 shadow-[inset_0_0_24px_rgba(239,68,68,0.45)]"
            />
          </div>
        </div>
      </button>
    </motion.div>
  );
}

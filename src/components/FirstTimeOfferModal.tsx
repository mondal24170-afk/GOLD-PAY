import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Gift, ShieldCheck, Sparkles, X } from 'lucide-react';
import { FIRST_TIME_OFFER_ORDER, FIRST_TIME_OFFER_REWARD, formatINR } from '../data/mockData';

interface FirstTimeOfferModalProps {
  open: boolean;
  onClose: () => void;
  onAcceptOffer: () => void;
}

export function FirstTimeOfferModal({
  open,
  onClose,
  onAcceptOffer,
}: FirstTimeOfferModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const orderAmount = FIRST_TIME_OFFER_ORDER.amount;
  const finalReturn = orderAmount + FIRST_TIME_OFFER_REWARD;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center px-3 pt-4 pb-[92px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="First-Time Welcome Offer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05070C]/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-sm rounded-[30px] p-[2px] offer-ring-spin"
          >
            <div className="flex max-h-[calc(100dvh-120px)] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#151A2A] via-[#0F131F] to-[#0B0D14] sm:max-h-[88vh]">
              {/* Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-5 py-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B942]/45 bg-[#F5B942]/16 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#FFD372] uppercase">
                  <Sparkles className="h-3 w-3" />
                  <span>One-Time Only</span>
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close welcome offer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#F5B942]/45 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full p-[2px] offer-ring-spin">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0E121E] text-[#FFD372]">
                    <Gift className="h-7 w-7" />
                  </div>
                </div>

                <div>
                  <h2 className="font-display metallic-gold-text text-2xl font-extrabold tracking-tight">
                    First-Time Welcome Offer
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Exclusive bonus for brand-new users placing their very first order.
                  </p>
                </div>

                {/* Amount & Income Breakdown */}
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#0B0D14]/85 p-3.5">
                  <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5">
                    <p className="text-[11px] font-medium text-slate-400">Order Amount</p>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-white">
                      ₹{formatINR(orderAmount, 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#F5B942]/40 bg-[#F5B942]/14 px-3 py-2.5">
                    <p className="text-[11px] font-medium text-[#FFD372]">Welcome Income</p>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-[#FFD372]">
                      +₹{formatINR(FIRST_TIME_OFFER_REWARD, 0)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-4 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                    <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
                    <span>Final Settlement</span>
                  </span>
                  <span className="font-mono-num text-base font-extrabold text-[#7DD3FC]">
                    ₹{formatINR(finalReturn)}
                  </span>
                </div>

                {/* Auto-Expire Rule Notice */}
                <div className="flex items-start gap-2 rounded-2xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3 text-left text-[11px] leading-relaxed text-[#FECACA]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                  <span>
                    Strictly one-time. Once used—or after you complete any order of ₹100 or more—this ₹1,000 (₹201 income) offer disappears permanently.
                  </span>
                </div>
              </div>

              {/* Pinned Action Bar */}
              <div className="shrink-0 border-t border-white/10 bg-[#0B0D14]/96 px-5 py-3.5 backdrop-blur-xl">
                <button
                  type="button"
                  onClick={onAcceptOffer}
                  className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold"
                >
                  <span>Start ₹1,000 Offer (+₹201)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

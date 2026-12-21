import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Home,
  ImagePlus,
  Loader2,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  formatCountdown,
  formatINR,
  getOrderRewardDetails,
} from '../../data/mockData';
import { PaymentSession } from '../../types';
import { isUtrAlreadyUsed } from '../../utils/adminLedger';
import { TiltCard3D } from '../TiltCard3D';

interface PaymentTasksScreenProps {
  session: PaymentSession;
  onBack: () => void;
  onCancelOrder: () => void;
  onLockOrder: () => void;
  onVerifyStart: (utr: string, fileName: string) => void;
  onVerifyComplete: (utr: string, fileName: string) => void;
  onGoHome: () => void;
  onOpenSupport: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const INITIAL_TIMER_SECONDS = 420; // strictly 07:00

export function PaymentTasksScreen({
  session,
  onBack,
  onCancelOrder,
  onLockOrder,
  onVerifyStart,
  onVerifyComplete,
  onGoHome,
  onOpenSupport,
  onToast,
}: PaymentTasksScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_TIMER_SECONDS);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showUpiFallback, setShowUpiFallback] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [amountInput, setAmountInput] = useState(() => String(session.order.amount));
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isImageFile, setIsImageFile] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [verifyStage, setVerifyStage] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLowTime = secondsLeft <= 60;
  const isExpired = secondsLeft === 0;
  const { reward, finalAmount, rateLabel } = getOrderRewardDetails(session.order);

  const upiDeepLink = useMemo(() => {
    const amount = session.order.amount.toFixed(2);
    return `upi://pay?pa=${encodeURIComponent(session.upiId)}&pn=${encodeURIComponent(session.receiverName)}&am=${amount}&cu=INR&tn=Order${session.orderId}`;
  }, [session.order.amount, session.orderId, session.receiverName, session.upiId]);

  useEffect(() => {
    if (
      session.locked ||
      session.progressStep === 'verifying' ||
      session.progressStep === 'success' ||
      session.progressStep === 'check'
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.locked, session.progressStep]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onVerifyCompleteRef = useRef(onVerifyComplete);
  onVerifyCompleteRef.current = onVerifyComplete;

  // Run animated 4-point instant verification sequence once submitted
  useEffect(() => {
    if (session.progressStep !== 'verifying') return;
    setVerifyStage(0);
    const t1 = window.setTimeout(() => setVerifyStage(1), 320);
    const t2 = window.setTimeout(() => setVerifyStage(2), 680);
    const t3 = window.setTimeout(() => setVerifyStage(3), 1020);
    const t4 = window.setTimeout(() => {
      onVerifyCompleteRef.current(session.submittedUtr ?? '', session.screenshotName ?? '');
    }, 1450);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [session.progressStep, session.screenshotName, session.submittedUtr]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(session.upiId);
    } catch {
      // Ignore iframe clipboard restrictions
    }
    setCopiedUpi(true);
    onToast('UPI ID Copied', session.upiId, 'gold');
    window.setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleGoToPayment = () => {
    try {
      const anchor = document.createElement('a');
      anchor.href = upiDeepLink;
      anchor.rel = 'noopener noreferrer';
      anchor.click();
    } catch {
      // Safe fallback handled by modal below
    }
    setShowUpiFallback(true);
    onToast('Launching Payment Link', `Receiver: ${session.receiverName}`, 'blue');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    if (!file.type.startsWith('image/')) {
      setIsImageFile(false);
      setFileName('');
      setPreviewUrl(null);
      setFormError('Please upload a valid image screenshot (PNG, JPG, or WEBP).');
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setFileName(file.name);
    setIsImageFile(true);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fileName || !isImageFile) {
      const msg = 'Payment screenshot is required. Please attach an image receipt.';
      setFormError(msg);
      onToast('Screenshot Missing', msg, 'crimson');
      return;
    }

    const cleanUtr = utrInput.replace(/\D/g, '');
    if (!/^\d{12}$/.test(cleanUtr)) {
      const msg = 'Enter a valid 12-digit UTR / Transaction ID.';
      setFormError(msg);
      onToast('Invalid UTR', msg, 'crimson');
      return;
    }

    if (isUtrAlreadyUsed(cleanUtr)) {
      const msg = 'This 12-digit UTR has already been used. Duplicate UTRs are rejected.';
      setFormError(msg);
      onToast('Duplicate UTR Rejected', msg, 'crimson');
      return;
    }

    const parsedAmount = Number(amountInput.trim());
    if (!Number.isFinite(parsedAmount) || Math.abs(parsedAmount - session.order.amount) >= 0.01) {
      const msg = `Payment amount must match the exact order amount of ₹${formatINR(session.order.amount)}.`;
      setFormError(msg);
      onToast('Amount Mismatch', msg, 'crimson');
      return;
    }

    setShowUploadModal(false);
    onVerifyStart(cleanUtr, fileName);
  };

  // SLEEK PAYMENT SUCCESS SCREEN
  if (session.progressStep === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-5 pb-10 pt-2"
      >
        <TiltCard3D
          intensity={4}
          glareColor="gold"
          className="glass-3d-card overflow-hidden rounded-[28px] border border-emerald-400/35 bg-gradient-to-b from-emerald-500/12 via-[#111522]/96 to-[#0B0D14] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.08 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-400/70 bg-emerald-500/20 shadow-[0_0_38px_rgba(52,211,153,0.45)]"
          >
            <CheckCircle2 className="h-10 w-10 text-emerald-300" />
          </motion.div>

          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>VERIFIED &amp; CREDITED</span>
          </p>

          <h1 className="font-display metallic-gold-text mt-3 text-3xl font-extrabold tracking-tight">
            Payment Success
          </h1>
          <p className="mt-1.5 text-xs text-slate-300">
            Your payment to <span className="font-bold text-white">{session.receiverName}</span> has
            been verified and credited to your Available Balance.
          </p>

          {/* Total Credited Highlight */}
          <div className="mt-5 rounded-2xl border border-[#F5B942]/35 bg-[#F5B942]/10 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
              Total Credited to Balance
            </p>
            <p className="font-mono-num metallic-gold-text mt-1 text-4xl font-extrabold leading-none">
              +₹{formatINR(finalAmount)}
            </p>
            <p className="font-mono-num mt-2 text-xs text-slate-300">
              ₹{formatINR(session.order.amount)} order +{' '}
              <span className="font-bold text-[#38BDF8]">₹{formatINR(reward)} reward ({rateLabel})</span>
            </p>
          </div>

          {/* Receipt Breakdown */}
          <div className="mt-5 divide-y divide-white/8 rounded-2xl border border-white/10 bg-[#0B0D14]/85 px-4 text-left text-xs">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-400">Receiver Name</span>
              <span className="font-bold text-white">{session.receiverName}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-400">UPI ID</span>
              <span className="font-mono-num font-semibold text-[#F5B942]">{session.upiId}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-400">Order ID</span>
              <span className="font-mono-num font-semibold text-slate-200">{session.orderId}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-400">12-Digit UTR</span>
              <span className="font-mono-num font-bold text-[#38BDF8]">
                {session.submittedUtr}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-400">Status</span>
              <span className="font-bold text-emerald-300">Payment Success</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="btn-gold-3d mt-6 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold tracking-wide sm:text-base"
          >
            <Home className="h-4 w-4" />
            <span>Go to Home</span>
          </button>
        </TiltCard3D>
      </motion.div>
    );
  }

  // INSTANT VERIFICATION PROGRESS STEP
  if (session.progressStep === 'verifying') {
    const checks = [
      { label: 'Payment screenshot attached & validated', done: verifyStage >= 0 },
      { label: `12-digit UTR unique (${session.submittedUtr})`, done: verifyStage >= 1 },
      {
        label: `Amount matches order (₹${formatINR(session.order.amount)})`,
        done: verifyStage >= 2,
      },
      { label: `Receiver matched: ${session.receiverName}`, done: verifyStage >= 3 },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-5 pb-10 pt-4"
      >
        <div className="glass-3d-card rounded-[28px] border border-[#38BDF8]/35 bg-[#111522]/96 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#38BDF8]/45 bg-[#38BDF8]/14 text-[#38BDF8] shadow-[0_0_32px_rgba(56,189,248,0.35)]">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-extrabold text-white">
            AI Verifying Payment...
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Checking screenshot, UTR uniqueness, amount &amp; receiver details
          </p>

          <div className="mt-6 space-y-2.5 text-left">
            {checks.map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all duration-300 ${
                  item.done
                    ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200'
                    : 'border-white/10 bg-[#0B0D14]/80 text-slate-400'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#38BDF8]" />
                )}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4 pb-10 sm:space-y-5">
      {/* Header: Back arrow + Payment Tasks */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Select Payment Wallet"
          className="glass-3d-raised flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display metallic-silver-text truncate text-2xl font-extrabold leading-tight tracking-tight">
            Payment Tasks
          </h1>
          <p className="truncate text-xs text-slate-400">
            Method:{' '}
            <span className="font-semibold text-[#38BDF8]">
              {session.selectedMethod?.name ?? 'UPI'}
            </span>
          </p>
        </div>
      </div>

      {/* Top Order & Timer Card with Silent Red Alert when <= 01:00 */}
      <TiltCard3D
        intensity={3}
        glareColor={isLowTime || session.locked ? 'crimson' : 'gold'}
        className={`glass-3d-card rounded-[26px] border p-5 transition-all duration-500 ${
          isLowTime
            ? 'border-[#EF4444] bg-gradient-to-b from-[#EF4444]/16 via-[#19131C]/94 to-[#120D14]/98 shadow-[0_0_34px_-6px_rgba(239,68,68,0.62),inset_0_1px_0_rgba(255,160,160,0.28)]'
            : session.locked
              ? 'border-[#F5B942]/60 shadow-[0_0_24px_-8px_rgba(245,185,66,0.4)]'
              : 'border-[#F5B942]/28'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono-num text-xs font-semibold text-slate-300">
            ID: {session.orderId}
          </p>

          <div
            className={`font-mono-num inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-extrabold transition-colors duration-500 ${
              isLowTime
                ? 'border-[#EF4444] bg-[#EF4444]/22 text-[#FCA5A5] shadow-[0_0_18px_rgba(239,68,68,0.55)]'
                : 'border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#7DD3FC]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{formatCountdown(secondsLeft)}</span>
          </div>
        </div>

        {/* Silent Visual Red Alert Warning Badge (<= 01:00) */}
        <AnimatePresence>
          {isLowTime && !session.locked && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-3"
            >
              <motion.div
                animate={{ opacity: [1, 0.58, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/70 bg-[#EF4444]/20 px-3.5 py-1.5 text-xs font-bold text-[#FECACA] shadow-[0_0_20px_rgba(239,68,68,0.4)]"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>
                  {isExpired
                    ? 'Time expired · Cancel or Lock order'
                    : 'Hurry! Less than 1 minute left'}
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Locked Badge */}
        {session.locked && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#F5B942]/60 bg-[#F5B942]/18 px-3.5 py-1.5 text-xs font-bold text-[#FFD372]">
            <Lock className="h-3.5 w-3.5" />
            <span>Order Locked · Contact support with UTR</span>
          </div>
        )}

        {/* Warning note */}
        <p className="mt-3.5 rounded-2xl border border-[#F5B942]/25 bg-[#F5B942]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#FDE68A]">
          Please pay the exact order amount to <span className="font-bold text-white">{session.receiverName}</span> using the selected method to receive your instant verified reward.
        </p>

        {/* Large Payment Amount */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-white/8 pt-4">
          <div>
            <p className="text-xs font-medium text-slate-400">Payment Amount</p>
            <p className="font-mono-num metallic-gold-text mt-1 text-[38px] font-extrabold leading-none tracking-tight sm:text-[42px]">
              ₹{session.order.amount.toFixed(1)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-slate-400">{rateLabel} Reward</p>
            <p className="font-mono-num mt-0.5 text-sm font-bold text-[#38BDF8]">
              +₹{formatINR(reward)}
            </p>
          </div>
        </div>
      </TiltCard3D>

      {/* 2-Step Stepper Bar: Payment Information -> Auto Verify */}
      <div className="glass-3d-raised flex items-center justify-between gap-3 rounded-[22px] p-4">
        <div className="flex flex-1 items-center gap-2.5">
          <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD778] to-[#F5B942] text-xs font-extrabold text-[#161005] shadow-[0_0_16px_rgba(245,185,66,0.65)]">
            1
          </span>
          <span className="text-xs font-bold text-[#FFD372] sm:text-sm">Payment Information</span>
        </div>

        <div className="h-[2px] w-8 shrink-0 rounded-full bg-white/15 sm:w-16" />

        <div className="flex flex-1 items-center justify-end gap-2.5">
          <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-xs font-extrabold text-slate-500">
            2
          </span>
          <span className="text-xs font-bold text-slate-500 sm:text-sm">Instant Verify</span>
        </div>
      </div>

      {/* Receiver Details Card */}
      <TiltCard3D
        intensity={4}
        glareColor="blue"
        className="glass-3d-card space-y-3 rounded-[26px] border border-white/10 p-5"
      >
        <h2 className="font-display text-sm font-bold tracking-wide text-slate-200">
          Receiver Details
        </h2>

        <div className="divide-y divide-white/8 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-slate-400">Name</span>
            <span className="font-semibold text-white">{session.receiverName}</span>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-slate-400">Account Number</span>
            <span className="font-mono-num font-semibold text-slate-200">
              {session.receiverAccount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2.5">
            <div className="min-w-0">
              <span className="block text-xs text-slate-400">UPI ID</span>
              <span className="font-mono-num mt-0.5 block truncate text-sm font-bold text-[#F5B942]">
                {session.upiId}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyUpi}
              className="btn-blue-3d inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
            >
              {copiedUpi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </TiltCard3D>

      {/* Primary & Secondary Action Buttons */}
      <div className="space-y-3 pt-1">
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={handleGoToPayment}
          disabled={session.locked}
          className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-extrabold tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:text-base ${
            session.locked
              ? 'cursor-not-allowed border border-white/10 bg-white/8 text-slate-500'
              : 'btn-gold-3d'
          }`}
        >
          <ExternalLink className="h-4 w-4" />
          <span>1. Go to payment</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => {
            setFormError('');
            setAmountInput(String(session.order.amount));
            setShowUploadModal(true);
          }}
          disabled={session.locked}
          className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] ${
            session.locked
              ? 'cursor-not-allowed border-white/10 bg-white/5 text-slate-500'
              : 'glass-3d-raised border-[#38BDF8]/55 bg-[#38BDF8]/10 text-[#7DD3FC] shadow-[0_0_20px_-8px_rgba(56,189,248,0.5)] hover:border-[#38BDF8] hover:bg-[#38BDF8]/18'
          }`}
        >
          <Upload className="h-4 w-4" />
          <span>2. Upload Screenshot &amp; Verify UTR</span>
        </motion.button>
      </div>

      {/* Bottom Text Actions */}
      <div className="flex items-center justify-center gap-8 pt-1">
        <button
          type="button"
          onClick={onCancelOrder}
          className="min-h-[40px] rounded-lg px-3 text-xs font-semibold text-slate-400 underline-offset-4 transition-colors hover:text-[#EF4444] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]"
        >
          Cancel order
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
        <button
          type="button"
          onClick={onLockOrder}
          className="min-h-[40px] rounded-lg px-3 text-xs font-semibold text-[#F5B942] underline-offset-4 transition-colors hover:text-[#FFD372] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
        >
          {session.locked ? 'Contact support with UTR' : 'Lock order'}
        </button>
      </div>

      {session.locked && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onOpenSupport}
            className="text-xs font-semibold text-[#38BDF8] hover:underline"
          >
            Open Online Service to submit UTR
          </button>
        </div>
      )}

      {/* Tips Info Box */}
      <div className="rounded-[22px] border border-[#EF4444]/30 bg-gradient-to-br from-[#EF4444]/12 via-[#F5B942]/8 to-[#121014]/90 p-4 text-xs leading-relaxed text-slate-200">
        <p className="font-display mb-2 text-xs font-bold tracking-wider text-[#F5B942]">Tips</p>
        <p className="text-slate-200/95">
          ① Pay the exact amount to <span className="font-bold text-white">{session.receiverName}</span> ({session.upiId}).
        </p>
        <p className="mt-1.5 text-slate-200/95">
          ② Upload your payment screenshot and enter the unique{' '}
          <span className="font-semibold text-[#7DD3FC]">12-digit UTR</span> for instant verification and balance credit.
        </p>
      </div>

      {/* Desktop UPI Fallback Modal */}
      <AnimatePresence>
        {showUpiFallback && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="UPI Payment Fallback"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUpiFallback(false)}
              className="absolute inset-0 bg-black/72 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-t-[28px] border border-white/12 bg-[#111522]/98 p-5 pb-7 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-white">Complete UPI Payment</h2>
                <button
                  type="button"
                  onClick={() => setShowUpiFallback(false)}
                  aria-label="Close UPI helper"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Pay <span className="font-mono-num font-bold text-[#F5B942]">₹{formatINR(session.order.amount)}</span> to{' '}
                <span className="font-bold text-white">{session.receiverName}</span> using the UPI ID below.
              </p>

              <div className="mt-4 rounded-2xl border border-[#F5B942]/35 bg-[#0B0D14] p-3.5 text-center">
                <p className="text-[11px] text-slate-400">Receiver UPI ID</p>
                <p className="font-mono-num mt-1 text-base font-bold text-[#FFD372]">
                  {session.upiId}
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
                >
                  {copiedUpi ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>Copy UPI ID ({session.upiId})</span>
                </button>
                <a
                  href={upiDeepLink}
                  className="glass-3d-raised flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-semibold text-[#38BDF8]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Retry UPI Deep Link</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Screenshot Upload & 12-Digit UTR Verification Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Verify Payment Screenshot and UTR"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUploadModal(false)}
              className="absolute inset-0 bg-black/72 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleVerifySubmit}
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[28px] border border-white/12 bg-[#111522]/98 p-5 pb-7 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-white">
                  Verify Payment &amp; UTR
                </h2>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  aria-label="Close upload modal"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Receiver Match Banner */}
              <div className="mb-3.5 flex items-center justify-between rounded-2xl border border-[#F5B942]/30 bg-[#F5B942]/10 px-3.5 py-2.5 text-xs">
                <span className="text-slate-300">Receiver Match</span>
                <span className="font-bold text-[#FFD372]">{session.receiverName}</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[150px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#38BDF8]/45 bg-[#0B0D14]/85 p-3 text-center transition-colors hover:border-[#F5B942]/60"
              >
                {previewUrl ? (
                  <div className="w-full space-y-2">
                    <img
                      src={previewUrl}
                      alt="Payment screenshot preview"
                      className="mx-auto max-h-40 rounded-xl object-contain"
                    />
                    <p className="font-mono-num truncate text-[11px] text-[#38BDF8]">{fileName}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#38BDF8]/15 text-[#38BDF8]">
                      <ImagePlus className="h-6 w-6" />
                    </span>
                    <p className="text-sm font-semibold text-white">
                      Tap to attach screenshot *
                    </p>
                    <p className="text-xs text-slate-400">PNG, JPG, or WEBP receipt image</p>
                  </div>
                )}
              </button>

              <div className="mt-3.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="utr-input" className="text-xs font-semibold text-slate-300">
                    12-Digit UTR / Transaction ID *
                  </label>
                  <span className="font-mono-num text-[11px] text-slate-400">
                    {utrInput.replace(/\D/g, '').length}/12
                  </span>
                </div>
                <input
                  id="utr-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="Enter exact 12-digit UTR"
                  value={utrInput}
                  onChange={(e) => {
                    setFormError('');
                    setUtrInput(e.target.value.replace(/\D/g, '').slice(0, 12));
                  }}
                  className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
                />
              </div>

              <div className="mt-3.5">
                <label htmlFor="paid-amount-input" className="text-xs font-semibold text-slate-300">
                  Paid Amount (₹) — Must Match ₹{formatINR(session.order.amount)}
                </label>
                <input
                  id="paid-amount-input"
                  type="number"
                  step="0.01"
                  value={amountInput}
                  onChange={(e) => {
                    setFormError('');
                    setAmountInput(e.target.value);
                  }}
                  className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white outline-none focus:border-[#F5B942]"
                />
              </div>

              {formError && (
                <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#EF4444]/45 bg-[#EF4444]/12 px-3 py-2.5 text-xs font-medium text-[#FCA5A5]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-gold-3d mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Verify &amp; Complete Payment</span>
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

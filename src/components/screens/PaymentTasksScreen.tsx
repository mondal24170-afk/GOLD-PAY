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
  ImagePlus,
  Lock,
  Upload,
  X,
} from 'lucide-react';
import {
  formatCountdown,
  formatINR,
  getOrderRewardDetails,
} from '../../data/mockData';
import { PaymentSession } from '../../types';
import { TiltCard3D } from '../TiltCard3D';

interface PaymentTasksScreenProps {
  session: PaymentSession;
  onBack: () => void;
  onCancelOrder: () => void;
  onLockOrder: () => void;
  onSubmitScreenshot: (utr: string, fileName: string) => void;
  onOpenSupport: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

const INITIAL_TIMER_SECONDS = 420; // strictly 07:00

export function PaymentTasksScreen({
  session,
  onBack,
  onCancelOrder,
  onLockOrder,
  onSubmitScreenshot,
  onOpenSupport,
  onToast,
}: PaymentTasksScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_TIMER_SECONDS);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showUpiFallback, setShowUpiFallback] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLowTime = secondsLeft <= 60;
  const isExpired = secondsLeft === 0;
  const { reward, rateLabel } = getOrderRewardDetails(session.order);

  const upiDeepLink = useMemo(() => {
    const amount = session.order.amount.toFixed(2);
    return `upi://pay?pa=${encodeURIComponent(session.upiId)}&pn=GoldPay3D&am=${amount}&cu=INR&tn=Order${session.orderId}`;
  }, [session.order.amount, session.orderId, session.upiId]);

  useEffect(() => {
    if (session.locked || session.progressStep === 'check') return;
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
    // Attempt native UPI deep link without leaving blank page in desktop browsers
    try {
      const anchor = document.createElement('a');
      anchor.href = upiDeepLink;
      anchor.rel = 'noopener noreferrer';
      anchor.click();
    } catch {
      // Safe fallback handled by modal below
    }
    setShowUpiFallback(true);
    onToast('Launching Payment Link', `UPI ID: ${session.upiId}`, 'blue');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setFileName(file.name);
  };

  const handleScreenshotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName) {
      onToast('Attach Screenshot', 'Please select a payment screenshot image first.', 'crimson');
      return;
    }
    onSubmitScreenshot(utrInput.trim(), fileName);
    setShowUploadModal(false);
  };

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
            Method: <span className="font-semibold text-[#38BDF8]">{session.selectedMethod?.name ?? 'UPI'}</span>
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

        {/* Silent Visual Red Alert Warning Badge (<= 01:00, strictly zero audio) */}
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
                  {isExpired ? 'Time expired · Cancel or Lock order' : 'Hurry! Less than 1 minute left'}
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
          Please use the selected payment method when making payment, otherwise you will not receive your reward!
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
            <p className="text-[11px] font-medium text-slate-400">
              {rateLabel} Reward
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-bold text-[#38BDF8]">
              +₹{formatINR(reward)}
            </p>
          </div>
        </div>
      </TiltCard3D>

      {/* 2-Step Stepper Bar: Payment Information -> System Check */}
      <div className="glass-3d-raised flex items-center justify-between gap-3 rounded-[22px] p-4">
        <div className="flex flex-1 items-center gap-2.5">
          <span
            className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
              session.progressStep === 'info'
                ? 'bg-gradient-to-b from-[#FFD778] to-[#F5B942] text-[#161005] shadow-[0_0_16px_rgba(245,185,66,0.65)]'
                : 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
            }`}
          >
            {session.progressStep === 'check' ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : '1'}
          </span>
          <span
            className={`text-xs font-bold sm:text-sm ${
              session.progressStep === 'info' ? 'text-[#FFD372]' : 'text-slate-300'
            }`}
          >
            Payment Information
          </span>
        </div>

        <div
          className={`h-[2px] w-8 shrink-0 rounded-full transition-colors sm:w-16 ${
            session.progressStep === 'check'
              ? 'bg-gradient-to-r from-[#38BDF8] to-[#F5B942]'
              : 'bg-white/15'
          }`}
        />

        <div className="flex flex-1 items-center justify-end gap-2.5">
          <span
            className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
              session.progressStep === 'check'
                ? 'bg-gradient-to-b from-[#7DD3FC] to-[#38BDF8] text-[#061420] shadow-[0_0_16px_rgba(56,189,248,0.65)]'
                : 'border border-white/15 bg-white/5 text-slate-500'
            }`}
          >
            2
          </span>
          <span
            className={`text-xs font-bold sm:text-sm ${
              session.progressStep === 'check' ? 'text-[#7DD3FC]' : 'text-slate-500'
            }`}
          >
            System Check
          </span>
        </div>
      </div>

      {/* Verification banner when screenshot submitted */}
      {session.progressStep === 'check' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 rounded-2xl border border-[#38BDF8]/40 bg-[#38BDF8]/12 p-4"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#38BDF8]" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white">Screenshot Submitted — Pending Verification</p>
            <p className="mt-0.5 text-xs text-slate-300">
              File: <span className="font-mono-num text-[#7DD3FC]">{session.screenshotName}</span>
              {session.submittedUtr ? ` · UTR: ${session.submittedUtr}` : ''}
            </p>
          </div>
        </motion.div>
      )}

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
          onClick={() => setShowUploadModal(true)}
          className="glass-3d-raised flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[#38BDF8]/55 bg-[#38BDF8]/10 px-5 text-sm font-bold text-[#7DD3FC] shadow-[0_0_20px_-8px_rgba(56,189,248,0.5)] transition-all hover:border-[#38BDF8] hover:bg-[#38BDF8]/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
        >
          <Upload className="h-4 w-4" />
          <span>2. Screenshot send to payment</span>
        </motion.button>
      </div>

      {/* Bottom Text Actions: Cancel order & Lock order */}
      <div className="flex items-center justify-center gap-8 pt-1">
        <button
          type="button"
          onClick={onCancelOrder}
          className="min-h-[40px] px-3 text-xs font-semibold text-slate-400 underline-offset-4 transition-colors hover:text-[#EF4444] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] rounded-lg"
        >
          Cancel order
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
        <button
          type="button"
          onClick={onLockOrder}
          className="min-h-[40px] px-3 text-xs font-semibold text-[#F5B942] underline-offset-4 transition-colors hover:text-[#FFD372] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] rounded-lg"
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
        <p className="font-display mb-2 text-xs font-bold tracking-wider text-[#F5B942]">
          Tips
        </p>
        <p className="text-slate-200/95">
          ① Is the payment information incorrect? Please click{' '}
          <span className="font-semibold text-[#FCA5A5]">[Cancel Order]</span>.
        </p>
        <p className="mt-1.5 text-slate-200/95">
          ② Payment completed, click to{' '}
          <span className="font-semibold text-[#7DD3FC]">[Screenshot send to payment]</span> — if
          no response, click <span className="font-semibold text-[#FFD372]">[Lock order]</span> and
          provide UTR to customer service.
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
                On mobile, your UPI app opens automatically. If you are testing on desktop, copy the UPI ID below and pay{' '}
                <span className="font-mono-num font-bold text-[#F5B942]">
                  ₹{session.order.amount.toFixed(1)}
                </span>{' '}
                manually.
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

      {/* Screenshot Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Upload Payment Screenshot"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUploadModal(false)}
              className="absolute inset-0 bg-black/72 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleScreenshotSubmit}
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              className="relative z-10 max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[28px] border border-white/12 bg-[#111522]/98 p-5 pb-7 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-white">
                  Upload Payment Screenshot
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
                className="flex min-h-[168px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#38BDF8]/45 bg-[#0B0D14]/85 p-3 text-center transition-colors hover:border-[#F5B942]/60"
              >
                {previewUrl ? (
                  <div className="w-full space-y-2">
                    <img
                      src={previewUrl}
                      alt="Payment screenshot preview"
                      className="mx-auto max-h-48 rounded-xl object-contain"
                    />
                    <p className="font-mono-num truncate text-[11px] text-[#38BDF8]">{fileName}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#38BDF8]/15 text-[#38BDF8]">
                      <ImagePlus className="h-6 w-6" />
                    </span>
                    <p className="text-sm font-semibold text-white">Tap to attach screenshot</p>
                    <p className="text-xs text-slate-400">PNG, JPG, or WEBP receipt image</p>
                  </div>
                )}
              </button>

              <div className="mt-4">
                <label htmlFor="utr-input" className="text-xs font-semibold text-slate-300">
                  UTR / Reference Number (Optional)
                </label>
                <input
                  id="utr-input"
                  type="text"
                  placeholder="Enter 12-digit UTR number"
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value)}
                  className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
                />
              </div>

              <button
                type="submit"
                className="btn-gold-3d mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
              >
                <Upload className="h-4 w-4" />
                <span>Submit for System Check</span>
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

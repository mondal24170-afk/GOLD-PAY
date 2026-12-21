import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  CreditCard,
  QrCode,
  ScanLine,
  Upload,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS, UPI_ID_REGEX } from '../data/mockData';
import { PaymentMethod } from '../types';

interface AddWalletModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: {
    methodId: string;
    methodName: string;
    upiId: string;
    qrLabel: string;
    qrPreviewUrl?: string;
  }) => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

export function AddWalletModal({ open, onClose, onSave, onToast }: AddWalletModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [upiId, setUpiId] = useState('');
  const [qrLabel, setQrLabel] = useState('');
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | undefined>(undefined);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraNotice, setCameraNotice] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setStep(1);
      setSelectedMethod(null);
      setUpiId('');
      setQrLabel('');
      setQrPreviewUrl(undefined);
      setCameraNotice('');
      setError('');
      return;
    }

    // Safe body scroll lock that always cleans up cleanly
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      stopCamera();
    };
  }, [open]);

  const trimmedUpi = upiId.trim();
  const isUpiValid = UPI_ID_REGEX.test(trimmedUpi);
  const isReadyToSave = Boolean(selectedMethod && qrLabel && isUpiValid);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      setQrPreviewUrl(typeof reader.result === 'string' ? reader.result : undefined);
      setQrLabel(file.name);
      setError('');
      onToast('QR Image Attached', file.name, 'blue');
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCamera = async () => {
    setCameraNotice('');
    setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera unavailable');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraNotice(
        'Camera preview unavailable in this browser/frame. Use simulated scan or upload a QR image.'
      );
      setCameraActive(false);
    }
  };

  const handleSimulatedScan = () => {
    stopCamera();
    const methodSlug = (selectedMethod?.id || 'upi').toLowerCase();
    const suffix =
      methodSlug === 'gpay'
        ? 'okaxis'
        : methodSlug === 'phonepe'
          ? 'ybl'
          : methodSlug === 'paytm'
            ? 'paytm'
            : 'upi';
    const detectedUpi =
      isUpiValid ? trimmedUpi : `user${Math.floor(100 + Math.random() * 899)}@${suffix}`;
    setQrLabel(`${selectedMethod?.name || 'UPI'} Camera QR Scanned`);
    setUpiId(detectedUpi);
    setCameraNotice('');
    setError('');
    onToast('QR Scan Verified', `Detected ${detectedUpi}`, 'gold');
  };

  const handleSave = () => {
    if (!selectedMethod) {
      setStep(1);
      return;
    }
    if (!qrLabel) {
      setError('Please upload a UPI QR image or complete a QR camera scan.');
      return;
    }
    if (!isUpiValid) {
      setError('Enter a valid UPI ID in handle@bank format (e.g., name@okaxis).');
      return;
    }

    stopCamera();
    onSave({
      methodId: selectedMethod.id,
      methodName: selectedMethod.name,
      upiId: trimmedUpi,
      qrLabel,
      qrPreviewUrl,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center px-2 pt-10 pb-[92px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Wallet"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/78 backdrop-blur-sm"
          />

          {/* Modal Shell: flex-col with pinned bottom action bar strictly above bottom nav */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[calc(100dvh-124px)] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border border-white/14 bg-[#111522]/99 shadow-[0_24px_64px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:max-h-[85vh]"
          >
            {/* Fixed Modal Header */}
            <div className="shrink-0 border-b border-white/8 px-5 pt-4 pb-3.5 sm:px-6">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/18 sm:hidden" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {step === 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setError('');
                        setStep(1);
                      }}
                      aria-label="Back to method selection"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  )}
                  <div>
                    <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                      + Add Wallet
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Step {step} of 2 ·{' '}
                      {step === 1 ? 'Choose Method' : `${selectedMethod?.name} QR & UPI`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Add Wallet"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {step === 1 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedMethod?.id === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setSelectedMethod(method);
                          setStep(2);
                        }}
                        className={`glass-3d-card flex min-h-[68px] items-center gap-3 rounded-2xl p-3 text-left transition-all hover:border-[#F5B942]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                          isSelected ? 'border-[#38BDF8] bg-[#38BDF8]/12' : 'border-white/10'
                        }`}
                      >
                        <span
                          className={`icon-socket-3d font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-extrabold ${method.accent}`}
                        >
                          {method.id === 'card' ? (
                            <CreditCard className="h-4 w-4" />
                          ) : (
                            method.shortCode
                          )}
                        </span>
                        <span className="min-w-0 truncate text-xs font-bold text-white sm:text-sm">
                          {method.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 2 && selectedMethod && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#F5B942]/28 bg-[#F5B942]/10 p-3">
                    <span
                      className={`icon-socket-3d font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-extrabold ${selectedMethod.accent}`}
                    >
                      {selectedMethod.id === 'card' ? (
                        <CreditCard className="h-4 w-4" />
                      ) : (
                        selectedMethod.shortCode
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{selectedMethod.name}</p>
                      <p className="text-[11px] text-slate-300">
                        Active for 10 days after saving · Auto-expires cleanly
                      </p>
                    </div>
                  </div>

                  {/* Required Input 1: UPI QR Scanner */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-200">
                      1. UPI QR Scanner <span className="text-[#EF4444]">*</span>
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="glass-3d-raised flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-semibold text-[#7DD3FC] hover:border-[#38BDF8]/50"
                      >
                        <Upload className="h-4 w-4" />
                        <span>Upload QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={cameraActive ? stopCamera : handleOpenCamera}
                        className="glass-3d-raised flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-semibold text-[#FFD372] hover:border-[#F5B942]/50"
                      >
                        <Camera className="h-4 w-4" />
                        <span>{cameraActive ? 'Stop Camera' : 'Camera Scan'}</span>
                      </button>
                    </div>

                    {cameraActive && (
                      <div className="relative overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-black">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="h-40 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={handleSimulatedScan}
                          className="btn-gold-3d absolute right-3 bottom-3 left-3 flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold"
                        >
                          <ScanLine className="h-4 w-4" />
                          <span>Capture &amp; Detect QR</span>
                        </button>
                      </div>
                    )}

                    {cameraNotice && (
                      <div className="space-y-2 rounded-2xl border border-[#F5B942]/30 bg-[#F5B942]/8 p-3">
                        <p className="text-[11px] leading-relaxed text-[#FDE68A]">{cameraNotice}</p>
                        <button
                          type="button"
                          onClick={handleSimulatedScan}
                          className="btn-blue-3d flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          <span>Run Simulated QR Scan</span>
                        </button>
                      </div>
                    )}

                    {qrLabel && (
                      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                        {qrPreviewUrl ? (
                          <img
                            src={qrPreviewUrl}
                            alt="Uploaded UPI QR"
                            className="h-12 w-12 shrink-0 rounded-xl border border-white/15 object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                            <CheckCircle2 className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-emerald-300">QR Verified</p>
                          <p className="truncate text-[11px] text-slate-300">{qrLabel}</p>
                        </div>
                        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      </div>
                    )}
                  </div>

                  {/* Required Input 2: Validated UPI ID */}
                  <div>
                    <label
                      htmlFor="add-wallet-upi"
                      className="flex items-center justify-between text-xs font-semibold text-slate-200"
                    >
                      <span>
                        2. UPI ID (handle@bank) <span className="text-[#EF4444]">*</span>
                      </span>
                      {trimmedUpi.length > 0 && (
                        <span
                          className={`text-[11px] font-semibold ${
                            isUpiValid ? 'text-emerald-400' : 'text-[#FCA5A5]'
                          }`}
                        >
                          {isUpiValid ? 'Valid format' : 'Use handle@bank'}
                        </span>
                      )}
                    </label>
                    <input
                      id="add-wallet-upi"
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setError('');
                      }}
                      placeholder="e.g., name@okaxis or 9876543210@paytm"
                      className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
                    />
                  </div>

                  {error && (
                    <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 py-2 text-xs font-medium text-[#FCA5A5]">
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Pinned / Sticky Bottom Action Bar (Step 2) — always visible above bottom nav */}
            {step === 2 && (
              <div className="shrink-0 border-t border-white/10 bg-[#0D111C] px-5 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!isReadyToSave}
                  className={`flex min-h-[50px] w-full items-center justify-center rounded-2xl text-sm font-extrabold tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                    isReadyToSave
                      ? 'bg-gradient-to-r from-[#F5B942] via-[#FFD372] to-[#38BDF8] text-[#0B0D14] shadow-[0_10px_28px_-6px_rgba(245,185,66,0.55),0_4px_18px_-4px_rgba(56,189,248,0.4)] hover:brightness-105 active:scale-[0.985]'
                      : 'cursor-not-allowed border border-white/10 bg-white/8 text-slate-500'
                  }`}
                >
                  Save &amp; Continue
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Delete, Lock, LogOut } from 'lucide-react';
import { ASSETS } from '../../data/mockData';
import { maskMobileNumber, RegisteredAccount, verifyAccountPin } from '../../utils/authStorage';
import { TiltCard3D } from '../TiltCard3D';

interface PinLockScreenProps {
  account: RegisteredAccount;
  onUnlock: () => void;
  onSwitchAccount: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'BACK'] as const;

export function PinLockScreen({
  account,
  onUnlock,
  onSwitchAccount,
}: PinLockScreenProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [shakeTick, setShakeTick] = useState(0);
  const [verifying, setVerifying] = useState(false);

  const attemptVerify = useCallback(
    async (candidate: string) => {
      setVerifying(true);
      try {
        const ok = await verifyAccountPin(account, candidate);
        if (ok) {
          setError('');
          onUnlock();
          return;
        }
        setError('Incorrect PIN');
        setShakeTick((t) => t + 1);
        window.setTimeout(() => setDigits(''), 260);
      } finally {
        setVerifying(false);
      }
    },
    [account, onUnlock]
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (verifying || digits.length >= 4) return;
      setError('');
      const next = `${digits}${d}`;
      setDigits(next);
      if (next.length === 4) {
        void attemptVerify(next);
      }
    },
    [attemptVerify, digits, verifying]
  );

  const handleKeyPress = useCallback(
    (key: (typeof KEYS)[number]) => {
      if (verifying) return;
      if (key === 'C') {
        setDigits('');
        setError('');
        return;
      }
      if (key === 'BACK') {
        setDigits((prev) => prev.slice(0, -1));
        setError('');
        return;
      }
      handleDigit(key);
    },
    [handleDigit, verifying]
  );

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACK');
      } else if (e.key === 'Escape') {
        handleKeyPress('C');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleKeyPress]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0B0D14] px-4 py-8 text-slate-100">
      {/* Ambient lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-72 w-[480px] -translate-x-1/2 rounded-full bg-[#F5B942]/12 blur-[110px]" />
        <div className="absolute right-[-60px] bottom-[22%] h-60 w-60 rounded-full bg-[#38BDF8]/10 blur-[100px]" />
        <div className="absolute bottom-[10%] left-[-60px] h-60 w-60 rounded-full bg-[#EF4444]/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        <TiltCard3D
          glareColor={error ? 'crimson' : 'gold'}
          intensity={4}
          className={`glass-3d-card rounded-[32px] border p-6 transition-colors ${
            error ? 'border-[#EF4444]/65' : 'border-[#F5B942]/28'
          }`}
        >
          {/* User Identity */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#F5B942]/65 bg-[#0B0D14] shadow-[0_0_24px_rgba(245,185,66,0.4)]">
              <img
                src={ASSETS.profileAvatar}
                alt={account.name}
                referrerPolicy="no-referrer"
                className="h-full w-full scale-110 object-cover"
              />
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#F5B942]">
              <Lock className="h-3 w-3" />
              <span>Security PIN Required</span>
            </div>

            <h1 className="font-display mt-3 text-xl font-extrabold text-white">
              {account.name}
            </h1>
            <p className="font-mono-num mt-0.5 text-xs text-slate-400">
              {maskMobileNumber(account.mobile)}
            </p>
          </div>

          {/* 4 Glowing PIN Dots with Shake on Wrong PIN */}
          <motion.div
            key={shakeTick}
            animate={
              error
                ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.4 }}
            className="mt-6 flex items-center justify-center gap-4"
            aria-label={`Entered ${digits.length} of 4 PIN digits`}
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < digits.length;
              return (
                <motion.span
                  key={idx}
                  animate={{ scale: filled ? 1.12 : 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  className={`h-4 w-4 rounded-full border-2 transition-all ${
                    error
                      ? 'border-[#EF4444] bg-[#EF4444] shadow-[0_0_16px_rgba(239,68,68,0.85)]'
                      : filled
                        ? 'border-[#FFD372] bg-[#F5B942] shadow-[0_0_18px_rgba(245,185,66,0.85)]'
                        : 'border-white/25 bg-[#0B0D14]'
                  }`}
                />
              );
            })}
          </motion.div>

          {/* Error Text */}
          <div className="mt-4 flex min-h-[22px] items-center justify-center">
            {error ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCA5A5]">
                <AlertCircle className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>{error}</span>
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Enter your 4-digit PIN to unlock GOLD PAY
              </p>
            )}
          </div>

          {/* 3D Numeric Keypad */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            {KEYS.map((key) => {
              const isAction = key === 'C' || key === 'BACK';
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  disabled={verifying}
                  onClick={() => handleKeyPress(key)}
                  aria-label={key === 'BACK' ? 'Backspace' : key === 'C' ? 'Clear PIN' : `Digit ${key}`}
                  className={`font-mono-num flex min-h-[60px] items-center justify-center rounded-2xl border text-xl font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:opacity-50 ${
                    isAction
                      ? 'border-white/10 bg-[#0B0D14]/75 text-sm text-slate-300 hover:border-[#EF4444]/45 hover:text-[#FCA5A5]'
                      : 'glass-3d-raised border-white/12 text-white hover:border-[#F5B942]/55 hover:text-[#FFD372]'
                  }`}
                >
                  {key === 'BACK' ? (
                    <Delete className="h-5 w-5" />
                  ) : key === 'C' ? (
                    'Clear'
                  ) : (
                    key
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Switch Account / Logout */}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-400 transition-colors hover:text-[#FCA5A5]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out / Switch Account</span>
            </button>
          </div>
        </TiltCard3D>
      </div>
    </div>
  );
}

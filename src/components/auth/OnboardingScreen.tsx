import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, WalletCards } from 'lucide-react';
import { ASSETS } from '../../data/mockData';
import { TiltCard3D } from '../TiltCard3D';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    id: 'safe-orders',
    tag: 'STEP 01 · SAFE FLOW',
    title: 'Place Orders Safely',
    subtitle:
      'Choose a verified Buy or Sell order, review the exact amount and receiver UPI details, and track every step with a live 07:00 countdown timer and screenshot audit.',
    accent: 'gold' as const,
    Icon: WalletCards,
    highlights: ['2-step wallet checkout', 'Live countdown guard', 'Full ledger audit trail'],
  },
  {
    id: 'rewards-payouts',
    tag: 'STEP 02 · HIGH REWARDS',
    title: '6%–7% Rewards & Fast Payout',
    subtitle:
      'Earn flat ₹70 on ₹1,000 orders and 6% on all other amounts. Brand-new accounts unlock a one-time ₹201 first-order bonus plus a free ₹10 welcome reward.',
    accent: 'blue' as const,
    Icon: Sparkles,
    highlights: ['₹201 first-order welcome', '₹10 one-time free task', '10-day smart UPI wallet'],
  },
  {
    id: 'pin-security',
    tag: 'STEP 03 · SECURITY',
    title: '4-Digit PIN & Local Protection',
    subtitle:
      'Your account credentials and 4-digit Security PIN are hashed locally on your device. Every app reopen stays locked until your exact PIN is entered.',
    accent: 'crimson' as const,
    Icon: ShieldCheck,
    highlights: ['Salted local hashing', '4-digit keypad lock', 'Zero fake accounts'],
  },
];

const ACCENT_RING = {
  gold: 'border-[#F5B942]/45 bg-[#F5B942]/16 text-[#FFD372] shadow-[0_0_28px_rgba(245,185,66,0.35)]',
  blue: 'border-[#38BDF8]/45 bg-[#38BDF8]/16 text-[#7DD3FC] shadow-[0_0_28px_rgba(56,189,248,0.35)]',
  crimson:
    'border-[#EF4444]/45 bg-[#EF4444]/16 text-[#FCA5A5] shadow-[0_0_28px_rgba(239,68,68,0.35)]',
} as const;

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const slide = SLIDES[index];
  const Icon = slide.Icon;
  const isLast = index === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setDirection(1);
    setIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
  };

  const handleSelect = (target: number) => {
    setDirection(target >= index ? 1 : -1);
    setIndex(target);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-[#0B0D14] px-5 pt-8 pb-8 text-slate-100">
      {/* Ambient Lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-20 left-1/2 h-72 w-[500px] -translate-x-1/2 rounded-full bg-[#F5B942]/12 blur-[110px]" />
        <div className="absolute right-[-80px] bottom-1/3 h-64 w-64 rounded-full bg-[#38BDF8]/12 blur-[100px]" />
        <div className="absolute bottom-[-60px] left-[-60px] h-60 w-60 rounded-full bg-[#EF4444]/10 blur-[100px]" />
      </div>

      {/* Top Brand Bar */}
      <div className="relative z-10 flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 overflow-hidden rounded-full border border-[#F5B942]/55 bg-[#0B0D14] shadow-[0_0_16px_rgba(245,185,66,0.35)]">
            <img
              src={ASSETS.goldCoin}
              alt="GOLD PAY emblem"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-115 object-cover"
            />
          </span>
          <span className="font-display metallic-gold-text text-xl font-extrabold tracking-tight">
            GOLD PAY
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="glass-3d-raised min-h-[36px] rounded-full px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#F5B942]/45 hover:text-white"
        >
          Skip
        </button>
      </div>

      {/* Main Slide Card */}
      <div className="relative z-10 my-6 w-full max-w-md flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: direction * 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -40, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <TiltCard3D
              glareColor={slide.accent}
              intensity={6}
              className="glass-3d-card relative overflow-hidden rounded-[30px] border border-white/12 p-6 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 right-0 h-36 w-36 rounded-full bg-[#F5B942]/12 blur-[50px]"
              />

              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="font-mono-num rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-slate-300">
                  {slide.tag}
                </span>

                <motion.div
                  initial={{ y: 8 }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className={`mt-6 flex h-24 w-24 items-center justify-center rounded-[28px] border-2 ${ACCENT_RING[slide.accent]}`}
                >
                  <Icon className="h-11 w-11" />
                </motion.div>

                <h1 className="font-display metallic-silver-text mt-6 text-2xl font-extrabold tracking-tight sm:text-[28px]">
                  {slide.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{slide.subtitle}</p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2">
                  {slide.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-white/8 bg-[#0B0D14]/70 px-4 py-2.5 text-xs font-semibold text-slate-200"
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          slide.accent === 'gold'
                            ? 'bg-[#F5B942]'
                            : slide.accent === 'blue'
                              ? 'bg-[#38BDF8]'
                              : 'bg-[#EF4444]'
                        }`}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TiltCard3D>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding progress">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === index}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => handleSelect(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === index
                  ? 'w-8 bg-gradient-to-r from-[#F5B942] via-[#FFD372] to-[#38BDF8] shadow-[0_0_12px_rgba(245,185,66,0.65)]'
                  : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="btn-gold-3d flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-base font-extrabold tracking-wide"
        >
          <span>{isLast ? 'Get Started' : 'Next'}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

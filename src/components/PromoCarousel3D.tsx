import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { PROMO_SLIDES } from '../data/mockData';

const ACCENT_STYLES = {
  gold: {
    border: 'from-[#F5B942] via-[#FFD372]/50 to-[#38BDF8]/40',
    glow: 'shadow-[0_0_28px_-10px_rgba(245,185,66,0.55)]',
    badge: 'border-[#F5B942]/45 bg-[#F5B942]/16 text-[#FFD372]',
    Icon: Sparkles,
  },
  blue: {
    border: 'from-[#38BDF8] via-[#7DD3FC]/50 to-[#F5B942]/40',
    glow: 'shadow-[0_0_28px_-10px_rgba(56,189,248,0.52)]',
    badge: 'border-[#38BDF8]/45 bg-[#38BDF8]/16 text-[#7DD3FC]',
    Icon: Zap,
  },
  crimson: {
    border: 'from-[#EF4444] via-[#F5B942]/50 to-[#38BDF8]/40',
    glow: 'shadow-[0_0_28px_-10px_rgba(239,68,68,0.48)]',
    badge: 'border-[#EF4444]/45 bg-[#EF4444]/16 text-[#FCA5A5]',
    Icon: ShieldCheck,
  },
} as const;

interface PromoCarousel3DProps {
  showFirstTimeOffer?: boolean;
  onOpenFirstTimeOffer?: () => void;
}

export function PromoCarousel3D({
  showFirstTimeOffer = false,
  onOpenFirstTimeOffer,
}: PromoCarousel3DProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const slides = showFirstTimeOffer
    ? PROMO_SLIDES
    : PROMO_SLIDES.filter((s) => s.id !== 'first-time-201');
  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;
  const slide = slides[safeIndex];
  const style = ACCENT_STYLES[slide.accent];
  const Icon = style.Icon;
  const isFirstTimeSlide = slide.id === 'first-time-201' && Boolean(onOpenFirstTimeOffer);

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused, count]);

  const goPrev = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % count);
  };

  const goTo = (target: number) => {
    setDirection(target >= index ? 1 : -1);
    setIndex(target);
  };

  return (
    <section
      aria-label="Featured Promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className="relative mb-5"
    >
      {/* Persistent Highlight Name Strip */}
      <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl border border-[#F5B942]/45 bg-gradient-to-r from-[#F5B942]/16 via-[#161B29] to-[#38BDF8]/12 px-4 py-2 shadow-[0_0_24px_-8px_rgba(245,185,66,0.5)]">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-[#F5B942]" />
          <span className="rounded-md border border-[#F5B942]/45 bg-[#F5B942]/20 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-[#FFD372]">
            HIGHLIGHT
          </span>
          <span className="font-display metallic-gold-text truncate text-sm font-extrabold tracking-wide sm:text-base">
            Kalicharan Datt
          </span>
        </div>
        <span className="font-mono-num shrink-0 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/14 px-2.5 py-0.5 text-[10px] font-bold text-[#7DD3FC]">
          12% Commission
        </span>
      </div>

      {/* Glowing 3D gradient border wrapper */}
      <div
        className={`relative rounded-[24px] bg-gradient-to-r p-[1.5px] transition-shadow duration-500 ${style.border} ${style.glow}`}
      >
        <div className="relative flex min-h-[78px] items-center justify-between gap-2 overflow-hidden rounded-[22.5px] bg-gradient-to-r from-[#0E121D] via-[#131828] to-[#0E121D] px-2.5 py-2.5 sm:px-4">
          {/* Ambient internal shine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-1/4 h-20 w-44 rounded-full bg-[#F5B942]/12 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-1/4 h-20 w-44 rounded-full bg-[#38BDF8]/12 blur-2xl"
          />

          {/* Prev Button */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous promo"
            className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#F5B942]/40 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Animated Slide Content */}
          <div
            className={`relative z-10 min-w-0 flex-1 overflow-hidden px-1 ${
              isFirstTimeSlide ? 'cursor-pointer' : ''
            }`}
            onClick={isFirstTimeSlide ? onOpenFirstTimeOffer : undefined}
            role={isFirstTimeSlide ? 'button' : undefined}
            tabIndex={isFirstTimeSlide ? 0 : undefined}
            onKeyDown={
              isFirstTimeSlide
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenFirstTimeOffer?.();
                    }
                  }
                : undefined
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, x: direction * 26 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -26 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-start justify-center sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`icon-socket-3d hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border sm:flex ${style.badge}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold tracking-wider ${style.badge}`}
                      >
                        {slide.tag}
                      </span>
                      <span className="font-mono-num text-[10px] text-slate-500">
                        {String(safeIndex + 1).padStart(2, '0')}/{count}
                      </span>
                    </div>
                    <p className="font-display mt-0.5 truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
                      {slide.title}
                    </p>
                  </div>
                </div>

                <p className="mt-0.5 truncate text-[11px] text-slate-300/90 sm:mt-0 sm:max-w-[260px] sm:text-right sm:text-xs">
                  {slide.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Next Button */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next promo"
            className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#38BDF8]/40 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Dot Indicators */}
      <div className="mt-2 flex items-center justify-center gap-1.5" role="tablist" aria-label="Promo slide indicators">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={idx === safeIndex}
            aria-label={`Slide ${idx + 1}: ${s.title}`}
            onClick={() => goTo(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === safeIndex
                ? 'w-5 bg-gradient-to-r from-[#F5B942] to-[#38BDF8] shadow-[0_0_8px_rgba(245,185,66,0.65)]'
                : 'w-1.5 bg-white/20 hover:bg-white/40'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

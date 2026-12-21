import { motion } from 'framer-motion';
import { ClipboardCheck, Headphones, Home, UserRound, Users } from 'lucide-react';
import { ASSETS } from '../data/mockData';
import { ScreenId } from '../types';

interface BottomNavProps {
  activeScreen: ScreenId;
  pendingTaskCount: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenSupport: () => void;
}

export function BottomNav({
  activeScreen,
  pendingTaskCount,
  onNavigate,
  onOpenSupport,
}: BottomNavProps) {
  const navBtnClass = (screen: ScreenId) =>
    `relative flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-xl ${
      activeScreen === screen ? 'text-[#F5B942]' : 'text-slate-400 hover:text-slate-200'
    }`;

  return (
    <>
      {/* Single floating circular Support/Headset button above bottom-right of nav bar */}
      <motion.button
        type="button"
        onClick={onOpenSupport}
        aria-label="Online Support"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, y: [0, -3, 0] }}
        transition={{
          scale: { duration: 0.25 },
          opacity: { duration: 0.25 },
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="fixed right-4 bottom-24 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#38BDF8]/40 bg-gradient-to-b from-[#1E263B]/95 to-[#101420]/95 text-[#38BDF8] shadow-[0_10px_28px_-6px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] lg:right-8 lg:bottom-26"
      >
        <Headphones className="h-5 w-5" />
      </motion.button>

      {/* Fixed Bottom Navigation - EXACT 5 Slots */}
      <nav
        aria-label="Primary Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 px-3 pb-safe pt-1 lg:flex lg:justify-center lg:pb-4"
      >
        <div className="relative mx-auto grid h-[68px] w-full max-w-lg grid-cols-5 items-center rounded-[26px] border border-white/10 bg-[#0F131E]/92 px-2 shadow-[0_-8px_32px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={navBtnClass('home')}
            aria-current={activeScreen === 'home' ? 'page' : undefined}
          >
            <Home className="h-[21px] w-[21px]" strokeWidth={activeScreen === 'home' ? 2.4 : 1.9} />
            <span className="text-[11px] font-medium leading-none tracking-tight">Home</span>
            {activeScreen === 'home' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute -bottom-0.5 h-0.5 w-5 rounded-full bg-[#F5B942] shadow-[0_0_10px_#F5B942]"
              />
            )}
          </button>

          {/* 2. Task (with glowing numeric badge) */}
          <button
            type="button"
            onClick={() => onNavigate('task')}
            className={navBtnClass('task')}
            aria-current={activeScreen === 'task' ? 'page' : undefined}
          >
            <span className="relative inline-flex">
              <ClipboardCheck
                className="h-[21px] w-[21px]"
                strokeWidth={activeScreen === 'task' ? 2.4 : 1.9}
              />
              {pendingTaskCount > 0 && (
                <motion.span
                  key={pendingTaskCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className="font-mono-num absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-b from-[#F87171] to-[#EF4444] px-1 text-[10px] font-bold leading-none text-white shadow-[0_0_12px_rgba(239,68,68,0.8),inset_0_1px_0_rgba(255,255,255,0.4)]"
                >
                  {pendingTaskCount}
                </motion.span>
              )}
            </span>
            <span className="text-[11px] font-medium leading-none tracking-tight">Task</span>
            {activeScreen === 'task' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute -bottom-0.5 h-0.5 w-5 rounded-full bg-[#F5B942] shadow-[0_0_10px_#F5B942]"
              />
            )}
          </button>

          {/* 3. Center Floating 3D Gold Rupee Coin Button (Earn) */}
          <div className="relative flex flex-col items-center justify-center">
            <motion.button
              type="button"
              onClick={() => onNavigate('earn')}
              aria-label="Open Earn"
              aria-current={activeScreen === 'earn' ? 'page' : undefined}
              animate={{ y: activeScreen === 'earn' ? -4 : [0, -4, 0] }}
              transition={
                activeScreen === 'earn'
                  ? { type: 'spring', stiffness: 320, damping: 20 }
                  : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
              }
              whileHover={{ scale: 1.08, rotateY: 16 }}
              whileTap={{ scale: 0.93 }}
              className={`group -mt-8 flex h-[60px] w-[60px] items-center justify-center rounded-full p-[3px] transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                activeScreen === 'earn'
                  ? 'bg-gradient-to-b from-[#FFF1C2] via-[#F5B942] to-[#B4690E] shadow-[0_12px_28px_-4px_rgba(245,185,66,0.72),0_0_0_4px_rgba(56,189,248,0.28)]'
                  : 'bg-gradient-to-b from-[#FDE29B] via-[#F5B942] to-[#9A5B0B] shadow-[0_10px_24px_-6px_rgba(245,185,66,0.58),0_0_0_4px_#0B0D14]'
              }`}
            >
              <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0B0D14]">
                <img
                  src={ASSETS.goldCoin}
                  alt="Earn gold rupee coin"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.18] object-cover transition-transform duration-300 group-hover:scale-[1.24]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/15 to-transparent"
                />
              </span>
            </motion.button>
            <span
              className={`mt-1 text-[11px] font-semibold leading-none tracking-tight ${
                activeScreen === 'earn' ? 'text-[#F5B942]' : 'text-slate-300'
              }`}
            >
              Earn
            </span>
          </div>

          {/* 4. Invite */}
          <button
            type="button"
            onClick={() => onNavigate('invite')}
            className={navBtnClass('invite')}
            aria-current={activeScreen === 'invite' ? 'page' : undefined}
          >
            <Users className="h-[21px] w-[21px]" strokeWidth={activeScreen === 'invite' ? 2.4 : 1.9} />
            <span className="text-[11px] font-medium leading-none tracking-tight">Invite</span>
            {activeScreen === 'invite' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute -bottom-0.5 h-0.5 w-5 rounded-full bg-[#F5B942] shadow-[0_0_10px_#F5B942]"
              />
            )}
          </button>

          {/* 5. Me */}
          <button
            type="button"
            onClick={() => onNavigate('me')}
            className={navBtnClass('me')}
            aria-current={activeScreen === 'me' ? 'page' : undefined}
          >
            <UserRound className="h-[21px] w-[21px]" strokeWidth={activeScreen === 'me' ? 2.4 : 1.9} />
            <span className="text-[11px] font-medium leading-none tracking-tight">Me</span>
            {activeScreen === 'me' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute -bottom-0.5 h-0.5 w-5 rounded-full bg-[#F5B942] shadow-[0_0_10px_#F5B942]"
              />
            )}
          </button>
        </div>
      </nav>
    </>
  );
}

import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Play,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ASSETS, formatCompactINR, formatINR } from '../../data/mockData';
import { AppState, ModalId, ScreenId } from '../../types';
import { TiltCard3D } from '../TiltCard3D';

interface HomeScreenProps {
  state: AppState;
  onNavigate: (screen: ScreenId) => void;
  onOpenModal: (modal: ModalId) => void;
}

export function HomeScreen({
  state,
  onNavigate,
  onOpenModal,
}: HomeScreenProps) {
  const stats = [
    {
      label: 'Buy quantity',
      value: `${state.buyQuantity}`,
      icon: ShoppingBag,
      accent: 'from-[#38BDF8]/30 to-[#0284C7]/10 text-[#38BDF8] border-[#38BDF8]/25',
    },
    {
      label: 'Buy Amount',
      value: formatCompactINR(state.buyAmount),
      icon: Wallet,
      accent: 'from-[#F5B942]/30 to-[#B4690E]/10 text-[#F5B942] border-[#F5B942]/25',
    },
    {
      label: 'Sell today',
      value: formatINR(state.sellToday),
      icon: ArrowUpRight,
      accent: 'from-[#EF4444]/30 to-[#991B1B]/10 text-[#F87171] border-[#EF4444]/25',
    },
    {
      label: 'Total revenue',
      value: formatINR(state.totalRevenue),
      icon: TrendingUp,
      accent: 'from-[#F5B942]/30 via-[#38BDF8]/15 to-transparent text-[#FFD372] border-[#F5B942]/30',
    },
  ];

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Hero Banner + Stats Grid on desktop 2-col balance */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Hero Banner Card */}
        <div className="lg:col-span-7">
          <TiltCard3D
            glareColor="gold"
            intensity={6}
            onClick={() => onNavigate('invite')}
            className="glass-3d-card group flex min-h-[196px] h-full flex-col justify-between rounded-[26px] border border-[#F5B942]/25 p-5 sm:min-h-[224px] sm:p-6"
          >
            {/* Full-bleed 3D gift/coin artwork with measured contrast scrim */}
            <img
              src={ASSETS.heroShare}
              alt="3D gold coins rising from obsidian gift box"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-95 transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D14] via-[#0B0D14]/82 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0D14]/85 to-transparent"
            />

            <div className="relative z-10 flex flex-col items-start gap-3">
              <span className="font-mono-num inline-flex items-center rounded-full border border-[#F5B942]/50 bg-[#F5B942]/18 px-3 py-1 text-xs font-bold tracking-wide text-[#FFD778] shadow-[0_0_20px_rgba(245,185,66,0.35)]">
                ₹10000+
              </span>
              <div className="max-w-[66%] sm:max-w-[60%]">
                <h1 className="font-display metallic-gold-text text-[26px] font-extrabold leading-[1.06] tracking-tight sm:text-[32px]">
                  SHARE WITH FRIENDS
                </h1>
                <p className="mt-2 text-sm font-medium text-slate-200/90 sm:text-[15px]">
                  Earn rewards for sharing
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-5 flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
              <span>Invite &amp; earn 3-level rebates</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </TiltCard3D>
        </div>

        {/* 2x2 Stats Grid */}
        <section className="flex flex-col justify-between lg:col-span-5">
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full"
                >
                  <TiltCard3D
                    intensity={8}
                    glareColor={idx === 1 || idx === 3 ? 'gold' : idx === 2 ? 'crimson' : 'blue'}
                    className="glass-3d-card flex h-full min-h-[104px] flex-col justify-between rounded-[22px] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                      <span
                        className={`icon-socket-3d flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${stat.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="font-mono-num mt-3 text-[22px] font-bold tracking-tight text-white sm:text-[24px]">
                      {stat.value}
                    </p>
                  </TiltCard3D>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => onOpenModal('history')}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/10 hover:text-[#7DD3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <span>More</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Row: My Team Card & Tutorial Section */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* My Team Card */}
        <section>
          <TiltCard3D
            glareColor="blue"
            intensity={5}
            className="glass-3d-card flex h-full flex-col justify-between rounded-[26px] border border-[#38BDF8]/20 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-[22px]">
                  My Team
                </h2>
                <p className="mt-1 text-xs font-semibold tracking-wider text-[#F5B942]">
                  3-LEVEL rebate mechanism
                </p>
                <p className="mt-2.5 max-w-[260px] text-xs leading-relaxed text-slate-400">
                  Earn daily commissions across Level 1, Level 2, and Level 3 team activity.
                </p>
              </div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[22px] border border-white/10 bg-[#0B0D14] shadow-[0_14px_28px_-10px_rgba(56,189,248,0.35)] sm:h-28 sm:w-28"
              >
                <img
                  src={ASSETS.teamEmblem}
                  alt="3D three-level team emblem"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenModal('team_earnings')}
                className="btn-blue-3d inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942]"
              >
                <ArrowDownLeft className="h-4 w-4" />
                <span>View Earnings</span>
              </button>
            </div>
          </TiltCard3D>
        </section>

        {/* Tutorial Section */}
        <section className="flex flex-col">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <h2 className="font-display text-lg font-bold tracking-tight text-white">Tutorial</h2>
          </div>

          <TiltCard3D
            glareColor="gold"
            intensity={5}
            onClick={() => onOpenModal('tutorial')}
            className="glass-3d-card group relative flex min-h-[172px] flex-1 flex-col justify-between overflow-hidden rounded-[26px] border border-white/10 p-5 sm:p-6"
          >
            <img
              src={ASSETS.tutorialThumb}
              alt="Frosted card hovering over gold coins tutorial preview"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D14]/95 via-[#0B0D14]/75 to-transparent"
            />

            <div className="relative z-10">
              <p className="text-xs font-medium text-[#38BDF8]">Quick Start Guide</p>
              <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-white">
                How to Earn?
              </h3>
              <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-slate-300">
                Learn Buy &amp; Sell reward cycles in under 60 seconds.
              </p>
            </div>

            <div className="relative z-10 mt-5">
              <span className="btn-gold-3d inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold">
                <Play className="h-4 w-4 fill-current" />
                <span>Watch Video</span>
              </span>
            </div>
          </TiltCard3D>
        </section>
      </div>
    </div>
  );
}

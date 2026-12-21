import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Gift, Lock } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { getTaskProgress } from '../../hooks/useAppState';
import { AppState, TaskItem } from '../../types';
import { TiltCard3D } from '../TiltCard3D';

interface TaskScreenProps {
  state: AppState;
  activeTasks: TaskItem[];
  onClaimTask: (taskId: string) => void;
}

export function TaskScreen({ state, activeTasks, onClaimTask }: TaskScreenProps) {
  const totalUnlocked = activeTasks
    .filter((t) => getTaskProgress(state, t) >= t.targetCount)
    .reduce((acc, t) => acc + t.reward, 0);

  const totalRemaining = activeTasks.reduce((acc, t) => acc + t.reward, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="px-1">
        <h1 className="font-display metallic-silver-text text-[28px] font-extrabold leading-none tracking-tight sm:text-3xl">
          Task
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          One-time ₹10 free welcome claim · all other rewards unlock after real orders
        </p>
      </div>

      {/* Summary Banner */}
      <TiltCard3D
        glareColor="gold"
        intensity={4}
        className="glass-3d-card flex items-center justify-between gap-4 rounded-[26px] border border-[#F5B942]/25 p-5"
      >
        <div>
          <p className="text-xs font-medium text-slate-400">Ready to Claim</p>
          <p className="font-mono-num metallic-gold-text mt-1 text-3xl font-extrabold leading-none">
            +₹{formatINR(totalUnlocked)}
          </p>
          <p className="font-mono-num mt-1.5 text-[11px] text-slate-400">
            ₹{formatINR(totalRemaining)} total remaining
          </p>
        </div>
        <div className="flex flex-col items-end">
          <span className="font-mono-num text-lg font-bold text-[#38BDF8]">
            {activeTasks.length} left
          </span>
          <span className="text-[11px] text-slate-400">active tasks</span>
        </div>
      </TiltCard3D>

      {/* Active Unclaimed Task List — claimed tasks are permanently removed */}
      {activeTasks.length === 0 ? (
        <div className="glass-3d-card flex flex-col items-center justify-center rounded-[26px] px-6 py-12 text-center">
          <span className="icon-socket-3d flex h-14 w-14 items-center justify-center rounded-2xl border border-[#38BDF8]/35 bg-[#38BDF8]/12 text-[#38BDF8]">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h2 className="font-display mt-4 text-lg font-bold text-white">
            All Tasks Claimed
          </h2>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
            Every available one-time task reward has been credited to your Points Details ledger.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {activeTasks.map((task, idx) => {
              const progress = getTaskProgress(state, task);
              const unlocked = progress >= task.targetCount;
              const pct = Math.min(100, Math.round((progress / task.targetCount) * 100));

              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -10 }}
                  transition={{ delay: idx * 0.04, duration: 0.24 }}
                >
                  <TiltCard3D
                    intensity={4}
                    glareColor={unlocked ? 'gold' : 'neutral'}
                    className={`glass-3d-card flex h-full flex-col justify-between gap-4 rounded-[22px] p-4 sm:p-5 ${
                      unlocked ? 'border-[#F5B942]/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3.5">
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span
                          className={`icon-socket-3d flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                            unlocked
                              ? 'border-[#F5B942]/45 bg-gradient-to-br from-[#F5B942]/30 to-[#B4690E]/15 text-[#FFD372]'
                              : 'border-white/10 bg-white/5 text-slate-400'
                          }`}
                        >
                          {unlocked ? <Gift className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-sm font-bold text-white">{task.title}</h2>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                            {task.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onClaimTask(task.id)}
                        className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                          unlocked
                            ? 'btn-gold-3d'
                            : 'cursor-not-allowed border border-white/10 bg-white/6 text-slate-500'
                        }`}
                      >
                        {!unlocked && <Lock className="h-3 w-3" />}
                        <span>{unlocked ? 'Claim' : 'Locked'}</span>
                      </button>
                    </div>

                    {/* Live Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-num font-bold text-[#F5B942]">
                          +₹{formatINR(task.reward)}
                        </span>
                        <span className="font-mono-num text-slate-400">
                          {Math.min(progress, task.targetCount)} / {task.targetCount}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                        <motion.div
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className={`h-full rounded-full ${
                            unlocked
                              ? 'bg-gradient-to-r from-[#F5B942] to-[#38BDF8]'
                              : 'bg-slate-500'
                          }`}
                        />
                      </div>
                    </div>
                  </TiltCard3D>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

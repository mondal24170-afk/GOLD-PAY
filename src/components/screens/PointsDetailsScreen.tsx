import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  FileSpreadsheet,
  Search,
  X,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import { PointsLedgerEntry } from '../../types';
import { TiltCard3D } from '../TiltCard3D';

interface PointsDetailsScreenProps {
  entries: PointsLedgerEntry[];
  balance: number;
  lastResetDate: string;
  onBack: () => void;
}

export function PointsDetailsScreen({
  entries,
  balance,
  lastResetDate,
  onBack,
}: PointsDetailsScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesDate = selectedDate ? entry.dateKey === selectedDate : true;
      const matchesQuery = q
        ? entry.id.toLowerCase().includes(q) ||
          entry.type.toLowerCase().includes(q) ||
          entry.detail.toLowerCase().includes(q) ||
          entry.amount.toFixed(2).includes(q)
        : true;
      return matchesDate && matchesQuery;
    });
  }, [entries, searchQuery, selectedDate]);

  const totalCredits = useMemo(
    () =>
      filteredEntries
        .filter((e) => e.direction === 'credit')
        .reduce((sum, e) => sum + e.amount, 0),
    [filteredEntries]
  );

  const totalDebits = useMemo(
    () =>
      filteredEntries
        .filter((e) => e.direction === 'debit')
        .reduce((sum, e) => sum + e.amount, 0),
    [filteredEntries]
  );

  return (
    <div className="space-y-4 pb-10 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Me"
          className="glass-3d-raised flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display metallic-silver-text truncate text-2xl font-extrabold leading-tight tracking-tight">
            Points Details
          </h1>
          <p className="font-mono-num text-[11px] text-slate-400">
            Cycle Date: {lastResetDate} · {entries.length} records
          </p>
        </div>
      </div>

      {/* Summary Card */}
      <TiltCard3D
        intensity={4}
        glareColor="gold"
        className="glass-3d-card grid grid-cols-3 gap-3 rounded-[26px] border border-[#F5B942]/25 p-4 sm:p-5"
      >
        <div>
          <p className="text-[11px] text-slate-400">Available</p>
          <p className="font-mono-num metallic-gold-text mt-1 text-lg font-extrabold sm:text-xl">
            ₹{formatINR(balance)}
          </p>
        </div>
        <div className="border-x border-white/8 px-3">
          <p className="text-[11px] text-slate-400">Credits (+)</p>
          <p className="font-mono-num mt-1 text-base font-bold text-[#F5B942] sm:text-lg">
            +₹{formatINR(totalCredits)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-400">Debits (-)</p>
          <p className="font-mono-num mt-1 text-base font-bold text-[#EF4444] sm:text-lg">
            -₹{formatINR(totalDebits)}
          </p>
        </div>
      </TiltCard3D>

      {/* Search Bar + Date Filter Icon */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, order type, or amount..."
              aria-label="Search points ledger"
              className="h-12 w-full rounded-2xl border border-white/10 bg-[#101420]/90 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowDatePicker((v) => !v)}
            aria-label="Filter by date"
            aria-expanded={showDatePicker}
            className={`glass-3d-raised flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
              selectedDate || showDatePicker
                ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#7DD3FC]'
                : 'border-white/10 text-slate-200 hover:border-[#F5B942]/45 hover:text-[#F5B942]'
            }`}
          >
            <Calendar className="h-5 w-5" />
          </button>
        </div>

        <AnimatePresence>
          {(showDatePicker || selectedDate) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-3d-raised flex items-center justify-between gap-3 rounded-2xl p-3">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Select ledger date"
                  className="font-mono-num h-10 flex-1 rounded-xl border border-white/10 bg-[#0B0D14] px-3 text-xs text-white outline-none focus:border-[#38BDF8]"
                />
                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate('')}
                    className="min-h-[38px] rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 text-xs font-semibold text-[#FCA5A5]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ledger Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="glass-3d-card flex flex-col items-center justify-center rounded-[26px] px-6 py-12 text-center">
          <span className="icon-socket-3d flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
            <FileSpreadsheet className="h-6 w-6" />
          </span>
          <h2 className="font-display mt-4 text-base font-bold text-white">
            {entries.length === 0 ? 'No Points Activity Yet' : 'No Matching Records'}
          </h2>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
            {entries.length === 0
              ? 'Complete an order, claim an unlocked task, or trigger a 3-level rebate to populate your real-time ledger.'
              : 'Try clearing your search text or selected date filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredEntries.map((entry, idx) => {
            const isCredit = entry.direction === 'credit';
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.025, 0.2), duration: 0.2 }}
                className="glass-3d-card flex items-center justify-between gap-3 rounded-[22px] p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`icon-socket-3d mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                      isCredit
                        ? 'border-[#F5B942]/35 bg-gradient-to-br from-emerald-500/20 to-[#F5B942]/20 text-[#FFD372]'
                        : 'border-[#EF4444]/40 bg-gradient-to-br from-[#EF4444]/25 to-[#7F1D1D]/15 text-[#FCA5A5]'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{entry.type}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">{entry.detail}</p>
                    <p className="font-mono-num mt-1 text-[11px] text-slate-500">
                      {entry.timestamp} · ID: {entry.id}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`font-mono-num text-base font-extrabold ${
                      isCredit
                        ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(245,185,66,0.28)]'
                        : 'text-[#EF4444]'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{formatINR(entry.amount)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {isCredit ? 'Credit' : 'Debit'}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

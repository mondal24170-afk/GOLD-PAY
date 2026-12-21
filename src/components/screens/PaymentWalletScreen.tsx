import { motion } from 'framer-motion';
import { ArrowLeft, Check, CreditCard, ShieldCheck } from 'lucide-react';
import {
  formatINR,
  getOrderRewardDetails,
  PAYMENT_METHODS,
} from '../../data/mockData';
import { EarnOrder, PaymentMethod } from '../../types';
import { TiltCard3D } from '../TiltCard3D';

interface PaymentWalletScreenProps {
  order: EarnOrder;
  selectedMethod: PaymentMethod | null;
  onSelectMethod: (method: PaymentMethod) => void;
  onBack: () => void;
  onProceedPay: () => void;
}

export function PaymentWalletScreen({
  order,
  selectedMethod,
  onSelectMethod,
  onBack,
  onProceedPay,
}: PaymentWalletScreenProps) {
  const { reward, rateLabel } = getOrderRewardDetails(order);

  return (
    <div className="space-y-4 pb-24 sm:space-y-5">
      {/* Header: Back arrow + Select Payment Wallet */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Earn"
          className="glass-3d-raised flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display metallic-silver-text truncate text-2xl font-extrabold leading-tight tracking-tight">
            Select Payment Wallet
          </h1>
          <p className="text-xs text-slate-400">
            Choose one wallet method to continue your {order.level} order
          </p>
        </div>
      </div>

      {/* Top Summary Card */}
      <TiltCard3D
        glareColor="gold"
        intensity={4}
        className="glass-3d-card flex items-center justify-between gap-4 rounded-[26px] border border-[#F5B942]/30 p-5"
      >
        <div>
          <p className="text-xs font-medium text-slate-400">Order Amount</p>
          <p className="font-mono-num mt-1 text-[30px] font-extrabold leading-none tracking-tight text-white">
            ₹{order.amount.toFixed(1)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-slate-400">
            {rateLabel} Reward
          </p>
          <p className="font-mono-num mt-1 bg-gradient-to-r from-[#FFD372] via-[#F5B942] to-[#EF4444] bg-clip-text text-[26px] font-extrabold leading-none text-transparent drop-shadow-[0_0_16px_rgba(245,185,66,0.4)]">
            +₹{formatINR(reward)}
          </p>
        </div>
      </TiltCard3D>

      {/* Selectable Payment Methods List */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-sm font-bold tracking-wide text-slate-200">
            Available Payment Methods
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#38BDF8]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Single Select</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {PAYMENT_METHODS.map((method, idx) => {
            const isSelected = selectedMethod?.id === method.id;
            return (
              <motion.button
                key={method.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03, duration: 0.22 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => onSelectMethod(method)}
                aria-pressed={isSelected}
                className={`glass-3d-card flex min-h-[76px] w-full items-center justify-between gap-3.5 rounded-[22px] p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                  isSelected
                    ? 'border-[#38BDF8] bg-gradient-to-r from-[#38BDF8]/16 via-[#1A243A]/92 to-[#F5B942]/12 shadow-[0_0_24px_-4px_rgba(56,189,248,0.48),inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'border-white/9 hover:border-[#F5B942]/38'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`icon-socket-3d font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br text-sm font-extrabold ${method.accent}`}
                  >
                    {method.id === 'card' ? (
                      <CreditCard className="h-5 w-5" />
                    ) : (
                      method.shortCode
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-bold text-white">
                        {method.name} ({method.tag})
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="font-mono-num text-slate-400">{method.limit}</span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          method.status === 'Fast' || method.status === 'Instant'
                            ? 'text-[#F5B942]'
                            : 'text-[#38BDF8]'
                        }`}
                      >
                        {method.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selection Radio Ring */}
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                    isSelected
                      ? 'border-[#F5B942] bg-[#F5B942] text-[#161005] shadow-[0_0_14px_rgba(245,185,66,0.75)]'
                      : 'border-white/20 bg-black/25'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Fixed Bottom Pay Button */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-white/8 bg-[#0B0D14]/92 px-4 pt-3 pb-safe backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="hidden min-w-0 sm:block">
            <p className="text-[11px] text-slate-400">Selected Method</p>
            <p className="truncate text-sm font-bold text-white">
              {selectedMethod ? `${selectedMethod.name} (${selectedMethod.tag})` : 'None selected'}
            </p>
          </div>
          <motion.button
            type="button"
            disabled={!selectedMethod}
            onClick={onProceedPay}
            whileTap={selectedMethod ? { scale: 0.98 } : undefined}
            className={`flex min-h-[52px] w-full items-center justify-center rounded-2xl px-8 text-base font-extrabold tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:w-auto sm:min-w-[260px] ${
              selectedMethod
                ? 'bg-gradient-to-r from-[#F5B942] via-[#FFD372] to-[#38BDF8] text-[#0B0D14] shadow-[0_10px_28px_-6px_rgba(245,185,66,0.58),0_4px_18px_-4px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(255,255,255,0.75)] hover:brightness-105'
                : 'cursor-not-allowed border border-white/10 bg-white/8 text-slate-500'
            }`}
          >
            Pay
          </motion.button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Share2, Sparkles, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { APP_DOWNLOAD_URL, ASSETS, DEFAULT_INVITE_CODE, formatINR, USER_PROFILE } from '../data/mockData';
import { ActiveUserProfile } from '../utils/authStorage';

export const buildGoldPayShareMessage = (
  totalRevenue?: number,
  profile?: Pick<ActiveUserProfile, 'referralCode' | 'referralLink'>
): string => {
  const code = profile?.referralCode ?? DEFAULT_INVITE_CODE;
  const link = profile?.referralLink || APP_DOWNLOAD_URL;
  const profitLine =
    typeof totalRevenue === 'number' && totalRevenue > 0
      ? `My live earnings today: +₹${formatINR(totalRevenue)}`
      : '';

  return [
    'GOLD PAY — Dream Team',
    `Invite Code: ${code}`,
    `Download App: ${link}`,
    profitLine,
    '',
    'How to get started:',
    '1. Download and install GOLD.PAY.apk from the link above.',
    `2. Register using Invite Code: ${code}`,
    '3. Complete Buy/Sell orders safely inside the Earn tab.',
    '4. Track live rewards and rebates inside Points Details.',
    '5. Complete 20 tasks/orders to unlock the ₹401 referral bonus!',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
};

interface SharePosterModalProps {
  open: boolean;
  onClose: () => void;
  totalRevenue: number;
  userProfile?: ActiveUserProfile;
  onShared: () => void;
  onToast: (title: string, detail?: string, tone?: 'gold' | 'blue' | 'crimson') => void;
}

export function SharePosterModal({
  open,
  onClose,
  totalRevenue,
  userProfile,
  onShared,
  onToast,
}: SharePosterModalProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sharing, setSharing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const displayMobile = userProfile?.maskedMobile ?? USER_PROFILE.maskedMobile;
  const displayCode = userProfile?.referralCode ?? DEFAULT_INVITE_CODE;
  const displayLink = userProfile?.referralLink || APP_DOWNLOAD_URL;

  // Safe body scroll lock while modal is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(displayCode);
    } catch {
      // Ignore iframe clipboard restrictions
    }
    setCopiedCode(true);
    onShared();
    onToast('Invite Code Copied', `${displayCode} ready to share.`, 'gold');
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const renderPosterBlob = async (): Promise<Blob | null> => {
    const qrCanvas = qrCanvasRef.current;
    const width = 720;
    const height = 1040;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background obsidian gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0B0D14');
    bgGrad.addColorStop(0.5, '#121726');
    bgGrad.addColorStop(1, '#090B11');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle ambient glow pools
    const goldGlow = ctx.createRadialGradient(width * 0.5, 160, 20, width * 0.5, 160, 340);
    goldGlow.addColorStop(0, 'rgba(245, 185, 66, 0.28)');
    goldGlow.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = goldGlow;
    ctx.fillRect(0, 0, width, height);

    const blueGlow = ctx.createRadialGradient(width * 0.85, height * 0.78, 10, width * 0.85, height * 0.78, 280);
    blueGlow.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
    blueGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = blueGlow;
    ctx.fillRect(0, 0, width, height);

    // Rounded poster card border
    const pad = 42;
    const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    drawRoundRect(pad, pad, width - pad * 2, height - pad * 2, 40);
    ctx.fillStyle = 'rgba(18, 22, 34, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3;
    const borderGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
    borderGrad.addColorStop(0, '#F5B942');
    borderGrad.addColorStop(0.5, '#38BDF8');
    borderGrad.addColorStop(1, '#F5B942');
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Brand Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5B942';
    ctx.font = '800 54px system-ui, -apple-system, sans-serif';
    ctx.fillText('GOLD PAY', width / 2, 138);

    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('DREAM TEAM', width / 2, 178);

    // Optional avatar image (safe fail if blocked)
    try {
      const avatar = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = ASSETS.profileAvatar;
      });
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, 276, 62, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(avatar, width / 2 - 62, 214, 124, 124);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(width / 2, 276, 64, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#F5B942';
      ctx.stroke();
    } catch {
      ctx.beginPath();
      ctx.arc(width / 2, 276, 62, 0, Math.PI * 2);
      ctx.fillStyle = '#1E2436';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#F5B942';
      ctx.stroke();
      ctx.fillStyle = '#F5B942';
      ctx.font = '800 36px system-ui, sans-serif';
      ctx.fillText('GP', width / 2, 289);
    }

    // Masked mobile
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 24px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(displayMobile, width / 2, 382);

    // Profit box
    drawRoundRect(92, 418, width - 184, 122, 26);
    ctx.fillStyle = 'rgba(245, 185, 66, 0.12)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.45)';
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('LIVE PROFIT TODAY', width / 2, 460);

    ctx.fillStyle = '#FFD372';
    ctx.font = '800 46px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`+₹${formatINR(totalRevenue)}`, width / 2, 514);

    // QR container
    const qrBoxSize = 264;
    const qrBoxX = (width - qrBoxSize) / 2;
    const qrBoxY = 576;
    drawRoundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    if (qrCanvas) {
      ctx.drawImage(qrCanvas, qrBoxX + 20, qrBoxY + 20, qrBoxSize - 40, qrBoxSize - 40);
    }

    // Invite code & link
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('INVITE CODE', width / 2, 886);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 34px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(displayCode, width / 2, 928);

    ctx.fillStyle = '#7DD3FC';
    ctx.font = '500 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(displayLink, width / 2, 964, width - 120);

    return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  };

  const handleSharePoster = async () => {
    setSharing(true);
    const shareText = buildGoldPayShareMessage(totalRevenue, {
      referralCode: displayCode,
      referralLink: displayLink,
    });
    try {
      const blob = await renderPosterBlob();
      const canShareFiles =
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        blob &&
        typeof File !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({
          files: [new File([blob], 'gold-pay-invite.png', { type: 'image/png' })],
        });

      if (canShareFiles && blob) {
        const file = new File([blob], 'gold-pay-invite.png', { type: 'image/png' });
        await navigator.share({
          title: 'GOLD PAY — Dream Team',
          text: shareText,
          files: [file],
        });
        onShared();
        onToast('Poster Shared', 'GOLD PAY Dream Team invite card sent.', 'gold');
        return;
      }

      // Fallback: download PNG + copy message
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'gold-pay-invite.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }

      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Ignore clipboard errors in restricted frames
      }

      onShared();
      onToast(
        'Poster Saved & Text Copied',
        'gold-pay-invite.png downloaded with your invite message.',
        'gold'
      );
    } catch (err) {
      // User canceled share sheet — stay silent
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        try {
          await navigator.clipboard.writeText(shareText);
        } catch {
          // Ignore
        }
        onShared();
        onToast('Invite Message Copied', 'Ready to paste in WhatsApp or Telegram.', 'blue');
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center px-3 pt-4 pb-[92px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="GOLD PAY Share Poster"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05070C]/84 backdrop-blur-md"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="glass-3d-card relative z-10 flex max-h-[calc(100dvh-116px)] w-full max-w-sm flex-col overflow-hidden rounded-[28px] border border-[#F5B942]/35 bg-[#0E111B] shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:max-h-[88vh]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#F5B942]" />
                <span className="font-display text-sm font-bold text-white">
                  Share Poster Card
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share poster"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#F5B942]/45 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Poster Preview */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="relative overflow-hidden rounded-[24px] border border-[#F5B942]/45 bg-gradient-to-b from-[#171C2B] via-[#0F131E] to-[#0B0D14] p-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_36px_rgba(0,0,0,0.5)]">
                {/* Ambient glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-[#F5B942]/20 blur-[48px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-[#38BDF8]/18 blur-[44px]"
                />

                <div className="relative z-10 flex flex-col items-center">
                  {/* Brand strictly GOLD PAY / Dream Team */}
                  <h2 className="font-display metallic-gold-text text-2xl font-extrabold tracking-wide">
                    GOLD PAY
                  </h2>
                  <p className="mt-0.5 text-[11px] font-bold tracking-[0.22em] text-[#38BDF8] uppercase">
                    Dream Team
                  </p>

                  {/* User Avatar */}
                  <div className="mt-3.5 h-16 w-16 overflow-hidden rounded-full border-2 border-[#F5B942]/75 shadow-[0_0_24px_rgba(245,185,66,0.38)]">
                    <img
                      src={ASSETS.profileAvatar}
                      alt="GOLD PAY member avatar"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="font-mono-num mt-2 text-xs font-semibold text-slate-300">
                    {displayMobile}
                  </p>

                  {/* Live Profit Readout */}
                  <div className="mt-3.5 w-full rounded-2xl border border-[#F5B942]/35 bg-[#F5B942]/10 px-4 py-2.5">
                    <p className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                      Live Profit Today
                    </p>
                    <p className="font-mono-num mt-0.5 text-2xl font-extrabold text-[#FFD372]">
                      +₹{formatINR(totalRevenue)}
                    </p>
                  </div>

                  {/* Real Scannable QR Code */}
                  <div className="mt-4 rounded-2xl bg-white p-3 shadow-[0_8px_28px_rgba(0,0,0,0.45)]">
                    <QRCodeCanvas
                      ref={qrCanvasRef}
                      value={displayLink}
                      size={156}
                      level="M"
                      bgColor="#FFFFFF"
                      fgColor="#0B0D14"
                      includeMargin={false}
                    />
                  </div>

                  {/* Invite Code */}
                  <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0D14]/85 px-3 py-2">
                    <div className="min-w-0 text-left">
                      <p className="text-[10px] font-medium text-slate-400">Invite Code</p>
                      <p className="font-mono-num truncate text-sm font-bold text-[#F5B942]">
                        {displayCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-white/12 bg-white/6 px-2.5 text-[11px] font-semibold text-white transition-colors hover:border-[#F5B942]/45 hover:text-[#FFD372]"
                    >
                      {copiedCode ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Bottom Action Bar */}
            <div className="shrink-0 border-t border-white/10 bg-[#0B0D14]/96 px-5 py-3.5 backdrop-blur-xl">
              <button
                type="button"
                disabled={sharing}
                onClick={handleSharePoster}
                className="btn-gold-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold disabled:opacity-60"
              >
                {sharing ? (
                  <Download className="h-4 w-4 animate-bounce" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                <span>{sharing ? 'Preparing Poster...' : 'Share'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

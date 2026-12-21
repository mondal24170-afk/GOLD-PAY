import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="btn-blue-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
      >
        <Download className="h-4 w-4" />
        <span>Install GOLD PAY App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="glass-3d-raised flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#38BDF8]/40 text-sm font-bold text-[#7DD3FC]"
        >
          <Share className="h-4 w-4" />
          <span>Install on iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="glass-3d-card w-full max-w-sm rounded-[26px] border border-[#38BDF8]/35 bg-[#111522] p-5 text-slate-200">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-bold text-white">
                  Install GOLD PAY on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                1. Tap the <strong className="text-white">Share</strong> icon in Safari.
                <br />
                2. Scroll down and tap{' '}
                <strong className="text-[#FFD372]">Add to Home Screen</strong>.
                <br />
                3. Confirm by tapping <strong className="text-white">Add</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-gold-3d mt-4 flex min-h-[44px] w-full items-center justify-center rounded-2xl text-xs font-bold"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

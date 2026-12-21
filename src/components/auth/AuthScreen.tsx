import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
  Ticket,
  User,
} from 'lucide-react';
import { ASSETS } from '../../data/mockData';
import {
  findAccountByInviteCode,
  getReferralCodeFromUrl,
  getRegisteredAccounts,
  RegisteredAccount,
  registerNewAccount,
  verifyAccountLogin,
} from '../../utils/authStorage';
import { TiltCard3D } from '../TiltCard3D';

interface AuthScreenProps {
  onRegistered: (account: RegisteredAccount) => void;
  onLoggedIn: (account: RegisteredAccount, isAdmin?: boolean) => void;
}

type AuthTab = 'register' | 'login';

export function AuthScreen({ onRegistered, onLoggedIn }: AuthScreenProps) {
  const initialRef = useMemo(() => getReferralCodeFromUrl(), []);
  const accountCount = getRegisteredAccounts().length;

  const [tab, setTab] = useState<AuthTab>(
    initialRef || accountCount === 0 ? 'register' : 'login'
  );

  // Register state
  const [name, setName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pin, setPin] = useState('');
  const [inviteCode, setInviteCode] = useState(initialRef);
  const [showRegPw, setShowRegPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);

  // Login state
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const trimmedInvite = inviteCode.trim().toUpperCase();
  const matchedInviter = useMemo(
    () => (trimmedInvite ? findAccountByInviteCode(trimmedInvite) : null),
    [trimmedInvite]
  );
  const inviteInvalid = Boolean(trimmedInvite && !matchedInviter);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (name.trim().length < 2) {
      setRegError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^\d{10}$/.test(regMobile)) {
      setRegError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegError('Password and Confirm Password do not match.');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setRegError('Security PIN must be exactly 4 numeric digits.');
      return;
    }
    if (inviteInvalid) {
      setRegError('Invalid invite code. Clear it or enter a registered member code.');
      return;
    }

    setRegBusy(true);
    try {
      const result = await registerNewAccount({
        name,
        mobile: regMobile,
        password: regPassword,
        pin,
        inviteCode: trimmedInvite || undefined,
      });
      if (!result.ok) {
        setRegError(result.error);
        return;
      }
      onRegistered(result.account);
    } finally {
      setRegBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const result = await verifyAccountLogin(loginMobile, loginPassword);
      if (!result.ok) {
        setLoginError(result.error);
        return;
      }
      onLoggedIn(result.account, result.isAdmin);
    } finally {
      setLoginBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0B0D14] px-4 py-8 text-slate-100">
      {/* Ambient lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-72 w-[520px] -translate-x-1/2 rounded-full bg-[#F5B942]/12 blur-[110px]" />
        <div className="absolute top-[40%] -right-24 h-64 w-64 rounded-full bg-[#38BDF8]/10 blur-[100px]" />
        <div className="absolute bottom-[12%] -left-24 h-60 w-60 rounded-full bg-[#EF4444]/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-4">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#F5B942]/60 bg-[#0B0D14] shadow-[0_0_28px_rgba(245,185,66,0.4)]">
            <img
              src={ASSETS.goldCoin}
              alt="GOLD PAY emblem"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-115 object-cover"
            />
          </div>
          <h1 className="font-display metallic-gold-text mt-3 text-2xl font-extrabold tracking-tight">
            GOLD PAY
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Secure local account &amp; 4-digit PIN access
          </p>
        </div>

        {/* Clear Notice Banner */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#BAE6FD]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>
            Please register a new account first to use Login and access GOLD PAY.
          </span>
        </div>

        {/* Main 3D Card */}
        <TiltCard3D
          glareColor={tab === 'register' ? 'gold' : 'blue'}
          intensity={3}
          className="glass-3d-card rounded-[28px] border border-white/12 p-5 sm:p-6"
        >
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="glass-3d-raised mb-5 grid grid-cols-2 gap-1.5 rounded-2xl p-1"
          >
            {(['register', 'login'] as AuthTab[]).map((id) => {
              const isActive = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setTab(id);
                    setRegError('');
                    setLoginError('');
                  }}
                  className={`relative min-h-[42px] rounded-xl text-sm font-bold transition-colors ${
                    isActive ? 'text-[#161005]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="auth-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="btn-gold-3d absolute inset-0 rounded-xl"
                    />
                  )}
                  <span className="relative z-10 capitalize">{id}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {tab === 'register' ? (
              <motion.form
                key="register-form"
                onSubmit={handleRegister}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
                noValidate
              >
                {/* Full Name */}
                <div>
                  <label htmlFor="reg-name" className="text-xs font-semibold text-slate-300">
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-4 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#F5B942]"
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div>
                  <label htmlFor="reg-mobile" className="text-xs font-semibold text-slate-300">
                    Mobile Number (10 digits)
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="font-mono-num h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-4 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#F5B942]"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="reg-pw" className="text-xs font-semibold text-slate-300">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-pw"
                      type={showRegPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-11 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#F5B942]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((v) => !v)}
                      aria-label={showRegPw ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                    >
                      {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="reg-confirm-pw" className="text-xs font-semibold text-slate-300">
                    Confirm Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-confirm-pw"
                      type={showConfirmPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-11 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#F5B942]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw((v) => !v)}
                      aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                    >
                      {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* 4-Digit Security PIN */}
                <div>
                  <label htmlFor="reg-pin" className="text-xs font-semibold text-slate-300">
                    4-Digit Security PIN
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F5B942]" />
                    <input
                      id="reg-pin"
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="•••• (4 digits to unlock app)"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="font-mono-num h-12 w-full rounded-2xl border border-[#F5B942]/30 bg-[#0B0D14] pr-11 pl-10 text-sm tracking-[0.25em] text-white placeholder:tracking-normal placeholder:text-slate-500 outline-none transition-colors focus:border-[#F5B942]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((v) => !v)}
                      aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Invite Code (Optional or ?ref= auto-filled) */}
                <div>
                  <label htmlFor="reg-invite" className="text-xs font-semibold text-slate-300">
                    Invite Code <span className="font-normal text-slate-500">(Optional)</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Ticket className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#38BDF8]" />
                    <input
                      id="reg-invite"
                      type="text"
                      placeholder="e.g., GP3D-XXXXXX"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      className={`font-mono-num h-12 w-full rounded-2xl border bg-[#0B0D14] pr-4 pl-10 text-sm uppercase text-white placeholder:normal-case placeholder:text-slate-500 outline-none transition-colors ${
                        inviteInvalid
                          ? 'border-[#EF4444]'
                          : matchedInviter
                            ? 'border-emerald-400/70'
                            : 'border-white/12 focus:border-[#38BDF8]'
                      }`}
                    />
                  </div>
                  {matchedInviter && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Referred by: {matchedInviter.name}</span>
                    </p>
                  )}
                  {inviteInvalid && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#FCA5A5]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                      <span>Invalid invite code — no registered account found.</span>
                    </p>
                  )}
                </div>

                {regError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/12 px-3.5 py-2.5 text-xs font-medium text-[#FECACA]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                    <span>{regError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={regBusy}
                  className="btn-gold-3d mt-1 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{regBusy ? 'Creating Account...' : 'Create Account'}</span>
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="login-form"
                onSubmit={handleLogin}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
                noValidate
              >
                <div>
                  <label htmlFor="login-mobile" className="text-xs font-semibold text-slate-300">
                    Mobile Number
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit registered mobile"
                      value={loginMobile}
                      onChange={(e) =>
                        setLoginMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      className="font-mono-num h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-4 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#38BDF8]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-pw" className="text-xs font-semibold text-slate-300">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-pw"
                      type={showLoginPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/12 bg-[#0B0D14] pr-11 pl-10 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-[#38BDF8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw((v) => !v)}
                      aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                    >
                      {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/12 px-3.5 py-2.5 text-xs font-medium text-[#FECACA]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="btn-blue-3d flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{loginBusy ? 'Verifying...' : 'Login & Enter PIN'}</span>
                </button>

                <p className="text-center text-xs text-slate-400">
                  New to GOLD PAY?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTab('register');
                      setLoginError('');
                    }}
                    className="font-bold text-[#F5B942] hover:underline"
                  >
                    Register first
                  </button>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </TiltCard3D>
      </div>
    </div>
  );
}

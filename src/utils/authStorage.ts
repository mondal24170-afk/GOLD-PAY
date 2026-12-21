import { ReferralRecord } from '../types';

export interface RegisteredAccount {
  id: string;
  uid: string;
  name: string;
  mobile: string;
  passwordSalt: string;
  passwordHash: string;
  pinSalt: string;
  pinHash: string;
  inviteCode: string;
  referredByCode?: string;
  referredByName?: string;
  createdAt: string;
}

export interface StoredSession {
  activeAccountId: string;
  loginAt: number;
}

export interface ActiveUserProfile {
  id: string;
  name: string;
  mobile: string;
  maskedMobile: string;
  uid: string;
  referralCode: string;
  referralLink: string;
  referredByName?: string;
  referredByCode?: string;
}

const ACCOUNTS_KEY = 'goldpay_3d_accounts_v1';
const SESSION_KEY = 'goldpay_3d_session_v1';
const ONBOARDING_KEY = 'goldpay_3d_onboarding_done_v1';
const REFERRALS_BY_CODE_KEY = 'goldpay_3d_referrals_by_code_v1';

// Built-in Admin account (salted SHA-256 hashes; no plaintext password or PIN stored)
export const ADMIN_ACCOUNT_ID = 'admin-system-01';
export const ADMIN_MOBILE = '6296093643';
export const ADMIN_PW_SALT = 'gp3d_adm_pw_s1';
export const ADMIN_PW_HASH = '383810304b0c7479b56aa4683629d9c6c800a44dfb629666faf7bd9e62d88986';
export const ADMIN_PIN_SALT = 'gp3d_adm_pn_s1';
export const ADMIN_PIN_HASH = '77070d1489063e322cb21414599733b48dc85f573de3a56d2ac7a9004ac37255';

export const buildAdminAccount = (): RegisteredAccount => ({
  id: ADMIN_ACCOUNT_ID,
  uid: 'ADMIN0001',
  name: 'System Admin',
  mobile: ADMIN_MOBILE,
  passwordSalt: ADMIN_PW_SALT,
  passwordHash: ADMIN_PW_HASH,
  pinSalt: ADMIN_PIN_SALT,
  pinHash: ADMIN_PIN_HASH,
  inviteCode: 'GP3D-ADMIN1',
  createdAt: 'Built-in',
});

const randomHex = (byteLength = 12): string => {
  try {
    const bytes = new Uint8Array(byteLength);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let out = '';
    for (let i = 0; i < byteLength * 2; i++) {
      out += Math.floor(Math.random() * 16).toString(16);
    }
    return out;
  }
};

const fallbackHash = (input: string): string => {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
};

export const hashSecret = async (value: string, salt: string): Promise<string> => {
  const payload = `${salt}:${value}`;
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fall back to deterministic hash if subtle crypto is unavailable
  }
  return fallbackHash(payload);
};

export const maskMobileNumber = (mobile: string): string => {
  const clean = mobile.replace(/\D/g, '');
  if (clean.length < 6) return clean;
  return `${clean.slice(0, 2)}****${clean.slice(-4)}`;
};

export const buildReferralLink = (inviteCode: string): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/?ref=${encodeURIComponent(inviteCode)}`;
  }
  return `https://goldpay3d.app/?ref=${encodeURIComponent(inviteCode)}`;
};

export const toActiveUserProfile = (account: RegisteredAccount): ActiveUserProfile => ({
  id: account.id,
  name: account.name,
  mobile: account.mobile,
  maskedMobile: maskMobileNumber(account.mobile),
  uid: account.uid,
  referralCode: account.inviteCode,
  referralLink: buildReferralLink(account.inviteCode),
  referredByName: account.referredByName,
  referredByCode: account.referredByCode,
});

export const isOnboardingCompleted = (): boolean => {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === '1';
  } catch {
    return false;
  }
};

export const markOnboardingCompleted = (): void => {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {
    // Ignore storage errors
  }
};

export const getRegisteredAccounts = (): RegisteredAccount[] => {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveRegisteredAccounts = (accounts: RegisteredAccount[]): void => {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
};

export const getStoredSession = (): StoredSession | null => {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.activeAccountId !== 'string' || !parsed.activeAccountId) return null;
    return {
      activeAccountId: parsed.activeAccountId,
      loginAt: typeof parsed.loginAt === 'number' ? parsed.loginAt : Date.now(),
    };
  } catch {
    return null;
  }
};

export const saveStoredSession = (accountId: string): void => {
  try {
    const payload: StoredSession = { activeAccountId: accountId, loginAt: Date.now() };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
};

export const clearStoredSession = (): void => {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const getActiveAccountFromSession = (): RegisteredAccount | null => {
  const session = getStoredSession();
  if (!session) return null;
  if (session.activeAccountId === ADMIN_ACCOUNT_ID) {
    return buildAdminAccount();
  }
  const accounts = getRegisteredAccounts();
  return accounts.find((acc) => acc.id === session.activeAccountId) ?? null;
};

export const findAccountByInviteCode = (rawCode: string): RegisteredAccount | null => {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;
  const accounts = getRegisteredAccounts();
  return accounts.find((acc) => acc.inviteCode.toUpperCase() === normalized) ?? null;
};

const generateUniqueInviteCode = (existing: RegisteredAccount[]): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existing.map((a) => a.inviteCode.toUpperCase()));
  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `GP3D-${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `GP3D-${Date.now().toString(36).toUpperCase().slice(-6)}`;
};

const generateUid = (): string => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let uid = '';
  for (let i = 0; i < 9; i++) {
    uid += chars[Math.floor(Math.random() * chars.length)];
  }
  return uid;
};

const recordReferralUnderCode = (inviteCode: string, referral: ReferralRecord): void => {
  try {
    const raw = window.localStorage.getItem(REFERRALS_BY_CODE_KEY);
    const map: Record<string, ReferralRecord[]> = raw ? JSON.parse(raw) : {};
    const key = inviteCode.toUpperCase();
    const list = Array.isArray(map[key]) ? map[key] : [];
    map[key] = [referral, ...list];
    window.localStorage.setItem(REFERRALS_BY_CODE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
};

export const getReferralsForInviteCode = (inviteCode?: string): ReferralRecord[] => {
  if (!inviteCode) return [];
  try {
    const raw = window.localStorage.getItem(REFERRALS_BY_CODE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, ReferralRecord[]>;
    const list = map[inviteCode.toUpperCase()];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const registerNewAccount = async (payload: {
  name: string;
  mobile: string;
  password: string;
  pin: string;
  inviteCode?: string;
}): Promise<{ ok: true; account: RegisteredAccount } | { ok: false; error: string }> => {
  const name = payload.name.trim();
  const mobile = payload.mobile.replace(/\D/g, '');
  const password = payload.password;
  const pin = payload.pin.replace(/\D/g, '');
  const rawInvite = (payload.inviteCode ?? '').trim().toUpperCase();

  if (name.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!/^\d{10}$/.test(mobile)) {
    return { ok: false, error: 'Mobile number must be exactly 10 digits.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (!/^\d{4}$/.test(pin)) {
    return { ok: false, error: 'Security PIN must be exactly 4 numeric digits.' };
  }

  if (mobile === ADMIN_MOBILE) {
    return { ok: false, error: 'This number is already registered. Please Login.' };
  }
  const accounts = getRegisteredAccounts();
  if (accounts.some((acc) => acc.mobile === mobile)) {
    return { ok: false, error: 'This number is already registered. Please Login.' };
  }

  let inviter: RegisteredAccount | null = null;
  if (rawInvite) {
    inviter = accounts.find((acc) => acc.inviteCode.toUpperCase() === rawInvite) ?? null;
    if (!inviter) {
      return { ok: false, error: 'Invalid invite code. No registered account matches this code.' };
    }
  }

  const passwordSalt = randomHex(12);
  const passwordHash = await hashSecret(password, passwordSalt);
  const pinSalt = randomHex(12);
  const pinHash = await hashSecret(pin, pinSalt);
  const now = new Date();
  const dateLabel = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const account: RegisteredAccount = {
    id: `acc-${Date.now()}-${randomHex(4)}`,
    uid: generateUid(),
    name,
    mobile,
    passwordSalt,
    passwordHash,
    pinSalt,
    pinHash,
    inviteCode: generateUniqueInviteCode(accounts),
    referredByCode: inviter?.inviteCode,
    referredByName: inviter?.name,
    createdAt: dateLabel,
  };

  saveRegisteredAccounts([account, ...accounts]);
  saveStoredSession(account.id);

  if (inviter) {
    recordReferralUnderCode(inviter.inviteCode, {
      id: `ref-${Date.now()}`,
      uid: account.uid,
      maskedMobile: maskMobileNumber(account.mobile),
      joinedAt: dateLabel,
      status: 'Signed Up',
      ordersCompleted: 0,
      level: 1,
    });
  }

  return { ok: true, account };
};

export const verifyAccountLogin = async (
  mobileRaw: string,
  password: string
): Promise<
  | { ok: true; account: RegisteredAccount; isAdmin?: boolean }
  | { ok: false; error: string }
> => {
  const mobile = mobileRaw.replace(/\D/g, '');
  const genericError = 'Invalid mobile number or password — please register first if you are new.';

  if (!/^\d{10}$/.test(mobile) || !password) {
    return { ok: false, error: genericError };
  }

  // Built-in Admin login works even with empty or stale localStorage
  if (mobile === ADMIN_MOBILE) {
    const adminCandidate = await hashSecret(password, ADMIN_PW_SALT);
    if (adminCandidate === ADMIN_PW_HASH) {
      const adminAcc = buildAdminAccount();
      saveStoredSession(adminAcc.id);
      return { ok: true, account: adminAcc, isAdmin: true };
    }
    return { ok: false, error: 'Invalid admin password.' };
  }

  const accounts = getRegisteredAccounts();
  const account = accounts.find((acc) => acc.mobile === mobile);
  if (!account) {
    return { ok: false, error: genericError };
  }

  const candidateHash = await hashSecret(password, account.passwordSalt);
  if (candidateHash !== account.passwordHash) {
    return { ok: false, error: genericError };
  }

  saveStoredSession(account.id);
  return { ok: true, account, isAdmin: false };
};

export const verifyAccountPin = async (
  account: RegisteredAccount,
  pinRaw: string
): Promise<boolean> => {
  const pin = pinRaw.replace(/\D/g, '');
  if (!/^\d{4}$/.test(pin)) return false;
  if (account.id === ADMIN_ACCOUNT_ID || account.mobile === ADMIN_MOBILE) {
    const candidate = await hashSecret(pin, ADMIN_PIN_SALT);
    return candidate === ADMIN_PIN_HASH;
  }
  const candidateHash = await hashSecret(pin, account.pinSalt);
  return candidateHash === account.pinHash;
};

export const updateAccountPassword = async (
  accountId: string,
  oldPassword: string,
  newPassword: string
): Promise<{ ok: true; account: RegisteredAccount } | { ok: false; error: string }> => {
  if (newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  const accounts = getRegisteredAccounts();
  const idx = accounts.findIndex((a) => a.id === accountId);
  if (idx === -1) return { ok: false, error: 'Account not found.' };

  const current = accounts[idx];
  const oldHash = await hashSecret(oldPassword, current.passwordSalt);
  if (oldHash !== current.passwordHash) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const passwordSalt = randomHex(12);
  const passwordHash = await hashSecret(newPassword, passwordSalt);
  const updated: RegisteredAccount = { ...current, passwordSalt, passwordHash };
  accounts[idx] = updated;
  saveRegisteredAccounts(accounts);
  return { ok: true, account: updated };
};

export const getReferralCodeFromUrl = (): string => {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') ?? '').trim().toUpperCase();
  } catch {
    return '';
  }
};

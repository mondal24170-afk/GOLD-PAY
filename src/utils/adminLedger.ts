import { AdminOrderRequest, SupportTicket } from '../types';
import {
  ADMIN_ACCOUNT_ID,
  ADMIN_MOBILE,
  ADMIN_PIN_HASH,
  ADMIN_PIN_SALT,
  ADMIN_PW_HASH,
  ADMIN_PW_SALT,
  hashSecret,
} from './authStorage';

export interface HiddenAdminRecord {
  id: string;
  role: 'admin';
  name: string;
  mobile: string;
  hiddenFromPublic: true;
  firstLoginAt: string;
  lastLoginAt: string;
  loginCount: number;
}

export interface AdminAdjustmentRecord {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  amount: number;
  previousBalance: number;
  newBalance: number;
  reason: string;
  allowNegative: boolean;
  timestamp: string;
}

const ADMIN_ORDERS_KEY = 'goldpay_3d_admin_orders_v1';
const SUPPORT_TICKETS_KEY = 'goldpay_3d_support_tickets_v1';
const ADMIN_RECORD_KEY = 'goldpay_3d_admin_record_v1';
const USED_UTRS_KEY = 'goldpay_3d_used_utrs_v1';
const ADMIN_ADJUSTMENTS_KEY = 'goldpay_3d_admin_adjustments_v1';
const getAccountStateKey = (accountId: string) => `goldpay_3d_zero_state_v4_${accountId}`;
const round2 = (n: number) => Math.round(n * 100) / 100;

// Admin constants imported from authStorage (single source of truth)

const formatNow = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}`;
};

export const isReservedAdminMobile = (mobileRaw: string): boolean =>
  mobileRaw.replace(/\D/g, '') === ADMIN_MOBILE;

export const verifyAdminCredentials = async (
  mobileRaw: string,
  password: string
): Promise<boolean> => {
  const mobile = mobileRaw.replace(/\D/g, '');
  if (mobile !== ADMIN_MOBILE || !password) return false;
  const candidate = await hashSecret(password, ADMIN_PW_SALT);
  return candidate === ADMIN_PW_HASH;
};

export const verifyAdminPin = async (pinRaw: string): Promise<boolean> => {
  const pin = pinRaw.replace(/\D/g, '');
  if (!/^\d{4}$/.test(pin)) return false;
  const candidate = await hashSecret(pin, ADMIN_PIN_SALT);
  return candidate === ADMIN_PIN_HASH;
};

export const getHiddenAdminRecord = (): HiddenAdminRecord | null => {
  try {
    const raw = window.localStorage.getItem(ADMIN_RECORD_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as HiddenAdminRecord;
  } catch {
    return null;
  }
};

export const recordHiddenAdminLogin = (): HiddenAdminRecord => {
  const now = formatNow();
  const existing = getHiddenAdminRecord();
  const next: HiddenAdminRecord = existing
    ? { ...existing, lastLoginAt: now, loginCount: existing.loginCount + 1 }
    : {
        id: ADMIN_ACCOUNT_ID,
        role: 'admin',
        name: 'System Admin',
        mobile: ADMIN_MOBILE,
        hiddenFromPublic: true,
        firstLoginAt: now,
        lastLoginAt: now,
        loginCount: 1,
      };
  try {
    window.localStorage.setItem(ADMIN_RECORD_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
};

export const getAdminOrderQueue = (): AdminOrderRequest[] => {
  try {
    const raw = window.localStorage.getItem(ADMIN_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveAdminOrderQueue = (orders: AdminOrderRequest[]): void => {
  try {
    window.localStorage.setItem(ADMIN_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
};

export const pushAdminOrderRequest = (order: AdminOrderRequest): void => {
  const current = getAdminOrderQueue();
  const filtered = current.filter((item) => item.orderCode !== order.orderCode);
  saveAdminOrderQueue([order, ...filtered].slice(0, 120));
};

export const isUtrAlreadyUsed = (utrRaw: string): boolean => {
  const utr = utrRaw.replace(/\D/g, '');
  if (!utr) return false;
  try {
    const raw = window.localStorage.getItem(USED_UTRS_KEY);
    const list: { utr: string; orderCode: string; usedAt: string }[] = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list) && list.some((entry) => entry.utr === utr)) {
      return true;
    }
  } catch {
    // Fallback to checking order queue
  }
  return getAdminOrderQueue().some((o) => (o.utr ?? '').replace(/\D/g, '') === utr);
};

export const recordUsedUtr = (utrRaw: string, orderCode: string): void => {
  const utr = utrRaw.replace(/\D/g, '');
  if (!utr) return;
  try {
    const raw = window.localStorage.getItem(USED_UTRS_KEY);
    const list: { utr: string; orderCode: string; usedAt: string }[] = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    if (!safeList.some((entry) => entry.utr === utr)) {
      window.localStorage.setItem(
        USED_UTRS_KEY,
        JSON.stringify([{ utr, orderCode, usedAt: formatNow() }, ...safeList].slice(0, 500))
      );
    }
  } catch {
    // Ignore storage errors
  }
};

export const updateAdminOrderStatus = (
  orderCode: string,
  status: AdminOrderRequest['status'],
  failureReason?: string
): AdminOrderRequest[] => {
  const current = getAdminOrderQueue();
  const next = current.map((item) =>
    item.orderCode === orderCode
      ? {
          ...item,
          status,
          failureReason: status === 'Failed' ? failureReason?.trim() || 'Rejected by admin' : undefined,
        }
      : item
  );
  saveAdminOrderQueue(next);
  return next;
};

export const getSupportTickets = (): SupportTicket[] => {
  try {
    const raw = window.localStorage.getItem(SUPPORT_TICKETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveSupportTickets = (tickets: SupportTicket[]): void => {
  try {
    window.localStorage.setItem(SUPPORT_TICKETS_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage errors
  }
};

export const createSupportTicket = (payload: {
  userId: string;
  userName: string;
  userMobile: string;
  message: string;
}): SupportTicket => {
  const ticket: SupportTicket = {
    id: `tkt-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
    userId: payload.userId,
    userName: payload.userName,
    userMobile: payload.userMobile,
    message: payload.message.trim(),
    createdAt: formatNow(),
    status: 'Open',
  };
  const current = getSupportTickets();
  saveSupportTickets([ticket, ...current].slice(0, 100));
  return ticket;
};

export const replyToSupportTicket = (
  ticketId: string,
  reply: string,
  status: 'Replied' | 'Resolved' = 'Replied'
): SupportTicket[] => {
  const now = formatNow();
  const current = getSupportTickets();
  const next = current.map((t) =>
    t.id === ticketId
      ? {
          ...t,
          status,
          adminReply: reply.trim() || t.adminReply,
          repliedAt: now,
        }
      : t
  );
  saveSupportTickets(next);
  return next;
};

export const getAdminAdjustments = (): AdminAdjustmentRecord[] => {
  try {
    const raw = window.localStorage.getItem(ADMIN_ADJUSTMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveAdminAdjustments = (records: AdminAdjustmentRecord[]): void => {
  try {
    window.localStorage.setItem(ADMIN_ADJUSTMENTS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
};

export const getUserAccountBalance = (accountId: string): number => {
  try {
    const raw = window.localStorage.getItem(getAccountStateKey(accountId));
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { balance?: number };
    return typeof parsed.balance === 'number' && Number.isFinite(parsed.balance)
      ? round2(parsed.balance)
      : 0;
  } catch {
    return 0;
  }
};

export const deductUserAccountBalance = (payload: {
  userId: string;
  userName: string;
  userMobile: string;
  amount: number;
  reason: string;
  allowNegative: boolean;
}):
  | {
      ok: true;
      record: AdminAdjustmentRecord;
      newBalance: number;
      ledgerEntry: {
        id: string;
        timestamp: string;
        dateKey: string;
        type: string;
        detail: string;
        amount: number;
        direction: 'debit';
      };
    }
  | { ok: false; error: string } => {
  const amount = round2(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: 'Enter a valid positive amount greater than ₹0.00.' };
  }

  const reason = payload.reason.trim();
  if (!reason) {
    return { ok: false, error: 'Please enter a reason for this balance deduction.' };
  }

  const stateKey = getAccountStateKey(payload.userId);
  let parsedState: Record<string, unknown> = {};
  try {
    const raw = window.localStorage.getItem(stateKey);
    if (raw) {
      parsedState = JSON.parse(raw) as Record<string, unknown>;
    }
  } catch {
    parsedState = {};
  }

  const previousBalance =
    typeof parsedState.balance === 'number' && Number.isFinite(parsedState.balance)
      ? round2(parsedState.balance)
      : 0;

  const newBalance = round2(previousBalance - amount);
  if (!payload.allowNegative && newBalance < 0) {
    return {
      ok: false,
      error: `Cannot deduct ₹${amount.toFixed(2)} from ₹${previousBalance.toFixed(2)}. Balance cannot go negative unless explicitly allowed.`,
    };
  }

  const timestamp = formatNow();
  const dateKey = timestamp.slice(0, 10);
  const ledgerEntry = {
    id: `AD${Date.now().toString().slice(-5)}${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp,
    dateKey,
    type: 'Admin Balance Deduction',
    detail: reason,
    amount,
    direction: 'debit' as const,
  };

  const existingLedger = Array.isArray(parsedState.pointsLedger)
    ? parsedState.pointsLedger
    : [];

  try {
    window.localStorage.setItem(
      stateKey,
      JSON.stringify({
        ...parsedState,
        balance: newBalance,
        pointsLedger: [ledgerEntry, ...existingLedger.slice(0, 99)],
        lastUpdatedAt: timestamp,
      })
    );
  } catch {
    return { ok: false, error: 'Failed to save updated balance to local storage.' };
  }

  const record: AdminAdjustmentRecord = {
    id: `adj-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
    userId: payload.userId,
    userName: payload.userName,
    userMobile: payload.userMobile,
    amount,
    previousBalance,
    newBalance,
    reason,
    allowNegative: payload.allowNegative,
    timestamp,
  };

  const currentAdjustments = getAdminAdjustments();
  saveAdminAdjustments([record, ...currentAdjustments].slice(0, 120));

  return { ok: true, record, newBalance, ledgerEntry };
};

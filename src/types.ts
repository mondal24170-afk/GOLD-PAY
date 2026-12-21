export type ScreenId = 'home' | 'task' | 'earn' | 'invite' | 'me';

export type EarnTab = 'buy' | 'sell';

export type LevelId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export type SortFilter = 'exclusive' | 'lowest' | 'highest' | 'quantity';

export type ModalId =
  | null
  | 'settings'
  | 'return_policy'
  | 'refund_policy'
  | 'risk_notice'
  | 'history'
  | 'team_earnings'
  | 'tutorial'
  | 'bind_wallet'
  | 'common_problem'
  | 'online_service'
  | 'reset_password'
  | 'bind_telegram'
  | 'official_channel'
  | 'leader_channel'
  | 'sell_records'
  | 'logout';

export interface EarnOrder {
  id: string;
  tab: EarnTab;
  level: LevelId;
  amount: number;
  quantity: number;
  exclusive?: boolean;
  customReward?: number;
  isFirstTimeOffer?: boolean;
}

export interface OrderHistoryItem {
  id: string;
  tab: EarnTab;
  level: LevelId;
  amount: number;
  reward: number;
  finalAmount: number;
  timestamp: string;
  status?:
    | 'Completed'
    | 'System Check'
    | 'Locked'
    | 'Pending'
    | 'Processing'
    | 'Approved'
    | 'Payment Success'
    | 'Failed';
  orderCode?: string;
  utr?: string;
  methodName?: string;
  failureReason?: string;
}

export interface PointsLedgerEntry {
  id: string;
  timestamp: string; // YYYY-MM-DD HH:mm
  dateKey: string; // YYYY-MM-DD
  type: string;
  detail: string;
  amount: number;
  direction: 'credit' | 'debit';
}

export interface DailyArchiveEntry {
  date: string; // YYYY-MM-DD
  buyQuantity: number;
  buyAmount: number;
  sellToday: number;
  totalRevenue: number;
  rebatesEarned: number;
  teamMembers?: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  tag: string;
  limit: string;
  status: string;
  accent: string;
  shortCode: string;
}

export interface PaymentSession {
  order: EarnOrder;
  orderId: string;
  selectedMethod: PaymentMethod | null;
  receiverName: string;
  receiverAccount: string;
  upiId: string;
  step: 'wallet' | 'tasks';
  progressStep: 'info' | 'verifying' | 'success' | 'check';
  locked: boolean;
  submittedUtr?: string;
  screenshotName?: string;
}

export type TaskConditionKey = 'free_welcome' | 'orders_completed';

export interface TaskItem {
  id: string;
  title: string;
  subtitle: string;
  reward: number;
  conditionKey: TaskConditionKey;
  targetCount: number;
  claimed: boolean;
}

export interface TeamTier {
  level: 1 | 2 | 3;
  rate: number;
  members: number;
  activeMembers: number;
  earnings: number;
}

export interface RebateFeedItem {
  id: string;
  level: 1 | 2 | 3;
  rate: number;
  memberUid: string;
  orderAmount: number;
  rebateAmount: number;
  timestamp: string;
}

export interface ReferralRecord {
  id: string;
  uid: string;
  maskedMobile: string;
  joinedAt: string;
  status: 'Signed Up' | 'Installed' | 'Active';
  ordersCompleted: number;
  level: 1 | 2 | 3;
}

export interface SellerWallet {
  id: string;
  methodId: string;
  methodName: string;
  upiId: string;
  qrLabel: string;
  qrPreviewUrl?: string;
  status: 'Normal' | 'Paused';
  isPrimary: boolean;
  acceptingOrders: boolean;
  addedAt: number; // ms epoch for 10-day auto-expiry
  createdAt: string;
}

export interface AppState {
  lastResetDate: string; // YYYY-MM-DD for 24h auto-reset
  boostResetDate: string; // YYYY-MM-DD for daily boost reset
  loggedOut: boolean;
  balance: number;
  buyQuantity: number;
  buyAmount: number;
  sellToday: number;
  sellCount: number;
  totalRevenue: number;
  shareCount: number;
  rebateCount: number;
  rebateTotal: number;
  teamAdditionsToday: number;
  milestoneOrdersCompleted: number;
  referralMilestoneClaimed: boolean;
  referrals: ReferralRecord[];
  firstTimeOfferUsed: boolean;
  hasPlacedQualifyingOrder: boolean;
  teamTiers: TeamTier[];
  rebateFeed: RebateFeedItem[];
  tasks: TaskItem[];
  orderHistory: OrderHistoryItem[];
  pointsLedger: PointsLedgerEntry[];
  dailyArchives: DailyArchiveEntry[];
  sellerWallets: SellerWallet[];
  expiredWalletNotice: boolean;
  boostsUsedToday: number;
  bonusBoostEarnedToday: boolean;
  sellBoostEndsAt: number | null;
  walletBound: boolean;
  walletAddress: string;
  walletApp: string;
  telegramBound: boolean;
  telegramHandle: string;
  lastUpdatedAt: string;
}

export interface AdminOrderRequest {
  id: string;
  orderCode: string;
  userId: string;
  userName: string;
  userMobile: string;
  tab: EarnTab;
  level: LevelId;
  amount: number;
  reward: number;
  finalAmount: number;
  utr?: string;
  methodName?: string;
  timestamp: string;
  status: 'Pending' | 'Processing' | 'Approved' | 'Failed';
  failureReason?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'Replied' | 'Resolved';
  adminReply?: string;
  repliedAt?: string;
}

export interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  tone: 'gold' | 'blue' | 'crimson';
}

import { EarnOrder, PaymentMethod, SellerWallet, TaskItem, TeamTier } from '../types';

export const ASSETS = {
  heroShare: '/src/assets/images/hero_share_banner_1797773302527.jpg',
  goldCoin: '/src/assets/images/gold_rupee_coin_1797773288626.jpg',
  teamEmblem: '/src/assets/images/team_rebate_emblem_1797773290107.jpg',
  tutorialThumb: '/src/assets/images/tutorial_video_thumb_1797773291572.jpg',
  profileAvatar: '/src/assets/images/profile_avatar_3d_1797773291607.jpg',
} as const;

export const RETURN_RATE = 0.12;

/**
 * Computes order reward:
 * - Standard 12% commission on all order amounts (e.g. ₹120 on ₹1,000)
 */
export const calculateReturn = (amount: number) => {
  const reward = Math.round(amount * RETURN_RATE * 100) / 100;
  const finalAmount = Math.round((amount + reward) * 100) / 100;
  return { reward, finalAmount };
};

export const getRewardRateLabel = (_amount: number): string => '12%';

export const FIRST_TIME_OFFER_ID = 'first-time-welcome-1000';
export const FIRST_TIME_OFFER_REWARD = 201;

export const FIRST_TIME_OFFER_ORDER: EarnOrder = {
  id: FIRST_TIME_OFFER_ID,
  tab: 'buy',
  level: 'L1',
  amount: 1000,
  quantity: 1,
  exclusive: true,
  customReward: FIRST_TIME_OFFER_REWARD,
  isFirstTimeOffer: true,
};

export const getOrderRewardDetails = (order: Pick<EarnOrder, 'amount' | 'customReward' | 'isFirstTimeOffer'>) => {
  if (typeof order.customReward === 'number') {
    const reward = Math.round(order.customReward * 100) / 100;
    const finalAmount = Math.round((order.amount + reward) * 100) / 100;
    const pct = order.amount > 0 ? ((reward / order.amount) * 100).toFixed(1) : '0';
    return {
      reward,
      finalAmount,
      rateLabel: order.isFirstTimeOffer ? `${pct}% Welcome` : `${pct}%`,
    };
  }
  const { reward, finalAmount } = calculateReturn(order.amount);
  return {
    reward,
    finalAmount,
    rateLabel: getRewardRateLabel(order.amount),
  };
};

export const formatINR = (value: number, decimals = 2): string =>
  value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const formatCompactINR = (value: number): string => {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)}K`;
  }
  return formatINR(value, 2);
};

export const getTodayDateKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatLedgerTimestamp = (date = new Date()): { timestamp: string; dateKey: string } => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const dateKey = `${y}-${m}-${d}`;
  return { timestamp: `${dateKey} ${hh}:${mm}`, dateKey };
};

export const APP_DOWNLOAD_URL =
  'https://github.com/mondal24170-afk/GOLD-PAY/releases/download/v1.0/GOLD.PAY.apk';
export const DEFAULT_INVITE_CODE = 'GP3D-GOLD99';

export const USER_PROFILE = {
  maskedMobile: '91****3643',
  uid: '2yd2aAoc8',
  referralCode: DEFAULT_INVITE_CODE,
  referralLink: APP_DOWNLOAD_URL,
} as const;

export const EARN_ORDERS: EarnOrder[] = [
  // BUY - L1
  { id: 'buy-l1-101', tab: 'buy', level: 'L1', amount: 101.0, quantity: 14, exclusive: true },
  { id: 'buy-l1-110', tab: 'buy', level: 'L1', amount: 110.0, quantity: 19, exclusive: true },
  { id: 'buy-l1-130', tab: 'buy', level: 'L1', amount: 130.0, quantity: 11 },
  { id: 'buy-l1-140', tab: 'buy', level: 'L1', amount: 140.0, quantity: 8, exclusive: true },
  { id: 'buy-l1-146', tab: 'buy', level: 'L1', amount: 146.0, quantity: 6 },
  { id: 'buy-l1-197', tab: 'buy', level: 'L1', amount: 197.0, quantity: 4, exclusive: true },
  { id: 'buy-l1-1000', tab: 'buy', level: 'L1', amount: 1000.0, quantity: 5, exclusive: true },

  // BUY - L2..L5
  { id: 'buy-l2-250', tab: 'buy', level: 'L2', amount: 250.0, quantity: 12, exclusive: true },
  { id: 'buy-l2-320', tab: 'buy', level: 'L2', amount: 320.0, quantity: 9 },
  { id: 'buy-l2-480', tab: 'buy', level: 'L2', amount: 480.0, quantity: 5, exclusive: true },
  { id: 'buy-l3-600', tab: 'buy', level: 'L3', amount: 600.0, quantity: 7, exclusive: true },
  { id: 'buy-l3-850', tab: 'buy', level: 'L3', amount: 850.0, quantity: 4 },
  { id: 'buy-l3-1000', tab: 'buy', level: 'L3', amount: 1000.0, quantity: 3, exclusive: true },
  { id: 'buy-l4-1200', tab: 'buy', level: 'L4', amount: 1200.0, quantity: 6, exclusive: true },
  { id: 'buy-l4-1650', tab: 'buy', level: 'L4', amount: 1650.0, quantity: 3 },
  // BUY - L5
  { id: 'buy-l5-2500', tab: 'buy', level: 'L5', amount: 2500.0, quantity: 5, exclusive: true },
  { id: 'buy-l5-4000', tab: 'buy', level: 'L5', amount: 4000.0, quantity: 2, exclusive: true },

  // SELL - L1..L5 (retained for history compatibility)
  { id: 'sell-l1-200', tab: 'sell', level: 'L1', amount: 200.0, quantity: 18, exclusive: true },
  { id: 'sell-l1-350', tab: 'sell', level: 'L1', amount: 350.0, quantity: 12 },
  { id: 'sell-l1-500', tab: 'sell', level: 'L1', amount: 500.0, quantity: 9, exclusive: true },
  { id: 'sell-l2-800', tab: 'sell', level: 'L2', amount: 800.0, quantity: 6, exclusive: true },
  { id: 'sell-l3-1000', tab: 'sell', level: 'L3', amount: 1000.0, quantity: 5, exclusive: true },
  { id: 'sell-l4-2200', tab: 'sell', level: 'L4', amount: 2200.0, quantity: 4 },
  { id: 'sell-l5-3800', tab: 'sell', level: 'L5', amount: 3800.0, quantity: 2, exclusive: true },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task-free-welcome-10',
    title: 'Free Welcome Bonus',
    subtitle: 'One-time ₹10 free reward for new users — disappears after claim',
    reward: 10.0,
    conditionKey: 'free_welcome',
    targetCount: 1,
    claimed: false,
  },
  {
    id: 'task-order-1',
    title: 'Complete 1 Order',
    subtitle: 'Finish and submit any real Buy or Sell order',
    reward: 15.0,
    conditionKey: 'orders_completed',
    targetCount: 1,
    claimed: false,
  },
  {
    id: 'task-order-2',
    title: 'Complete 2 Orders',
    subtitle: 'Complete 2 real payment orders in the Earn tab',
    reward: 35.0,
    conditionKey: 'orders_completed',
    targetCount: 2,
    claimed: false,
  },
  {
    id: 'task-order-5',
    title: 'Complete 5 Orders',
    subtitle: 'Complete 5 real payment orders to unlock this bonus',
    reward: 75.0,
    conditionKey: 'orders_completed',
    targetCount: 5,
    claimed: false,
  },
];

export const ZERO_TEAM_TIERS: TeamTier[] = [
  { level: 1, rate: 10, members: 0, activeMembers: 0, earnings: 0 },
  { level: 2, rate: 5, members: 0, activeMembers: 0, earnings: 0 },
  { level: 3, rate: 2, members: 0, activeMembers: 0, earnings: 0 },
];

export const FAQ_ITEMS = [
  {
    q: 'How are order rewards calculated?',
    a: 'All Buy and Sell orders calculate a 12% commission automatically (for example, ₹120.00 reward on a ₹1,000.00 order).',
  },
  {
    q: 'When do daily stats reset?',
    a: 'Home statistics and daily reward totals roll over automatically every 24 hours based on your local calendar date, archiving the previous day into history.',
  },
  {
    q: 'How do Task rewards unlock?',
    a: 'New users get one ₹10 free welcome claim. Every other task stays locked at 0 until you complete real payment orders in the Earn tab.',
  },
  {
    q: 'Where can I audit every credit and debit?',
    a: 'Open Me → Points Details to search and filter every timestamped ledger entry (+ credits and - debits/withholdings).',
  },
];

export const TUTORIAL_STEPS = [
  {
    step: '01',
    title: 'Select an Order on Earn',
    desc: 'Tap the center 3D gold rupee coin, pick Buy or Sell, and click Receive on any offer.',
  },
  {
    step: '02',
    title: 'Complete the 2-Step Checkout',
    desc: 'Choose a payment wallet, complete the UPI step, and upload your screenshot with optional UTR.',
  },
  {
    step: '03',
    title: 'Unlock Real Order Tasks',
    desc: 'Claim your one-time ₹10 welcome reward, then complete real orders to unlock bonus tasks.',
  },
  {
    step: '04',
    title: 'Audit Every Point in Real Time',
    desc: 'Open Me → Points Details to search and filter timestamped + credits and - debits.',
  },
];

export const POLICY_COPY = {
  returnPolicy: {
    title: 'Return Policy',
    body: [
      'GoldPay 3D operates strictly as an interactive educational simulation running locally in your browser via localStorage.',
      'All order reward figures (12% commission on order values, e.g. ₹120 on ₹1,000) represent simulated digital reward points with no real-world monetary value.',
      'Reward credits post to your local Points Details ledger immediately upon submitting simulated proof and reset cleanly during each 24-hour rollover cycle.',
    ],
  },
  refundPolicy: {
    title: 'Refund & Cancellation Policy',
    body: [
      'You may cancel any active simulated order before screenshot submission using the [Cancel order] action on the Payment Tasks screen.',
      'Orders marked with [Lock order] are recorded as withholding entries (-) in Points Details pending simulated review by Online Service.',
      'Because this application does not process real bank transfers or financial custody, no real-currency refunds apply.',
    ],
  },
  riskNotice: {
    title: 'Risk & Compliance Notice',
    body: [
      'This application is an educational UI/state simulation built for demonstration and learning purposes only. It is not a regulated bank, exchange, payment aggregator, or investment platform.',
      'Never send real funds through unverified third-party UPI links. Do not enter real banking passwords, card numbers, or sensitive personal identification.',
      'All balances, statistics, team rebates, and ledger records are stored exclusively in your browser localStorage and may be cleared anytime via Logout.',
    ],
  },
} as const;

export const RECEIVER_UPI_ID = '6296093643@nyes';
export const DEFAULT_RECEIVER_NAME = 'Rajesh Mondal';

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'paytm',
    name: 'Paytm',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Fast',
    accent: 'from-[#38BDF8]/30 to-[#0369A1]/15 text-[#7DD3FC] border-[#38BDF8]/35',
    shortCode: 'PT',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Online',
    accent: 'from-[#F5B942]/30 to-[#9A5B0B]/15 text-[#FFD372] border-[#F5B942]/35',
    shortCode: 'PP',
  },
  {
    id: 'mobikwik',
    name: 'Mobikwik',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Online',
    accent: 'from-[#38BDF8]/25 to-[#1E3A8A]/20 text-[#38BDF8] border-[#38BDF8]/30',
    shortCode: 'MK',
  },
  {
    id: 'freecharge',
    name: 'FreeCharge',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Active',
    accent: 'from-[#EF4444]/30 to-[#991B1B]/15 text-[#FCA5A5] border-[#EF4444]/35',
    shortCode: 'FC',
  },
  {
    id: 'navi',
    name: 'Navi UPI',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Instant',
    accent: 'from-[#F5B942]/28 to-[#0E7490]/18 text-[#FDE68A] border-[#F5B942]/30',
    shortCode: 'NV',
  },
  {
    id: 'fampay',
    name: 'FamPay / Fam UPI',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Online',
    accent: 'from-[#F5B942]/35 to-[#B45309]/15 text-[#FFD778] border-[#F5B942]/40',
    shortCode: 'FM',
  },
  {
    id: 'gpay',
    name: 'Google Pay / GPay',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Fast',
    accent: 'from-[#38BDF8]/32 to-[#F5B942]/15 text-[#BAE6FD] border-[#38BDF8]/40',
    shortCode: 'GP',
  },
  {
    id: 'card',
    name: 'Debit / Credit Card',
    tag: 'Buy',
    limit: '₹100 - ₹50,000',
    status: 'Online',
    accent: 'from-[#EF4444]/28 to-[#F5B942]/15 text-[#FCA5A5] border-[#EF4444]/30',
    shortCode: 'DC',
  },
];

export const generateOrderId = (): string => {
  let digits = '21';
  for (let i = 0; i < 17; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return digits;
};

export const generateMaskedAccount = (): string => {
  const last4 = Math.floor(1000 + Math.random() * 9000).toString();
  return `********${last4}`;
};

export const generateLedgerId = (prefix = 'PT'): string => {
  const tail = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}${Date.now().toString().slice(-5)}${tail}`;
};

export const pickRandomReceiverName = (): string => DEFAULT_RECEIVER_NAME;

export const formatCountdown = (totalSeconds: number): string => {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const WALLET_EXPIRY_MS = 10 * 24 * 60 * 60 * 1000; // 10 days
export const BOOST_BASE_DAILY_USES = 1;
export const BOOST_BONUS_THRESHOLD = 3000;
export const SELL_BOOST_DURATION_MS = 5 * 60 * 1000; // 5 min boost
export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export const DEFAULT_SELLER_WALLETS: SellerWallet[] = [];

export interface PromoSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  accent: 'gold' | 'blue' | 'crimson';
}

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'highlight-kalicharan',
    tag: 'HIGHLIGHT',
    title: 'Kalicharan Datt',
    subtitle: '12% Commission · Official Featured Highlight',
    accent: 'gold',
  },
  {
    id: 'first-time-201',
    tag: '1ST ORDER ONLY',
    title: 'First-Time Offer: ₹1,000 → ₹201',
    subtitle: 'Brand-new users earn ₹201 income on their first ₹1,000 order — tap to claim',
    accent: 'crimson',
  },
  {
    id: 'p1',
    tag: 'HOT RATE',
    title: '12% Commission app',
    subtitle: '₹120 reward credited on every ₹1,000 order (12% return)',
    accent: 'gold',
  },
  {
    id: 'p2',
    tag: 'EXPRESS',
    title: 'Sabse fast withdrawal app',
    subtitle: 'Priority automatic payout routing straight to your UPI',
    accent: 'blue',
  },
  {
    id: 'p3',
    tag: 'PROTECTED',
    title: 'Full security app',
    subtitle: 'Local-first state protection with timestamped UTR audits',
    accent: 'crimson',
  },
  {
    id: 'p4',
    tag: 'TRANSPARENT',
    title: 'Zero Hidden Fees',
    subtitle: 'Exact net & reward math visible before every confirmation',
    accent: 'gold',
  },
  {
    id: 'p5',
    tag: 'SCAN & LINK',
    title: 'Instant QR Verify',
    subtitle: 'Upload QR or launch camera preview in two quick steps',
    accent: 'blue',
  },
  {
    id: 'p6',
    tag: 'AUTO ROLLOVER',
    title: '24h Auto Reset',
    subtitle: 'Clean daily cycles with previous-day history archived',
    accent: 'gold',
  },
  {
    id: 'p7',
    tag: '3-TIER TEAM',
    title: 'Level Rebates',
    subtitle: 'Earn 10% L1, 5% L2, and 2% L3 referral commissions',
    accent: 'blue',
  },
  {
    id: 'p8',
    tag: 'CONTROL',
    title: 'Pause Anytime',
    subtitle: 'Toggle wallet order intake on or off in one tap',
    accent: 'crimson',
  },
  {
    id: 'p9',
    tag: 'QUEUE BOOST',
    title: 'Sell Faster Boost',
    subtitle: 'Activate countdown boost for priority receipt matching',
    accent: 'gold',
  },
  {
    id: 'p10',
    tag: 'REAL-TIME',
    title: 'Live Ledger Audit',
    subtitle: 'Search & date-filter every + credit and - debit record',
    accent: 'blue',
  },
  {
    id: 'p11',
    tag: 'MULTI-WALLET',
    title: '8 UPI & Card Rails',
    subtitle: 'Paytm, PhonePe, GPay, Navi, FamPay, Mobikwik & more',
    accent: 'gold',
  },
  {
    id: 'p12',
    tag: 'ALWAYS ON',
    title: 'One-Tap Support',
    subtitle: 'Instant help desk ready for locked orders and UTR checks',
    accent: 'crimson',
  },
];


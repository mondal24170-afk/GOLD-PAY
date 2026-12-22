import { useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Settings } from 'lucide-react';
import { AdminPanelModal } from './components/admin/AdminPanelModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingScreen } from './components/auth/OnboardingScreen';
import { PinLockScreen } from './components/auth/PinLockScreen';
import { BottomNav } from './components/BottomNav';
import { FirstTimeOfferModal } from './components/FirstTimeOfferModal';
import {
  FraudAwarenessOverlay,
  RedHighlightTopBanner,
} from './components/FraudAwarenessOverlay';
import { Overlays } from './components/Overlays';
import { PromoCarousel3D } from './components/PromoCarousel3D';
import { EarnScreen } from './components/screens/EarnScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { InviteScreen } from './components/screens/InviteScreen';
import { MeScreen } from './components/screens/MeScreen';
import { PaymentTasksScreen } from './components/screens/PaymentTasksScreen';
import { PaymentWalletScreen } from './components/screens/PaymentWalletScreen';
import { PointsDetailsScreen } from './components/screens/PointsDetailsScreen';
import { TaskScreen } from './components/screens/TaskScreen';
import { ToastHost } from './components/ToastHost';
import {
  ASSETS,
  DEFAULT_RECEIVER_NAME,
  FIRST_TIME_OFFER_ORDER,
  generateMaskedAccount,
  generateOrderId,
  RECEIVER_UPI_ID,
} from './data/mockData';
import { isFirstTimeOfferEligible, useAppState } from './hooks/useAppState';
import { EarnOrder, ModalId, PaymentMethod, PaymentSession, ScreenId } from './types';
import {
  ADMIN_ACCOUNT_ID,
  clearStoredSession,
  getActiveAccountFromSession,
  isOnboardingCompleted,
  markOnboardingCompleted,
  RegisteredAccount,
  toActiveUserProfile,
  updateAccountPassword,
} from './utils/authStorage';
import { recordHiddenAdminLogin } from './utils/adminLedger';

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => isOnboardingCompleted());
  const [activeAccount, setActiveAccount] = useState<RegisteredAccount | null>(() =>
    getActiveAccountFromSession()
  );
  // Always require 4-digit PIN when reopening/refreshing with an active session
  const [isPinUnlocked, setIsPinUnlocked] = useState<boolean>(false);

  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [paymentSession, setPaymentSession] = useState<PaymentSession | null>(null);
  const [showPointsDetails, setShowPointsDetails] = useState(false);
  const [firstTimeOfferOpen, setFirstTimeOfferOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminAutoUnlocked, setAdminAutoUnlocked] = useState(false);
  const [safetyOverlayOpen, setSafetyOverlayOpen] = useState(true);

  const userProfile = useMemo(
    () => (activeAccount ? toActiveUserProfile(activeAccount) : undefined),
    [activeAccount]
  );

  const {
    state,
    activeTasks,
    pendingTaskCount,
    toasts,
    showToast,
    dismissToast,
    receiveOrder,
    completeVerifiedOrder,
    resetAccountState,
    applyAdminOrderDecision,
    syncExternalBalanceUpdate,
    refreshBalance,
    recordShareInvite,
    claimTask,
    claimReferralMilestone,
    addSellerWallet,
    dismissExpiredWalletNotice,
    toggleSellerWalletPause,
    setPrimarySellerWallet,
    updateSellerWalletUpi,
    removeSellerWallet,
    activateSellFaster,
    bindWallet,
    bindTelegram,
    resetPasswordDemo,
    logout,
    loginBack,
  } = useAppState(activeAccount?.id);

  const isSubViewOpen = Boolean(paymentSession) || showPointsDetails;
  const firstTimeEligible = isFirstTimeOfferEligible(state);

  const handleNavigate = (screen: ScreenId) => {
    setPaymentSession(null);
    setShowPointsDetails(false);
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartOrderPayment = (order: EarnOrder) => {
    setShowPointsDetails(false);
    setPaymentSession({
      order,
      orderId: generateOrderId(),
      selectedMethod: null,
      receiverName: DEFAULT_RECEIVER_NAME,
      receiverAccount: generateMaskedAccount(),
      upiId: RECEIVER_UPI_ID,
      step: 'wallet',
      progressStep: 'info',
      locked: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setPaymentSession((prev) => (prev ? { ...prev, selectedMethod: method } : prev));
  };

  const handleProceedToPaymentTasks = () => {
    setPaymentSession((prev) => (prev && prev.selectedMethod ? { ...prev, step: 'tasks' } : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelOrder = () => {
    setPaymentSession(null);
    setActiveScreen('earn');
    showToast('Order Cancelled', 'Returned to the Earn order list.', 'crimson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLockOrder = () => {
    if (!paymentSession) return;
    if (paymentSession.locked) {
      setActiveModal('online_service');
      return;
    }
    setPaymentSession((prev) => (prev ? { ...prev, locked: true } : prev));
    receiveOrder(paymentSession.order, {
      status: 'Locked',
      orderCode: paymentSession.orderId,
      methodName: paymentSession.selectedMethod?.name,
    });
  };

  const handleVerifyStart = (utr: string, fileName: string) => {
    setPaymentSession((prev) =>
      prev
        ? {
            ...prev,
            progressStep: 'verifying',
            submittedUtr: utr,
            screenshotName: fileName,
          }
        : prev
    );
  };

  const handleVerifyComplete = (utr: string, fileName: string) => {
    if (!paymentSession) return;
    completeVerifiedOrder(paymentSession.order, {
      orderCode: paymentSession.orderId,
      utr,
      methodName: paymentSession.selectedMethod?.name,
      receiverName: paymentSession.receiverName,
      userMeta: activeAccount
        ? {
            userId: activeAccount.id,
            userName: activeAccount.name,
            userMobile: activeAccount.mobile,
          }
        : undefined,
    });
    setPaymentSession((prev) =>
      prev
        ? {
            ...prev,
            progressStep: 'success',
            submittedUtr: utr,
            screenshotName: fileName,
          }
        : prev
    );
  };

  const handleLockApp = () => {
    setActiveModal(null);
    setPaymentSession(null);
    setShowPointsDetails(false);
    setIsPinUnlocked(false);
    showToast('App Locked', 'Enter your 4-digit PIN to resume.', 'gold');
  };

  const handleFullLogout = () => {
    clearStoredSession();
    setActiveAccount(null);
    setIsPinUnlocked(false);
    setAdminPanelOpen(false);
    setAdminAutoUnlocked(false);
    setPaymentSession(null);
    setShowPointsDetails(false);
    setActiveModal(null);
    setActiveScreen('home');
    showToast('Signed Out', 'Log in with your registered mobile and password.', 'crimson');
  };

  const handleResetPassword = async (oldPass: string, newPass: string): Promise<boolean> => {
    if (!activeAccount) {
      resetPasswordDemo();
      return true;
    }
    const res = await updateAccountPassword(activeAccount.id, oldPass, newPass);
    if (!res.ok) {
      showToast('Password Update Failed', res.error, 'crimson');
      return false;
    }
    setActiveAccount(res.account);
    showToast('Password Updated', 'Your local account password has been updated.', 'blue');
    return true;
  };

  // Gate 1: First-open 3D Onboarding Slides
  if (!onboardingDone && !activeAccount) {
    return (
      <MotionConfig reducedMotion="user">
        <ToastHost toasts={toasts} onDismiss={dismissToast} />
        <OnboardingScreen
          onComplete={() => {
            markOnboardingCompleted();
            setOnboardingDone(true);
          }}
        />
        <FraudAwarenessOverlay
          open={safetyOverlayOpen}
          onContinue={() => setSafetyOverlayOpen(false)}
        />
      </MotionConfig>
    );
  }

  // Gate 2: Register & Login Auth Screen (zero fake pre-registered users)
  if (!activeAccount) {
    return (
      <MotionConfig reducedMotion="user">
        <ToastHost toasts={toasts} onDismiss={dismissToast} />
        <AuthScreen
          onRegistered={(account) => {
            markOnboardingCompleted();
            setOnboardingDone(true);
            resetAccountState(account.id);
            setActiveAccount(account);
            setIsPinUnlocked(true);
            setActiveScreen('home');
            showToast(
              `Welcome, ${account.name}!`,
              `Starting balance ₹0.00 · Invite Code: ${account.inviteCode}`,
              'gold'
            );
          }}
          onLoggedIn={(account, isAdmin) => {
            setActiveAccount(account);
            setIsPinUnlocked(false); // Require 4-digit PIN after Login
            showToast(
              isAdmin ? 'Admin Password Verified' : 'Password Verified',
              'Enter your 4-digit Security PIN.',
              isAdmin ? 'gold' : 'blue'
            );
          }}
        />
        <FraudAwarenessOverlay
          open={safetyOverlayOpen}
          onContinue={() => setSafetyOverlayOpen(false)}
        />
      </MotionConfig>
    );
  }

  // Gate 3: 4-Digit Security PIN Lock Screen
  if (!isPinUnlocked) {
    return (
      <MotionConfig reducedMotion="user">
        <ToastHost toasts={toasts} onDismiss={dismissToast} />
        <PinLockScreen
          account={activeAccount}
          onUnlock={() => {
            setIsPinUnlocked(true);
            if (state.loggedOut) {
              loginBack();
            }
            if (activeAccount.id === ADMIN_ACCOUNT_ID) {
              recordHiddenAdminLogin();
              setAdminAutoUnlocked(true);
              setAdminPanelOpen(true);
              showToast('Admin Console Unlocked', 'Signed in directly to Admin Panel.', 'gold');
            } else {
              showToast('Unlocked', `Welcome back, ${activeAccount.name}`, 'gold');
            }
          }}
          onSwitchAccount={handleFullLogout}
        />
        <FraudAwarenessOverlay
          open={safetyOverlayOpen}
          onContinue={() => setSafetyOverlayOpen(false)}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0B0D14] text-slate-100">
        {/* Subtle ambient 3D lighting pools */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-24 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-[#F5B942]/10 blur-[110px]" />
          <div className="absolute top-[36%] -right-24 h-64 w-64 rounded-full bg-[#38BDF8]/8 blur-[100px]" />
          <div className="absolute bottom-[14%] -left-24 h-60 w-60 rounded-full bg-[#EF4444]/8 blur-[100px]" />
        </div>

        {/* Sticky Minimal Top App Header: Brand + Settings button */}
        <header className="sticky top-0 z-30 border-b border-white/6 bg-[#0B0D14]/82 backdrop-blur-2xl">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex shrink-0 items-center gap-2.5 rounded-xl whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <span className="h-8 w-8 overflow-hidden rounded-full border border-[#F5B942]/55 bg-[#0B0D14] shadow-[0_0_16px_rgba(245,185,66,0.35)]">
                <img
                  src={ASSETS.goldCoin}
                  alt="GoldPay 3D logo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-115 object-cover"
                />
              </span>
              <span className="font-display metallic-gold-text text-xl font-extrabold tracking-tight">
                GoldPay 3D
              </span>
            </button>

            {/* Clean Settings button replacing Demo Mode pill */}
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              aria-label="Open Settings"
              className="glass-3d-raised inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors hover:border-[#F5B942]/45 hover:text-[#FFD372] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <Settings className="h-4 w-4 text-[#F5B942]" />
              <span>Settings</span>
            </button>
          </div>
        </header>

        {/* Main Viewport Content */}
        <main
          className={`relative z-10 mx-auto max-w-5xl px-4 pt-4 sm:px-6 lg:pt-5 ${
            isSubViewOpen ? 'pb-10' : 'pb-32'
          }`}
        >
          {/* Top Pure-Red Highlighted Photo Banner — runs at the top once the notice is closed */}
          {!safetyOverlayOpen && !isSubViewOpen && !activeModal && (
            <RedHighlightTopBanner
              onOpenNotice={() => setSafetyOverlayOpen(true)}
              compact={activeScreen !== 'home'}
            />
          )}

          {/* Top Rotating 3D Ad/Poster Border Carousel — strictly Home & Me only */}
          {!isSubViewOpen && !activeModal && (activeScreen === 'home' || activeScreen === 'me') && (
            <PromoCarousel3D
              showFirstTimeOffer={firstTimeEligible}
              onOpenFirstTimeOffer={() => setFirstTimeOfferOpen(true)}
            />
          )}

          <AnimatePresence mode="wait">
            {showPointsDetails ? (
              <motion.div
                key="points-details"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <PointsDetailsScreen
                  entries={state.pointsLedger}
                  balance={state.balance}
                  lastResetDate={state.lastResetDate}
                  onBack={() => setShowPointsDetails(false)}
                />
              </motion.div>
            ) : paymentSession ? (
              <motion.div
                key={`payment-${paymentSession.step}-${paymentSession.orderId}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {paymentSession.step === 'wallet' ? (
                  <PaymentWalletScreen
                    order={paymentSession.order}
                    selectedMethod={paymentSession.selectedMethod}
                    onSelectMethod={handleSelectPaymentMethod}
                    onBack={() => {
                      setPaymentSession(null);
                      setActiveScreen('earn');
                    }}
                    onProceedPay={handleProceedToPaymentTasks}
                  />
                ) : (
                  <PaymentTasksScreen
                    session={paymentSession}
                    onBack={() =>
                      setPaymentSession((prev) => (prev ? { ...prev, step: 'wallet' } : prev))
                    }
                    onCancelOrder={handleCancelOrder}
                    onLockOrder={handleLockOrder}
                    onVerifyStart={handleVerifyStart}
                    onVerifyComplete={handleVerifyComplete}
                    onGoHome={() => handleNavigate('home')}
                    onOpenSupport={() => setActiveModal('online_service')}
                    onToast={showToast}
                  />
                )}
              </motion.div>
            ) : (
              <motion.div
                key={activeScreen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeScreen === 'home' && (
                  <HomeScreen
                    state={state}
                    onNavigate={handleNavigate}
                    onOpenModal={setActiveModal}
                  />
                )}
                {activeScreen === 'task' && (
                  <TaskScreen
                    state={state}
                    activeTasks={activeTasks}
                    onClaimTask={claimTask}
                  />
                )}
                {activeScreen === 'earn' && (
                  <EarnScreen
                    state={state}
                    onReceiveOrder={handleStartOrderPayment}
                    onOpenFirstTimeOffer={() => setFirstTimeOfferOpen(true)}
                    onOpenModal={setActiveModal}
                    onAddWallet={addSellerWallet}
                    onDismissExpiredNotice={dismissExpiredWalletNotice}
                    onToggleWalletPause={toggleSellerWalletPause}
                    onSetPrimaryWallet={setPrimarySellerWallet}
                    onUpdateWalletUpi={updateSellerWalletUpi}
                    onRemoveWallet={removeSellerWallet}
                    onActivateSellFaster={activateSellFaster}
                    onToast={showToast}
                  />
                )}
                {activeScreen === 'invite' && (
                  <InviteScreen
                    state={state}
                    userProfile={userProfile}
                    onShareInvite={recordShareInvite}
                    onClaimReferralMilestone={claimReferralMilestone}
                    onToast={showToast}
                  />
                )}
                {activeScreen === 'me' && (
                  <MeScreen
                    state={state}
                    userProfile={userProfile}
                    onRefreshBalance={refreshBalance}
                    onOpenPointsDetails={() => {
                      setShowPointsDetails(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenModal={setActiveModal}
                    onOpenAdmin={() => {
                      setAdminAutoUnlocked(activeAccount.id === ADMIN_ACCOUNT_ID);
                      setAdminPanelOpen(true);
                    }}
                    onToast={showToast}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Toast Notifications */}
        <ToastHost toasts={toasts} onDismiss={dismissToast} />

        {/* Fixed 5-Slot Bottom Navigation + Floating Support Button */}
        {!isSubViewOpen && (
          <BottomNav
            activeScreen={activeScreen}
            pendingTaskCount={pendingTaskCount}
            onNavigate={handleNavigate}
            onOpenSupport={() => setActiveModal('online_service')}
          />
        )}

        {/* Interactive Bottom-Sheet Modals */}
        <Overlays
          activeModal={activeModal}
          state={state}
          userProfile={userProfile}
          onClose={() => setActiveModal(null)}
          onOpenModal={setActiveModal}
          onOpenAdmin={() => {
            setAdminAutoUnlocked(activeAccount.id === ADMIN_ACCOUNT_ID);
            setAdminPanelOpen(true);
          }}
          onBindWallet={bindWallet}
          onBindTelegram={bindTelegram}
          onResetPassword={handleResetPassword}
          onLockApp={handleLockApp}
          onLogout={handleFullLogout}
          onToast={showToast}
        />
        {/* Protected Admin Panel Modal */}
        <AdminPanelModal
          open={adminPanelOpen}
          initialUnlocked={adminAutoUnlocked}
          onClose={() => {
            setAdminPanelOpen(false);
            setAdminAutoUnlocked(false);
          }}
          activeUserId={activeAccount?.id}
          activeUserBalance={state.balance}
          onOrderDecision={applyAdminOrderDecision}
          onUserBalanceAdjusted={syncExternalBalanceUpdate}
          onToast={showToast}
        />
        {/* First-Time Welcome Offer Modal (₹1,000 -> ₹201 income, strictly one-time) */}
        <FirstTimeOfferModal
          open={firstTimeOfferOpen && firstTimeEligible}
          onClose={() => setFirstTimeOfferOpen(false)}
          onAcceptOffer={() => {
            setFirstTimeOfferOpen(false);
            handleStartOrderPayment(FIRST_TIME_OFFER_ORDER);
          }}
        />
        {/* Pre-App-Entry Fraud Awareness Splash Overlay */}
        <FraudAwarenessOverlay
          open={safetyOverlayOpen}
          onContinue={() => setSafetyOverlayOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

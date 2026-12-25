import React, { useEffect, useState } from 'react';
import { CreateRequestModal } from './components/CreateRequestModal';
import { DealDetailModal } from './components/DealDetailModal';
import { Footer } from './components/Footer';
import { JoinPoolModal } from './components/JoinPoolModal';
import { Navbar } from './components/Navbar';
import { PlaceBidModal } from './components/PlaceBidModal';
import { SellerListDealModal } from './components/SellerListDealModal';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { ActivityPage } from './pages/ActivityPage';
import { CategoryPage } from './pages/CategoryPage';
import { DemandBoardPage } from './pages/DemandBoardPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SellerPortalPage } from './pages/SellerPortalPage';
import type { BuyerRequest, Category, GroupDeal } from './types';

const AppContent: React.FC = () => {
  const { deals, route, currentUser, openLogin } = useStore();

  const [detailDealId, setDetailDealId] = useState<string | null>(null);
  const [joinDealId, setJoinDealId] = useState<string | null>(null);
  const [bidDealId, setBidDealId] = useState<string | null>(null);

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestDefaultCat, setRequestDefaultCat] = useState<Category>('cars');

  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [sellerDefaultCat, setSellerDefaultCat] = useState<Category>('cars');
  const [sellerLinkedReq, setSellerLinkedReq] = useState<BuyerRequest | null>(null);

  // Guard #/seller route so only signed-in Sellers enter the Seller Portal
  useEffect(() => {
    if (route === 'seller' && (!currentUser || currentUser.role !== 'seller')) {
      openLogin({
        role: 'seller',
        message: 'Sign in as a Seller (or click Demo seller) to access the Seller Portal.',
        returnTo: 'seller',
      });
    }
  }, [route, currentUser, openLogin]);

  const activeDetailDeal = detailDealId
    ? deals.find((d) => d.id === detailDealId) ?? null
    : null;
  const activeJoinDeal = joinDealId
    ? deals.find((d) => d.id === joinDealId) ?? null
    : null;
  const activeBidDeal = bidDealId
    ? deals.find((d) => d.id === bidDealId) ?? null
    : null;

  const isSeller = currentUser?.role === 'seller';

  const openRequestModal = (cat?: Category) => {
    if (!currentUser) {
      openLogin({
        role: 'buyer',
        message: 'Sign in as a Buyer (or click Demo buyer) to post a required product.',
        returnTo: route === 'login' ? 'requests' : route,
      });
      return;
    }
    if (currentUser.role === 'seller') {
      openLogin({
        role: 'buyer',
        message: 'Switch to a Buyer account to post product requirements.',
        returnTo: 'requests',
      });
      return;
    }
    setRequestDefaultCat(cat ?? (route === 'school' ? 'school' : 'cars'));
    setRequestModalOpen(true);
  };

  const openDirectDealModal = (cat?: Category) => {
    if (!isSeller) {
      openLogin({
        role: 'seller',
        message: 'Sign in as a Seller to upload a deal.',
        returnTo: 'seller',
      });
      return;
    }
    setSellerLinkedReq(null);
    setSellerDefaultCat(cat ?? 'cars');
    setSellerModalOpen(true);
  };

  const openSellerActionModal = (req: BuyerRequest) => {
    if (!isSeller) {
      openLogin({
        role: 'seller',
        message: `Sign in as a Seller to respond to "${req.title}".`,
        returnTo: 'seller',
      });
      return;
    }
    setSellerLinkedReq(req);
    setSellerDefaultCat(req.category);
    setSellerModalOpen(true);
  };

  const handleViewDetails = (deal: GroupDeal) => {
    setDetailDealId(deal.id);
  };

  const handleJoin = (deal: GroupDeal) => {
    if (!currentUser) {
      setDetailDealId(null);
      openLogin({
        role: 'buyer',
        message: `Sign in as a Buyer to join "${deal.title}" and pay the refundable fee.`,
        returnTo: deal.category === 'cars' ? 'cars' : 'school',
      });
      return;
    }
    if (currentUser.role === 'seller') {
      setDetailDealId(null);
      openLogin({
        role: 'buyer',
        message: 'Sellers cannot join buyer pools. Switch to a Buyer account to commit.',
        returnTo: deal.category === 'cars' ? 'cars' : 'school',
      });
      return;
    }
    setJoinDealId(deal.id);
  };

  const handleBid = (deal: GroupDeal) => {
    if (!isSeller) {
      setDetailDealId(null);
      openLogin({
        role: 'seller',
        message: `Sign in as a Seller to submit a lower competing bid on "${deal.title}".`,
        returnTo: 'seller',
      });
      return;
    }
    setBidDealId(deal.id);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f7f5]">
      {route !== 'home' && (
        <Navbar
          onOpenRequestModal={() => openRequestModal()}
          onOpenDirectDealModal={() => openDirectDealModal()}
        />
      )}

      <main className="flex-1">
        {route === 'home' && <HomePage />}

        {route === 'seller' && isSeller && (
          <SellerPortalPage
            onUploadDeal={openDirectDealModal}
            onActionRequest={openSellerActionModal}
            onBidDeal={handleBid}
            onViewDeal={handleViewDetails}
          />
        )}

        {route === 'cars' && (
          <CategoryPage
            category="cars"
            onViewDetails={handleViewDetails}
            onJoin={handleJoin}
            onOpenRequestModal={openRequestModal}
          />
        )}

        {route === 'school' && (
          <CategoryPage
            category="school"
            onViewDetails={handleViewDetails}
            onJoin={handleJoin}
            onOpenRequestModal={openRequestModal}
          />
        )}

        {route === 'requests' && (
          <DemandBoardPage
            onOpenRequestModal={openRequestModal}
            onViewDeal={handleViewDetails}
          />
        )}

        {route === 'activity' && (
          <ActivityPage
            onViewDeal={handleViewDetails}
            onOpenRequestModal={() => openRequestModal()}
          />
        )}

        {route === 'login' && <LoginPage />}
      </main>

      {route !== 'home' && <Footer />}

      {/* Modals */}
      <DealDetailModal
        deal={activeDetailDeal}
        isSellerView={isSeller}
        onClose={() => setDetailDealId(null)}
        onJoin={handleJoin}
        onBid={handleBid}
      />

      <JoinPoolModal deal={activeJoinDeal} onClose={() => setJoinDealId(null)} />

      <PlaceBidModal deal={activeBidDeal} onClose={() => setBidDealId(null)} />

      <CreateRequestModal
        isOpen={requestModalOpen}
        defaultCategory={requestDefaultCat}
        onClose={() => setRequestModalOpen(false)}
      />

      <SellerListDealModal
        isOpen={sellerModalOpen}
        defaultCategory={sellerDefaultCat}
        linkedRequest={sellerLinkedReq}
        onClose={() => {
          setSellerModalOpen(false);
          setSellerLinkedReq(null);
        }}
      />

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;

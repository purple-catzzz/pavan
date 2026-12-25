import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_DEALS, INITIAL_REQUESTS } from '../data/seed';
import type {
  BuyerRequest,
  Category,
  DealerBid,
  GroupDeal,
  PageRoute,
  Participant,
  PaymentMethod,
  ToastMessage,
  UserAccount,
  UserRole,
} from '../types';
import { formatINR, generateReceiptId, getBestBid, getCommittedUnits } from '../utils/format';

const STORAGE_KEYS = {
  deals: 'collectivebuy_deals_v1',
  requests: 'collectivebuy_requests_v1',
  currentUser: 'collectivebuy_current_user_v1',
  accounts: 'collectivebuy_accounts_v1',
};

interface StoredAccount extends UserAccount {
  password: string;
}

const DEMO_ACCOUNTS: StoredAccount[] = [
  {
    id: 'demo-buyer-1',
    role: 'buyer',
    name: 'Pavan Kumar',
    email: 'buyer@collectivebuy.in',
    phone: '9876543210',
    city: 'Hyderabad',
    password: 'password123',
    loggedInAt: new Date().toISOString(),
  },
  {
    id: 'demo-seller-1',
    role: 'seller',
    name: 'Rajesh Sharma',
    email: 'seller@collectivebuy.in',
    phone: '9811223344',
    city: 'Hyderabad',
    businessName: 'Apex Auto & EduSupply Hub',
    dealerCode: 'DLR-HYD-2026',
    categoryFocus: 'both',
    password: 'password123',
    loggedInAt: new Date().toISOString(),
  },
];

function readHashRoute(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (
    raw === 'cars' ||
    raw === 'school' ||
    raw === 'requests' ||
    raw === 'activity' ||
    raw === 'login' ||
    raw === 'seller'
  ) {
    return raw;
  }
  return 'home';
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface JoinDealInput {
  name: string;
  email: string;
  phone: string;
  city: string;
  quantity: number;
  paymentMethod: PaymentMethod;
}

export interface PlaceBidInput {
  sellerName: string;
  price: number;
  moq: number;
  commitmentFee: number;
  deliveryWindow: string;
  notes: string;
}

export interface CreateRequestInput {
  category: Category;
  subCategory: string;
  title: string;
  specsSummary: string;
  buyerName: string;
  city: string;
  targetPrice: number;
  desiredQuantity: number;
  notes: string;
}

export interface CreateDealInput {
  category: Category;
  subCategory: string;
  title: string;
  subtitle: string;
  city: string;
  retailPrice: number;
  unitLabel: string;
  description: string;
  durationDays: number;
  linkedRequestId?: string;
  image?: string;
  specs?: Record<string, string>;
  initialBid: PlaceBidInput;
}

export interface SignupInput {
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
  businessName?: string;
  dealerCode?: string;
  categoryFocus?: Category | 'both';
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
}

interface StoreContextValue {
  deals: GroupDeal[];
  requests: BuyerRequest[];
  currentUser: UserAccount | null;
  login: (email: string, password: string, expectedRole?: UserRole) => AuthResult;
  signup: (input: SignupInput) => AuthResult;
  loginAsDemo: (targetRole: UserRole) => UserAccount;
  logout: () => void;
  loginRedirectHint: { role?: UserRole; message?: string; returnTo?: PageRoute } | null;
  openLogin: (options?: { role?: UserRole; message?: string; returnTo?: PageRoute }) => void;
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  joinDeal: (dealId: string, input: JoinDealInput) => Participant | null;
  withdrawParticipation: (dealId: string, participantId: string) => void;
  placeBid: (dealId: string, bid: PlaceBidInput) => void;
  createRequest: (input: CreateRequestInput) => BuyerRequest;
  toggleUpvoteRequest: (requestId: string) => void;
  createDeal: (input: CreateDealInput) => GroupDeal;
  deleteDeal: (dealId: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function pickImageForDeal(category: Category, subCategory: string): string {
  const lower = subCategory.toLowerCase();
  if (category === 'cars') {
    if (lower.includes('ev')) return '/images/car-ev-blue.jpg';
    if (lower.includes('sedan')) return '/images/car-sedan-silver.jpg';
    if (lower.includes('7-seater')) return '/images/car-family-suv.jpg';
    return '/images/car-suv-white.jpg';
  }
  if (lower.includes('uniform')) return '/images/school-uniforms.jpg';
  if (lower.includes('bag')) return '/images/school-bags.jpg';
  if (lower.includes('tech') || lower.includes('lab') || lower.includes('stationery')) {
    return '/images/school-tech-kit.jpg';
  }
  return '/images/school-books.jpg';
}

function stripPassword(acc: StoredAccount): UserAccount {
  const { password: _unused, ...safe } = acc;
  void _unused;
  return safe;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deals, setDeals] = useState<GroupDeal[]>(() =>
    loadFromStorage(STORAGE_KEYS.deals, INITIAL_DEALS)
  );
  const [requests, setRequests] = useState<BuyerRequest[]>(() =>
    loadFromStorage(STORAGE_KEYS.requests, INITIAL_REQUESTS)
  );
  const [accounts, setAccounts] = useState<StoredAccount[]>(() =>
    loadFromStorage(STORAGE_KEYS.accounts, DEMO_ACCOUNTS)
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    loadFromStorage<UserAccount | null>(STORAGE_KEYS.currentUser, null)
  );
  const [loginRedirectHint, setLoginRedirectHint] = useState<{
    role?: UserRole;
    message?: string;
    returnTo?: PageRoute;
  } | null>(null);
  const [route, setRoute] = useState<PageRoute>(readHashRoute);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.deals, JSON.stringify(deals));
    } catch {
      // Ignore storage quota errors
    }
  }, [deals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
    } catch {
      // Ignore storage quota errors
    }
  }, [requests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.currentUser);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

  // Real-time cross-tab sync so Seller tab uploads immediately show in Buyer tab!
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.deals && e.newValue) {
        try {
          setDeals(JSON.parse(e.newValue));
        } catch {
          // ignore malformed JSON
        }
      }
      if (e.key === STORAGE_KEYS.requests && e.newValue) {
        try {
          setRequests(JSON.parse(e.newValue));
        } catch {
          // ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(readHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    const hash = next === 'home' ? '#/' : `#/${next}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openLogin = useCallback(
    (options?: { role?: UserRole; message?: string; returnTo?: PageRoute }) => {
      setLoginRedirectHint(options ?? null);
      navigate('login');
    },
    [navigate]
  );

  const finishAuthSuccess = useCallback(
    (user: UserAccount) => {
      setCurrentUser(user);
      const target: PageRoute =
        user.role === 'seller'
          ? 'seller'
          : loginRedirectHint?.returnTo &&
            loginRedirectHint.returnTo !== 'login' &&
            loginRedirectHint.returnTo !== 'seller'
          ? loginRedirectHint.returnTo
          : 'cars';
      setLoginRedirectHint(null);
      pushToast({
        type: 'success',
        title: `Welcome, ${user.name}`,
        description:
          user.role === 'seller'
            ? `Seller Portal opened${user.businessName ? ` · ${user.businessName}` : ''}.`
            : 'Buyer account active. Browse pools uploaded by sellers.',
      });
      navigate(target);
    },
    [loginRedirectHint, navigate, pushToast]
  );

  const login = useCallback(
    (email: string, password: string, expectedRole?: UserRole): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = accounts.find((a) => a.email.toLowerCase() === normalized);
      if (!found) {
        return {
          ok: false,
          error: 'No account found with this email. Create an account or use Demo Login.',
        };
      }
      if (found.password !== password) {
        return {
          ok: false,
          error: 'Incorrect password. Demo accounts use "password123".',
        };
      }
      if (expectedRole && found.role !== expectedRole) {
        return {
          ok: false,
          error: `This email is registered as a ${found.role === 'buyer' ? 'Buyer' : 'Seller'}. Switch to the ${found.role === 'buyer' ? 'Buyer' : 'Seller'} tab.`,
        };
      }
      const user: UserAccount = {
        ...stripPassword(found),
        loggedInAt: new Date().toISOString(),
      };
      finishAuthSuccess(user);
      return { ok: true, user };
    },
    [accounts, finishAuthSuccess]
  );

  const signup = useCallback(
    (input: SignupInput): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || !input.phone.trim() || !input.city.trim()) {
        return { ok: false, error: 'Please complete all required fields.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (input.role === 'seller' && !input.businessName?.trim()) {
        return { ok: false, error: 'Please enter your dealership or business name.' };
      }
      if (accounts.some((a) => a.email.toLowerCase() === normalized)) {
        return {
          ok: false,
          error: 'An account with this email already exists. Switch to Sign in.',
        };
      }

      const created: StoredAccount = {
        id: `usr-${Date.now()}`,
        role: input.role,
        name: input.name.trim(),
        email: normalized,
        phone: input.phone.trim(),
        city: input.city.trim(),
        businessName: input.role === 'seller' ? input.businessName?.trim() : undefined,
        dealerCode: input.role === 'seller' ? input.dealerCode?.trim() || undefined : undefined,
        categoryFocus: input.role === 'seller' ? input.categoryFocus || 'both' : undefined,
        password: input.password,
        loggedInAt: new Date().toISOString(),
      };

      setAccounts((prev) => [created, ...prev]);
      const safe = stripPassword(created);
      finishAuthSuccess(safe);
      return { ok: true, user: safe };
    },
    [accounts, finishAuthSuccess]
  );

  const loginAsDemo = useCallback(
    (targetRole: UserRole): UserAccount => {
      const demo =
        accounts.find((a) => a.id === (targetRole === 'buyer' ? 'demo-buyer-1' : 'demo-seller-1')) ??
        DEMO_ACCOUNTS[targetRole === 'buyer' ? 0 : 1];
      const user: UserAccount = {
        ...stripPassword(demo),
        loggedInAt: new Date().toISOString(),
      };
      finishAuthSuccess(user);
      return user;
    },
    [accounts, finishAuthSuccess]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    pushToast({
      type: 'info',
      title: 'Signed out',
      description: 'Choose Buyer or Seller to sign back in.',
    });
    navigate('home');
  }, [navigate, pushToast]);

  const joinDeal = useCallback(
    (dealId: string, input: JoinDealInput): Participant | null => {
      const deal = deals.find((d) => d.id === dealId);
      if (!deal) return null;
      const best = getBestBid(deal);
      const prevCommitted = getCommittedUnits(deal);
      const totalFee = best.commitmentFee * input.quantity;
      const participant: Participant = {
        id: `p-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        city: input.city.trim(),
        quantity: input.quantity,
        feePaid: totalFee,
        paymentMethod: input.paymentMethod,
        receiptId: generateReceiptId(deal.category === 'cars' ? 'CAR' : 'SCH'),
        joinedAt: new Date().toISOString(),
        isCurrentUser: true,
      };

      setDeals((prev) =>
        prev.map((d) =>
          d.id === dealId
            ? { ...d, participants: [participant, ...d.participants] }
            : d
        )
      );

      const newCommitted = prevCommitted + input.quantity;
      const crossedMoq = prevCommitted < best.moq && newCommitted >= best.moq;

      pushToast({
        type: 'success',
        title: crossedMoq
          ? 'MOQ reached — lowest price unlocked'
          : 'Added to pool',
        description: `Receipt ${participant.receiptId} · ${formatINR(totalFee)} refundable fee paid.`,
      });

      return participant;
    },
    [deals, pushToast]
  );

  const withdrawParticipation = useCallback(
    (dealId: string, participantId: string) => {
      let refunded = 0;
      setDeals((prev) =>
        prev.map((d) => {
          if (d.id !== dealId) return d;
          const target = d.participants.find((p) => p.id === participantId);
          if (target) refunded = target.feePaid;
          return {
            ...d,
            participants: d.participants.filter((p) => p.id !== participantId),
          };
        })
      );
      pushToast({
        type: 'info',
        title: 'Commitment withdrawn',
        description: `${formatINR(refunded)} simulated refund initiated.`,
      });
    },
    [pushToast]
  );

  const placeBid = useCallback(
    (dealId: string, input: PlaceBidInput) => {
      const targetDeal = deals.find((d) => d.id === dealId);
      if (!targetDeal) return;
      const prevLowest = getBestBid(targetDeal).price;
      const newBid: DealerBid = {
        id: `bid-${Date.now()}`,
        sellerName: input.sellerName.trim(),
        verified: true,
        price: input.price,
        moq: input.moq,
        commitmentFee: input.commitmentFee,
        deliveryWindow: input.deliveryWindow.trim(),
        notes: input.notes.trim(),
        createdAt: new Date().toISOString(),
        isUserCreated: true,
      };
      setDeals((prev) =>
        prev.map((d) =>
          d.id === dealId ? { ...d, bids: [newBid, ...d.bids] } : d
        )
      );

      pushToast({
        type: input.price < prevLowest ? 'success' : 'info',
        title: input.price < prevLowest ? 'New lowest bid live for buyers' : 'Bid published',
        description: `${input.sellerName} quoted ${formatINR(input.price)} (MOQ ${input.moq}).`,
      });
    },
    [deals, pushToast]
  );

  const createRequest = useCallback(
    (input: CreateRequestInput): BuyerRequest => {
      const newReq: BuyerRequest = {
        id: `req-${Date.now()}`,
        category: input.category,
        subCategory: input.subCategory,
        title: input.title.trim(),
        specsSummary: input.specsSummary.trim(),
        buyerName: input.buyerName.trim(),
        city: input.city.trim(),
        targetPrice: input.targetPrice,
        desiredQuantity: input.desiredQuantity,
        notes: input.notes.trim(),
        upvotes: 1,
        hasUpvoted: true,
        createdAt: new Date().toISOString(),
        isCurrentUser: true,
      };
      setRequests((prev) => [newReq, ...prev]);
      pushToast({
        type: 'success',
        title: 'Request sent to sellers',
        description: `"${newReq.title}" is now visible inside the Seller Portal.`,
      });
      return newReq;
    },
    [pushToast]
  );

  const toggleUpvoteRequest = useCallback((requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const nextVoted = !r.hasUpvoted;
        return {
          ...r,
          hasUpvoted: nextVoted,
          upvotes: Math.max(1, r.upvotes + (nextVoted ? 1 : -1)),
        };
      })
    );
  }, []);

  const createDeal = useCallback(
    (input: CreateDealInput): GroupDeal => {
      const id = `deal-${Date.now()}`;
      const bid: DealerBid = {
        id: `bid-${Date.now()}`,
        sellerName: input.initialBid.sellerName.trim(),
        verified: true,
        price: input.initialBid.price,
        moq: input.initialBid.moq,
        commitmentFee: input.initialBid.commitmentFee,
        deliveryWindow: input.initialBid.deliveryWindow.trim(),
        notes: input.initialBid.notes.trim(),
        createdAt: new Date().toISOString(),
        isUserCreated: true,
      };

      const newDeal: GroupDeal = {
        id,
        category: input.category,
        subCategory: input.subCategory,
        title: input.title.trim(),
        subtitle: input.subtitle.trim(),
        image: input.image || pickImageForDeal(input.category, input.subCategory),
        city: input.city.trim(),
        retailPrice: input.retailPrice,
        unitLabel: input.unitLabel.trim() || (input.category === 'cars' ? 'car' : 'unit'),
        specs: input.specs ?? {
          MOQ: `${input.initialBid.moq} ${input.unitLabel || 'units'}`,
          Delivery: input.initialBid.deliveryWindow,
          Hub: input.city,
          Protection: 'Refundable Escrow Fee',
        },
        description: input.description.trim(),
        endsAt: new Date(Date.now() + input.durationDays * 24 * 60 * 60 * 1000).toISOString(),
        linkedRequestId: input.linkedRequestId,
        bids: [bid],
        participants: [],
        isUserCreated: true,
      };

      setDeals((prev) => [newDeal, ...prev]);

      if (input.linkedRequestId) {
        setRequests((prev) =>
          prev.map((r) =>
            r.id === input.linkedRequestId ? { ...r, linkedDealId: id } : r
          )
        );
      }

      pushToast({
        type: 'success',
        title: `Live for buyers in ${input.category === 'cars' ? 'Cars' : 'School Items'}`,
        description: `${input.title} uploaded at ${formatINR(bid.price)} (MOQ ${bid.moq}).`,
      });

      return newDeal;
    },
    [pushToast]
  );

  const deleteDeal = useCallback(
    (dealId: string) => {
      setDeals((prev) => prev.filter((d) => d.id !== dealId));
      setRequests((prev) =>
        prev.map((r) => (r.linkedDealId === dealId ? { ...r, linkedDealId: undefined } : r))
      );
      pushToast({
        type: 'info',
        title: 'Listing removed',
        description: 'Removed from Seller Portal and Buyer catalog.',
      });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setDeals(INITIAL_DEALS);
    setRequests(INITIAL_REQUESTS);
    setAccounts(DEMO_ACCOUNTS);
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.deals);
    localStorage.removeItem(STORAGE_KEYS.requests);
    localStorage.removeItem(STORAGE_KEYS.accounts);
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    pushToast({
      type: 'info',
      title: 'Demo data restored',
      description: 'Default listings, requests, and accounts reset.',
    });
    navigate('home');
  }, [navigate, pushToast]);

  return (
    <StoreContext.Provider
      value={{
        deals,
        requests,
        currentUser,
        login,
        signup,
        loginAsDemo,
        logout,
        loginRedirectHint,
        openLogin,
        route,
        navigate,
        toasts,
        dismissToast,
        pushToast,
        joinDeal,
        withdrawParticipation,
        placeBid,
        createRequest,
        toggleUpvoteRequest,
        createDeal,
        deleteDeal,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export type Category = 'cars' | 'school';

export type UserRole = 'buyer' | 'seller';

export type PageRoute = 'home' | 'cars' | 'school' | 'requests' | 'activity' | 'login' | 'seller';

export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking';

export interface DealerBid {
  id: string;
  sellerName: string;
  verified: boolean;
  price: number;
  moq: number;
  commitmentFee: number;
  deliveryWindow: string;
  notes: string;
  createdAt: string;
  isUserCreated?: boolean;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  quantity: number;
  feePaid: number;
  paymentMethod: PaymentMethod;
  receiptId: string;
  joinedAt: string;
  isCurrentUser?: boolean;
}

export interface GroupDeal {
  id: string;
  category: Category;
  subCategory: string;
  title: string;
  subtitle: string;
  image: string;
  city: string;
  retailPrice: number;
  unitLabel: string;
  specs: Record<string, string>;
  description: string;
  endsAt: string;
  linkedRequestId?: string;
  bids: DealerBid[];
  participants: Participant[];
  isUserCreated?: boolean;
}

export interface BuyerRequest {
  id: string;
  category: Category;
  subCategory: string;
  title: string;
  specsSummary: string;
  buyerName: string;
  city: string;
  targetPrice: number;
  desiredQuantity: number;
  notes: string;
  upvotes: number;
  hasUpvoted?: boolean;
  createdAt: string;
  linkedDealId?: string;
  isCurrentUser?: boolean;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  city: string;
  businessName?: string;
  dealerCode?: string;
  categoryFocus?: Category | 'both';
  loggedInAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  description?: string;
}

import type { DealerBid, GroupDeal } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.?0+$/, '')} L`;
  }
  return formatINR(amount);
}

export function getBestBid(deal: GroupDeal): DealerBid {
  return [...deal.bids].sort((a, b) => a.price - b.price)[0];
}

export function getSortedBids(deal: GroupDeal): DealerBid[] {
  return [...deal.bids].sort((a, b) => a.price - b.price);
}

export function getCommittedUnits(deal: GroupDeal): number {
  return deal.participants.reduce((sum, p) => sum + p.quantity, 0);
}

export function getDiscountPercent(retail: number, offer: number): number {
  if (retail <= 0 || offer >= retail) return 0;
  return Math.round(((retail - offer) / retail) * 100);
}

export function getMoqProgress(deal: GroupDeal): {
  committed: number;
  moq: number;
  percent: number;
  reached: boolean;
  remaining: number;
} {
  const best = getBestBid(deal);
  const committed = getCommittedUnits(deal);
  const moq = best.moq;
  const percent = Math.min(100, Math.round((committed / Math.max(1, moq)) * 100));
  return {
    committed,
    moq,
    percent,
    reached: committed >= moq,
    remaining: Math.max(0, moq - committed),
  };
}

export function getTimeRemainingLabel(endsAt: string): {
  label: string;
  urgent: boolean;
} {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { label: 'Ending today', urgent: true };
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days > 1) return { label: `${days}d left`, urgent: days <= 3 };
  if (days === 1) return { label: `1d ${hours % 24}h left`, urgent: true };
  return { label: `${Math.max(1, hours)}h left`, urgent: true };
}

export function maskName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export function generateReceiptId(prefix = 'CB'): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}-${rand}`;
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

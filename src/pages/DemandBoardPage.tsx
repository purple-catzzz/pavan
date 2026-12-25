import React, { useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, Plus, Search, ThumbsUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Category, GroupDeal } from '../types';
import { formatCompactINR, formatINR, getBestBid, timeAgo } from '../utils/format';

interface DemandBoardPageProps {
  onOpenRequestModal: (defaultCategory?: Category) => void;
  onViewDeal: (deal: GroupDeal) => void;
}

export const DemandBoardPage: React.FC<DemandBoardPageProps> = ({
  onOpenRequestModal,
  onViewDeal,
}) => {
  const { requests, deals, toggleUpvoteRequest } = useStore();
  const [catFilter, setCatFilter] = useState<'all' | Category>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'live'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests
      .filter((r) => {
        if (catFilter !== 'all' && r.category !== catFilter) return false;
        if (statusFilter === 'open' && r.linkedDealId) return false;
        if (statusFilter === 'live' && !r.linkedDealId) return false;
        if (q) {
          const hay = `${r.title} ${r.specsSummary} ${r.city} ${r.buyerName} ${r.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.linkedDealId) !== Boolean(b.linkedDealId)) {
          return a.linkedDealId ? 1 : -1;
        }
        return b.upvotes - a.upvotes;
      });
  }, [requests, catFilter, statusFilter, search]);

  const openCount = requests.filter((r) => !r.linkedDealId).length;
  const liveCount = requests.filter((r) => r.linkedDealId).length;

  return (
    <div className="animate-fade-in min-h-[calc(100vh-4.25rem)] bg-[#f7f7f5]">
      <section className="mx-auto max-w-7xl px-5 pb-6 pt-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h1 className="text-[clamp(34px,4vw,52px)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111]">
              <span className="block text-[#9a9a9a]">Demand Board</span>
              Ask. Pool. Unlock.
            </h1>
            <p className="mt-4 max-w-md text-[14.5px] leading-[1.5] text-[#7b7b7b]">
              Post any car or school item you want. Upvote other buyers&apos; posts — sellers see
              every request in their Seller Portal and upload matching MOQ deals.
            </p>
          </div>

          <div className="cb-hero-cta">
            <button onClick={() => onOpenRequestModal()} className="cb-hero-cta-btn">
              <Plus className="h-3.5 w-3.5" />
              Post requirement
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e0] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'cars', label: 'Cars' },
                { id: 'school', label: 'School Items' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCatFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
                  catFilter === tab.id
                    ? 'bg-[#111111] text-white'
                    : 'border border-[#e0e0da] bg-white text-[#555550] hover:border-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-[12.5px] text-[#7b7b7b] tabular-nums">
            <span className="font-medium text-[#111111]">{openCount}</span> awaiting sellers ·{' '}
            <span className="font-medium text-[#111111]">{liveCount}</span> deals live
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer requests..."
              className="w-full rounded-full border border-[#e0e0da] bg-white py-2 pl-10 pr-4 text-[13px] text-[#111111] placeholder:text-[#9a9a9a] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'live')}
            className="rounded-full border border-[#e0e0da] bg-white px-3.5 py-2 text-[12px] font-medium text-[#3a3a3a] focus:border-[#111111] focus:outline-none"
          >
            <option value="all">All status</option>
            <option value="open">Awaiting sellers</option>
            <option value="live">Deal live</option>
          </select>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {filtered.map((req) => {
            const isCar = req.category === 'cars';
            const linkedDeal = req.linkedDealId
              ? deals.find((d) => d.id === req.linkedDealId)
              : undefined;
            const bestBid = linkedDeal ? getBestBid(linkedDeal) : undefined;

            return (
              <article
                key={req.id}
                className="flex flex-col rounded-[22px] border border-[#e5e5e0] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 font-medium text-[#3a3a3a]">
                      {isCar ? 'Car' : 'School'} · {req.subCategory}
                    </span>
                    {linkedDeal ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                        Seller offer live
                      </span>
                    ) : (
                      <span className="text-[#7b7b7b]">Sent to sellers</span>
                    )}
                  </div>
                  <span className="text-[#9a9a9a]">{timeAgo(req.createdAt)}</span>
                </div>

                <h3 className="mt-3 text-[18px] font-medium tracking-[-0.02em] text-[#111111]">
                  {req.title}
                </h3>
                <p className="mt-1 text-[12px] text-[#9a9a9a]">{req.specsSummary}</p>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#555550]">{req.notes}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#f7f7f5] px-4 py-3 text-[12px]">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#9a9a9a]">Target</p>
                    <p className="mt-0.5 font-semibold text-[#111111] tabular-nums">
                      {isCar ? formatCompactINR(req.targetPrice) : formatINR(req.targetPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#9a9a9a]">Qty</p>
                    <p className="mt-0.5 font-semibold text-[#111111] tabular-nums">
                      {req.desiredQuantity} {isCar ? 'cars' : 'units'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#9a9a9a]">City</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-[#3a3a3a]">
                      <MapPin className="h-3 w-3 text-[#9a9a9a]" />
                      {req.city}
                    </p>
                  </div>
                </div>

                {linkedDeal && bestBid && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#e5e5e0] bg-[#f7f7f5] px-3.5 py-2.5 text-[12px]">
                    <span className="text-[#3a3a3a]">
                      Lowest:{' '}
                      <strong className="font-semibold text-[#111111] tabular-nums">
                        {isCar ? formatCompactINR(bestBid.price) : formatINR(bestBid.price)}
                      </strong>{' '}
                      by {bestBid.sellerName}
                    </span>
                    <button
                      onClick={() => onViewDeal(linkedDeal)}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#111111] hover:underline"
                    >
                      Open pool <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-[12px] text-[#7b7b7b]">
                    By <span className="font-medium text-[#3a3a3a]">{req.buyerName}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleUpvoteRequest(req.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                        req.hasUpvoted
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-[#d6d6d0] bg-white text-[#3a3a3a] hover:border-[#111111]'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      <span>{req.hasUpvoted ? 'Interested' : 'I want this'}</span>
                      <span className="tabular-nums">({req.upvotes})</span>
                    </button>

                    {linkedDeal && (
                      <button
                        onClick={() => onViewDeal(linkedDeal)}
                        className="rounded-full bg-[#111111] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-black"
                      >
                        Join pool
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

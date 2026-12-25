import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, Plus, Search, ThumbsUp } from 'lucide-react';
import { DealCard } from '../components/DealCard';
import { useStore } from '../context/StoreContext';
import { CAR_SUBCATEGORIES, SCHOOL_SUBCATEGORIES } from '../data/seed';
import type { Category, GroupDeal } from '../types';
import {
  formatCompactINR,
  formatINR,
  getBestBid,
  getCommittedUnits,
  getDiscountPercent,
  getMoqProgress,
  timeAgo,
} from '../utils/format';

interface CategoryPageProps {
  category: Category;
  onViewDetails: (deal: GroupDeal) => void;
  onJoin: (deal: GroupDeal) => void;
  onOpenRequestModal: (defaultCategory: Category) => void;
}

type PageTab = 'pools' | 'requests';
type StatusFilter = 'all' | 'open' | 'reached';
type SortOption = 'popular' | 'lowest' | 'discount' | 'ending';

export const CategoryPage: React.FC<CategoryPageProps> = ({
  category,
  onViewDetails,
  onJoin,
  onOpenRequestModal,
}) => {
  const { deals, requests, currentUser, toggleUpvoteRequest, navigate } = useStore();
  const [activeTab, setActiveTab] = useState<PageTab>('pools');
  const [search, setSearch] = useState('');
  const [subCategory, setSubCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const isCar = category === 'cars';
  const subcategories = isCar ? CAR_SUBCATEGORIES : SCHOOL_SUBCATEGORIES;

  useEffect(() => {
    setActiveTab('pools');
    setSubCategory('All');
    setSearch('');
    setStatusFilter('all');
  }, [category]);

  const categoryDeals = useMemo(
    () => deals.filter((d) => d.category === category),
    [deals, category]
  );

  const categoryRequests = useMemo(
    () =>
      requests
        .filter((r) => r.category === category)
        .sort((a, b) => {
          if (Boolean(a.linkedDealId) !== Boolean(b.linkedDealId)) {
            return a.linkedDealId ? 1 : -1;
          }
          return b.upvotes - a.upvotes;
        }),
    [requests, category]
  );

  const openRequestsCount = categoryRequests.filter((r) => !r.linkedDealId).length;
  const totalCommitted = useMemo(
    () => categoryDeals.reduce((sum, d) => sum + getCommittedUnits(d), 0),
    [categoryDeals]
  );

  const filteredDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = categoryDeals.filter((d) => {
      if (subCategory !== 'All' && d.subCategory !== subCategory) return false;
      const prog = getMoqProgress(d);
      if (statusFilter === 'reached' && !prog.reached) return false;
      if (statusFilter === 'open' && prog.reached) return false;
      if (q) {
        const hay = `${d.title} ${d.subtitle} ${d.city} ${d.subCategory} ${d.bids
          .map((b) => b.sellerName)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'lowest') return getBestBid(a).price - getBestBid(b).price;
      if (sortBy === 'discount') {
        return (
          getDiscountPercent(b.retailPrice, getBestBid(b).price) -
          getDiscountPercent(a.retailPrice, getBestBid(a).price)
        );
      }
      if (sortBy === 'ending') {
        return new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime();
      }
      return getMoqProgress(b).percent - getMoqProgress(a).percent;
    });
  }, [categoryDeals, subCategory, statusFilter, search, sortBy]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categoryRequests;
    return categoryRequests.filter((r) =>
      `${r.title} ${r.specsSummary} ${r.city} ${r.buyerName} ${r.notes}`
        .toLowerCase()
        .includes(q)
    );
  }, [categoryRequests, search]);

  return (
    <div className="animate-fade-in min-h-[calc(100vh-4.25rem)] bg-[#f7f7f5]">
      {/* Banner if a Seller is previewing the Buyer storefront */}
      {currentUser?.role === 'seller' && (
        <div className="border-b border-[#e5e5e0] bg-[#111111] px-5 py-2.5 text-center text-[12px] text-white">
          Previewing what Buyers see.{' '}
          <button
            onClick={() => navigate('seller')}
            className="ml-1 underline underline-offset-2 hover:opacity-80"
          >
            Back to Seller Portal
          </button>
        </div>
      )}

      {/* Calm Two-Tone Buyer Header */}
      <section className="mx-auto max-w-7xl px-5 pb-6 pt-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h1 className="text-[clamp(34px,4vw,52px)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111]">
              <span className="block text-[#9a9a9a]">
                {isCar ? 'Cars' : 'School Items'}
              </span>
              {isCar ? 'Dealer Group Pools.' : 'Bulk Supply Pools.'}
            </h1>
            <p className="mt-4 max-w-md text-[14.5px] leading-[1.5] text-[#7b7b7b]">
              {isCar
                ? 'Live deals uploaded by authorized dealers. Add your name with a refundable fee to lock the lowest price.'
                : 'Live bulk offers uploaded by verified suppliers. Reserve your quantity with a refundable token fee.'}
            </p>
          </div>

          <div className="cb-hero-cta">
            <button
              onClick={() => onOpenRequestModal(category)}
              className="cb-hero-cta-btn"
            >
              <Plus className="h-3.5 w-3.5" />
              {isCar ? 'Request a car' : 'Request school item'}
            </button>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e0] pb-4">
          <div className="inline-flex rounded-full border border-[#e0e0da] bg-[#ededE8] p-0.5">
            <button
              onClick={() => setActiveTab('pools')}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                activeTab === 'pools'
                  ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              Seller offers ({categoryDeals.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                activeTab === 'requests'
                  ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              <span>Buyer requests</span>
              {openRequestsCount > 0 && (
                <span className="rounded-full bg-[#111111] px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums">
                  {openRequestsCount}
                </span>
              )}
            </button>
          </div>

          <p className="text-[12.5px] text-[#7b7b7b] tabular-nums">
            <span className="font-medium text-[#111111]">{totalCommitted}</span>{' '}
            {isCar ? 'cars pooled' : 'units pooled'} · 100% refundable entry fee
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isCar ? 'Search model, city, dealer...' : 'Search item, vendor, city...'
              }
              className="w-full rounded-full border border-[#e0e0da] bg-white py-2 pl-10 pr-4 text-[13px] text-[#111111] placeholder:text-[#9a9a9a] focus:border-[#111111] focus:outline-none"
            />
          </div>

          {activeTab === 'pools' && (
            <div className="flex flex-wrap items-center gap-2">
              {subcategories.map((sub) => {
                const active = subCategory === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setSubCategory(sub)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-[#111111] text-white'
                        : 'border border-[#e0e0da] bg-white text-[#555550] hover:border-[#111111] hover:text-[#111111]'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="rounded-full border border-[#e0e0da] bg-white px-3 py-1.5 text-[12px] font-medium text-[#3a3a3a] focus:border-[#111111] focus:outline-none"
              >
                <option value="all">All status</option>
                <option value="open">Open</option>
                <option value="reached">MOQ met</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-full border border-[#e0e0da] bg-white px-3 py-1.5 text-[12px] font-medium text-[#3a3a3a] focus:border-[#111111] focus:outline-none"
              >
                <option value="popular">Closest to MOQ</option>
                <option value="lowest">Lowest price</option>
                <option value="discount">Biggest discount</option>
                <option value="ending">Ending soon</option>
              </select>
            </div>
          )}
        </div>

        {/* Tab 1: Live Seller Offers */}
        {activeTab === 'pools' ? (
          filteredDeals.length > 0 ? (
            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDeals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  onViewDetails={onViewDetails}
                  onJoin={onJoin}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[24px] border border-dashed border-[#d6d6d0] bg-white p-14 text-center">
              <p className="text-[17px] font-medium text-[#111111]">
                No matching {isCar ? 'car' : 'school item'} pools
              </p>
              <p className="mt-1.5 text-[13px] text-[#7b7b7b]">
                Post your requirement and sellers will upload a quote for you.
              </p>
              <div className="mt-5 flex justify-center gap-2.5">
                <button
                  onClick={() => {
                    setSearch('');
                    setSubCategory('All');
                    setStatusFilter('all');
                  }}
                  className="rounded-full border border-[#d6d6d0] bg-white px-4 py-2 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
                >
                  Clear filters
                </button>
                <button
                  onClick={() => onOpenRequestModal(category)}
                  className="rounded-full bg-[#111111] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-black"
                >
                  Request product
                </button>
              </div>
            </div>
          )
        ) : (
          /* Tab 2: Buyer-only Request List (no seller controls here) */
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {filteredRequests.map((req) => {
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
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 font-medium text-[#3a3a3a]">
                        {req.subCategory}
                      </span>
                      {linkedDeal ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                          Seller responded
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
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#555550]">
                    {req.notes}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-5 rounded-2xl bg-[#f7f7f5] px-4 py-3 text-[12px]">
                    <span className="text-[#7b7b7b]">
                      Target{' '}
                      <strong className="font-semibold text-[#111111] tabular-nums">
                        {isCar ? formatCompactINR(req.targetPrice) : formatINR(req.targetPrice)}
                      </strong>
                    </span>
                    <span className="text-[#7b7b7b]">
                      Qty{' '}
                      <strong className="font-semibold text-[#111111] tabular-nums">
                        {req.desiredQuantity}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#7b7b7b]">
                      <MapPin className="h-3 w-3" />
                      {req.city}
                    </span>
                  </div>

                  {linkedDeal && bestBid && (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-[#e5e5e0] bg-[#f7f7f5] px-3.5 py-2.5 text-[12px]">
                      <span className="text-[#3a3a3a]">
                        Lowest offer:{' '}
                        <strong className="font-semibold text-[#111111] tabular-nums">
                          {isCar ? formatCompactINR(bestBid.price) : formatINR(bestBid.price)}
                        </strong>
                      </span>
                      <button
                        onClick={() => onViewDetails(linkedDeal)}
                        className="inline-flex items-center gap-1 font-medium text-[#111111] hover:underline"
                      >
                        Join <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                    <span className="text-[12px] text-[#7b7b7b]">
                      By {req.buyerName}
                    </span>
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
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BuyerRequest, Category, GroupDeal } from '../types';
import {
  formatCompactINR,
  formatINR,
  getBestBid,
  getCommittedUnits,
  getMoqProgress,
  timeAgo,
} from '../utils/format';

interface SellerPortalPageProps {
  onUploadDeal: (defaultCategory?: Category) => void;
  onActionRequest: (req: BuyerRequest) => void;
  onBidDeal: (deal: GroupDeal) => void;
  onViewDeal: (deal: GroupDeal) => void;
}

type SellerTab = 'listings' | 'requests' | 'market';

export const SellerPortalPage: React.FC<SellerPortalPageProps> = ({
  onUploadDeal,
  onActionRequest,
  onBidDeal,
  onViewDeal,
}) => {
  const { deals, requests, currentUser, deleteDeal, navigate } = useStore();
  const [tab, setTab] = useState<SellerTab>('listings');
  const [catFilter, setCatFilter] = useState<'all' | Category>('all');

  const sellerDisplayName =
    currentUser?.businessName || currentUser?.name || 'Seller';

  const uploadedDeals = useMemo(
    () =>
      deals.filter((d) => {
        if (catFilter !== 'all' && d.category !== catFilter) return false;
        return d.isUserCreated || d.bids.some((b) => b.isUserCreated);
      }),
    [deals, catFilter]
  );

  const openRequests = useMemo(
    () =>
      requests
        .filter((r) => {
          if (catFilter !== 'all' && r.category !== catFilter) return false;
          return true;
        })
        .sort((a, b) => {
          if (Boolean(a.linkedDealId) !== Boolean(b.linkedDealId)) {
            return a.linkedDealId ? 1 : -1;
          }
          return b.upvotes - a.upvotes;
        }),
    [requests, catFilter]
  );

  const marketDeals = useMemo(
    () =>
      deals.filter((d) => (catFilter === 'all' ? true : d.category === catFilter)),
    [deals, catFilter]
  );

  const totalOpenRequests = requests.filter((r) => !r.linkedDealId).length;
  const totalBuyersAcrossAll = deals.reduce((s, d) => s + d.participants.length, 0);
  const totalFeesHeld = deals.reduce(
    (s, d) => s + d.participants.reduce((fs, p) => fs + p.feePaid, 0),
    0
  );

  return (
    <div className="animate-fade-in min-h-[calc(100vh-4.25rem)] bg-[#f7f7f5]">
      {/* Seller Editorial Header */}
      <section className="mx-auto max-w-7xl px-5 pb-6 pt-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h1 className="text-[clamp(34px,4vw,52px)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111]">
              <span className="block text-[#9a9a9a]">Seller Portal</span>
              Upload. Compete. Win.
            </h1>
            <p className="mt-4 max-w-md text-[14.5px] leading-[1.5] text-[#7b7b7b]">
              Signed in as <span className="font-medium text-[#111111]">{sellerDisplayName}</span>.
              Every deal you upload or bid you submit appears live to Buyers in Cars &amp; School
              Items.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="cb-hero-cta">
              <button
                onClick={() => onUploadDeal(catFilter === 'school' ? 'school' : 'cars')}
                className="cb-hero-cta-btn"
              >
                <Plus className="h-3.5 w-3.5" />
                Upload new deal
              </button>
            </div>
            <button
              onClick={() => navigate('cars')}
              className="rounded-full border border-[#d6d6d0] bg-white px-4 py-[11px] text-[13px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              Preview as buyer
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Uploaded / bid deals', value: uploadedDeals.length },
            { label: 'Open buyer requests', value: totalOpenRequests },
            { label: 'Total buyer commitments', value: totalBuyersAcrossAll },
            { label: 'Escrow fees pooled', value: formatCompactINR(totalFeesHeld) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[20px] border border-[#e5e5e0] bg-white px-5 py-4"
            >
              <p className="text-[12px] text-[#7b7b7b]">{stat.label}</p>
              <p className="mt-1 text-[25px] font-semibold tracking-[-0.03em] text-[#111111] tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Seller Tabs + Category Filter */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e0] pb-4">
          <div className="inline-flex flex-wrap rounded-full border border-[#e0e0da] bg-[#ededE8] p-0.5">
            <button
              onClick={() => setTab('listings')}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                tab === 'listings'
                  ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              My uploads &amp; bids ({uploadedDeals.length})
            </button>
            <button
              onClick={() => setTab('requests')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                tab === 'requests'
                  ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              <span>Buyer requests</span>
              {totalOpenRequests > 0 && (
                <span className="rounded-full bg-[#111111] px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums">
                  {totalOpenRequests}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab('market')}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                tab === 'market'
                  ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              All live auctions ({deals.length})
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'cars', 'school'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  catFilter === cat
                    ? 'bg-[#111111] text-white'
                    : 'border border-[#e0e0da] bg-white text-[#555550] hover:border-[#111111]'
                }`}
              >
                {cat === 'all' ? 'All' : cat === 'cars' ? 'Cars' : 'School Items'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Workspace Content */}
      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-6 lg:px-8">
        {/* Tab 1: My Uploaded Deals & Bids */}
        {tab === 'listings' && (
          <>
            {uploadedDeals.length > 0 ? (
              <div className="space-y-4">
                {uploadedDeals.map((deal) => {
                  const best = getBestBid(deal);
                  const prog = getMoqProgress(deal);
                  const isCar = deal.category === 'cars';
                  const fees = deal.participants.reduce((s, p) => s + p.feePaid, 0);
                  return (
                    <div
                      key={deal.id}
                      className="flex flex-col gap-5 rounded-[22px] border border-[#e5e5e0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={deal.image}
                          alt={deal.title}
                          className="h-20 w-28 shrink-0 rounded-2xl bg-[#f2f2ee] object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7b7b7b]">
                            <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 font-medium text-[#111111]">
                              {isCar ? 'Cars' : 'School'} · {deal.subCategory}
                            </span>
                            {deal.isUserCreated && (
                              <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                                Live for buyers
                              </span>
                            )}
                            <span>{deal.city}</span>
                          </div>
                          <h3 className="mt-1.5 text-[18px] font-medium tracking-[-0.02em] text-[#111111]">
                            {deal.title}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[12px] text-[#555550]">
                            <span>
                              Lowest bid:{' '}
                              <strong className="font-semibold text-[#111111] tabular-nums">
                                {isCar ? formatCompactINR(best.price) : formatINR(best.price)}
                              </strong>{' '}
                              ({best.sellerName})
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Users className="h-3.5 w-3.5 text-[#9a9a9a]" />
                              {prog.committed} / {prog.moq} {deal.unitLabel}s
                            </span>
                            <span className="tabular-nums">
                              Fees: {formatINR(fees)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          onClick={() => onBidDeal(deal)}
                          className="rounded-full bg-[#111111] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-black"
                        >
                          Update / Beat bid
                        </button>
                        <button
                          onClick={() => onViewDeal(deal)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#d6d6d0] bg-white px-4 py-2 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
                        >
                          Buyers ({deal.participants.length})
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        {deal.isUserCreated && (
                          <button
                            onClick={() => deleteDeal(deal.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e0e0da] text-[#7b7b7b] hover:border-[#111111] hover:text-[#111111]"
                            aria-label="Delete listing"
                            title="Delete listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#d6d6d0] bg-white p-14 text-center">
                <h3 className="text-[19px] font-medium text-[#111111]">
                  No deals uploaded by you yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-[13.5px] text-[#7b7b7b]">
                  Upload a Car or School Item pool with your MOQ, price, and photo — it will appear
                  immediately on the Buyer pages.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <div className="cb-hero-cta">
                    <button
                      onClick={() => onUploadDeal('cars')}
                      className="cb-hero-cta-btn"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Upload car deal
                    </button>
                  </div>
                  <button
                    onClick={() => onUploadDeal('school')}
                    className="rounded-full border border-[#d6d6d0] bg-white px-5 py-[11px] text-[13.5px] font-medium text-[#111111] hover:border-[#111111]"
                  >
                    Upload school item deal
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Buyer Requests waiting for Seller Action */}
        {tab === 'requests' && (
          <div className="grid gap-5 md:grid-cols-2">
            {openRequests.map((req) => {
              const isCar = req.category === 'cars';
              const linked = req.linkedDealId
                ? deals.find((d) => d.id === req.linkedDealId)
                : undefined;

              return (
                <article
                  key={req.id}
                  className="flex flex-col rounded-[22px] border border-[#e5e5e0] bg-white p-6"
                >
                  <div className="flex items-center justify-between text-[11.5px] text-[#7b7b7b]">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 font-medium text-[#111111]">
                        {isCar ? 'Car' : 'School'} · {req.subCategory}
                      </span>
                      <span>{linked ? 'Pool live' : 'Needs seller quote'}</span>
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
                      Buyer target{' '}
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

                  <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                    <span className="text-[12px] text-[#7b7b7b]">
                      {req.upvotes} buyers interested · {req.buyerName}
                    </span>
                    {!linked ? (
                      <button
                        onClick={() => onActionRequest(req)}
                        className="rounded-full bg-[#111111] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-black"
                      >
                        Launch MOQ deal
                      </button>
                    ) : (
                      <button
                        onClick={() => onBidDeal(linked)}
                        className="rounded-full border border-[#d6d6d0] bg-white px-4 py-2 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
                      >
                        Bid lower
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Tab 3: All Live Market Auctions (compete on any listing) */}
        {tab === 'market' && (
          <div className="overflow-hidden rounded-[22px] border border-[#e5e5e0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#e5e5e0] bg-[#f7f7f5] text-[11px] font-medium uppercase tracking-wider text-[#7b7b7b]">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Section</th>
                    <th className="px-4 py-3.5 text-right">Lowest bid</th>
                    <th className="px-4 py-3.5 text-right">MOQ progress</th>
                    <th className="px-4 py-3.5 text-right">Bids</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efefe9]">
                  {marketDeals.map((deal) => {
                    const best = getBestBid(deal);
                    const committed = getCommittedUnits(deal);
                    const isCar = deal.category === 'cars';
                    return (
                      <tr key={deal.id} className="hover:bg-[#fafaf8]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={deal.image}
                              alt={deal.title}
                              className="h-10 w-14 shrink-0 rounded-lg bg-[#f2f2ee] object-cover"
                            />
                            <div>
                              <p className="font-medium text-[#111111]">{deal.title}</p>
                              <p className="text-[11.5px] text-[#9a9a9a]">
                                Leading: {best.sellerName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 text-[11.5px] font-medium text-[#3a3a3a]">
                            {isCar ? 'Cars' : 'School'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right font-semibold text-[#111111] tabular-nums">
                          {isCar ? formatCompactINR(best.price) : formatINR(best.price)}
                        </td>
                        <td className="px-4 py-4 text-right text-[#555550] tabular-nums">
                          {committed} / {best.moq}
                        </td>
                        <td className="px-4 py-4 text-right text-[#555550] tabular-nums">
                          {deal.bids.length}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => onBidDeal(deal)}
                            className="rounded-full bg-[#111111] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-black"
                          >
                            Beat price
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import { Clock, MapPin, ShieldCheck, X } from 'lucide-react';
import type { GroupDeal } from '../types';
import {
  formatCompactINR,
  formatINR,
  getBestBid,
  getDiscountPercent,
  getMoqProgress,
  getSortedBids,
  getTimeRemainingLabel,
  maskName,
  timeAgo,
} from '../utils/format';

interface DealDetailModalProps {
  deal: GroupDeal | null;
  isSellerView?: boolean;
  onClose: () => void;
  onJoin: (deal: GroupDeal) => void;
  onBid: (deal: GroupDeal) => void;
}

type DetailTab = 'bids' | 'buyers' | 'specs';

export const DealDetailModal: React.FC<DealDetailModalProps> = ({
  deal,
  isSellerView = false,
  onClose,
  onJoin,
  onBid,
}) => {
  const [tab, setTab] = useState<DetailTab>('bids');

  if (!deal) return null;

  const isCar = deal.category === 'cars';
  const best = getBestBid(deal);
  const sortedBids = getSortedBids(deal);
  const progress = getMoqProgress(deal);
  const discount = getDiscountPercent(deal.retailPrice, best.price);
  const timeInfo = getTimeRemainingLabel(deal.endsAt);
  const formatPrice = isCar ? formatCompactINR : formatINR;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#e5e5e0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="overflow-y-auto">
          <div className="grid md:grid-cols-12">
            <div className="relative aspect-[16/10] bg-[#f2f2ee] md:col-span-5 md:aspect-auto">
              <img
                src={deal.image}
                alt={deal.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium text-[#111111]">
                  {isCar ? 'Car' : 'School'} · {deal.subCategory}
                </span>
                {discount > 0 && (
                  <span className="rounded-full bg-[#111111]/88 px-2.5 py-1 text-[11px] font-medium text-white tabular-nums">
                    −{discount}%
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7b7b7b]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {deal.city}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {timeInfo.label}
                  </span>
                </div>

                <h2 className="mt-2 text-[24px] font-medium leading-tight tracking-[-0.025em] text-[#111111]">
                  {deal.title}
                </h2>
                <p className="mt-1 text-[13px] text-[#7b7b7b]">{deal.subtitle}</p>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#555550]">
                  {deal.description}
                </p>
              </div>

              <div className="mt-5 rounded-2xl bg-[#f7f7f5] p-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                      Lowest bid · {best.sellerName}
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2.5">
                      <span className="text-[28px] font-semibold tracking-[-0.03em] text-[#111111] tabular-nums">
                        {formatPrice(best.price)}
                      </span>
                      <span className="text-[13px] text-[#9a9a9a] line-through tabular-nums">
                        {formatPrice(deal.retailPrice)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                      Refundable fee
                    </p>
                    <p className="text-[17px] font-semibold text-[#111111] tabular-nums">
                      {formatINR(best.commitmentFee)}
                      <span className="text-[11px] font-normal text-[#7b7b7b]">
                        /{deal.unitLabel}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <span className="font-medium text-[#111111] tabular-nums">
                      {progress.committed} / {progress.moq} {deal.unitLabel}s committed
                    </span>
                    <span className="text-[#7b7b7b]">
                      {progress.reached
                        ? 'MOQ met — price unlocked'
                        : `${progress.remaining} more needed`}
                    </span>
                  </div>
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#deded8]">
                    <div
                      className="h-full rounded-full bg-[#111111] transition-all duration-500"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Tabs */}
          <div className="border-y border-[#e5e5e0] bg-[#f7f7f5] px-6">
            <div className="flex gap-6 overflow-x-auto">
              {(
                [
                  { id: 'bids', label: `Seller bids (${sortedBids.length})` },
                  { id: 'buyers', label: `Committed buyers (${deal.participants.length})` },
                  { id: 'specs', label: 'Specifications' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative whitespace-nowrap py-3.5 text-[13px] font-medium transition-colors ${
                    tab === t.id ? 'text-[#111111]' : 'text-[#7b7b7b] hover:text-[#111111]'
                  }`}
                >
                  {t.label}
                  {tab === t.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111111]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {tab === 'bids' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                  <p className="text-[12px] text-[#7b7b7b]">
                    {isSellerView
                      ? 'Ranked from lowest price to highest. Submit a lower offer to win buyers.'
                      : 'Competing seller offers ranked from lowest price to highest.'}
                  </p>
                  {isSellerView && (
                    <button
                      onClick={() => onBid(deal)}
                      className="rounded-full border border-[#d6d6d0] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#111111] hover:border-[#111111]"
                    >
                      Beat lowest price
                    </button>
                  )}
                </div>

                {sortedBids.map((bid, idx) => {
                  const isLowest = idx === 0;
                  return (
                    <div
                      key={bid.id}
                      className={`rounded-2xl border p-4 ${
                        isLowest
                          ? 'border-[#111111] bg-[#f7f7f5]'
                          : 'border-[#e5e5e0] bg-white'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[15px] font-medium text-[#111111]">
                              {bid.sellerName}
                            </span>
                            {isLowest && (
                              <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-medium text-white">
                                Lowest bid
                              </span>
                            )}
                            {bid.isUserCreated && (
                              <span className="rounded-full bg-[#e8e8e2] px-2 py-0.5 text-[10px] font-medium text-[#111111]">
                                Your bid
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#555550]">
                            {bid.notes}
                          </p>
                          <p className="mt-1 text-[11px] text-[#9a9a9a]">
                            Delivery: {bid.deliveryWindow} · {timeAgo(bid.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1 sm:text-right">
                          <span className="text-[20px] font-semibold text-[#111111] tabular-nums">
                            {formatINR(bid.price)}
                          </span>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#555550]">
                            <span className="rounded-full border border-[#e0e0da] bg-white px-2.5 py-0.5 tabular-nums">
                              MOQ {bid.moq}
                            </span>
                            <span className="rounded-full border border-[#e0e0da] bg-white px-2.5 py-0.5 tabular-nums">
                              Fee {formatINR(bid.commitmentFee)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'buyers' && (
              <div>
                {deal.participants.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#d6d6d0] p-10 text-center text-[13px] text-[#7b7b7b]">
                    Be the first buyer to join this pool.
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-[#e5e5e0]">
                    <table className="w-full text-left text-[12px]">
                      <thead className="bg-[#f7f7f5] text-[10.5px] font-medium uppercase tracking-wider text-[#7b7b7b]">
                        <tr>
                          <th className="px-4 py-3">Buyer</th>
                          <th className="px-4 py-3">City</th>
                          <th className="px-4 py-3 text-right">Qty</th>
                          <th className="px-4 py-3 text-right">Fee paid</th>
                          <th className="px-4 py-3 text-right">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#efefe9] bg-white">
                        {deal.participants.map((p) => (
                          <tr key={p.id} className={p.isCurrentUser ? 'bg-[#f7f7f5]' : ''}>
                            <td className="px-4 py-3 font-medium text-[#111111]">
                              {p.isCurrentUser ? `${p.name} (You)` : maskName(p.name)}
                            </td>
                            <td className="px-4 py-3 text-[#555550]">{p.city}</td>
                            <td className="px-4 py-3 text-right font-medium text-[#111111] tabular-nums">
                              {p.quantity}
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-[#111111] tabular-nums">
                              {formatINR(p.feePaid)}
                            </td>
                            <td className="px-4 py-3 text-right text-[#9a9a9a]">
                              {timeAgo(p.joinedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'specs' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(deal.specs).map(([key, val]) => (
                  <div
                    key={key}
                    className="rounded-2xl border border-[#e5e5e0] bg-[#f7f7f5] p-4"
                  >
                    <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                      {key}
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-[#111111]">{val}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5e0] bg-white px-6 py-4">
          <div className="flex items-center gap-2 text-[12px] text-[#555550]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#111111]" />
            <span>
              <strong className="font-medium text-[#111111]">
                {formatINR(best.commitmentFee)}
              </strong>{' '}
              refundable commitment fee today.
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            {isSellerView ? (
              <div className="cb-hero-cta">
                <button onClick={() => onBid(deal)} className="cb-hero-cta-btn">
                  Place lower bid
                </button>
              </div>
            ) : (
              <div className="cb-hero-cta">
                <button onClick={() => onJoin(deal)} className="cb-hero-cta-btn">
                  Join pool &amp; pay fee
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

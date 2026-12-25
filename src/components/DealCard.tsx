import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import type { GroupDeal } from '../types';
import {
  formatCompactINR,
  formatINR,
  getBestBid,
  getDiscountPercent,
  getMoqProgress,
  getTimeRemainingLabel,
} from '../utils/format';

interface DealCardProps {
  deal: GroupDeal;
  onViewDetails: (deal: GroupDeal) => void;
  onJoin: (deal: GroupDeal) => void;
}

export const DealCard: React.FC<DealCardProps> = ({
  deal,
  onViewDetails,
  onJoin,
}) => {
  const best = getBestBid(deal);
  const progress = getMoqProgress(deal);
  const discount = getDiscountPercent(deal.retailPrice, best.price);
  const timeInfo = getTimeRemainingLabel(deal.endsAt);
  const isCar = deal.category === 'cars';
  const formatPrice = isCar ? formatCompactINR : formatINR;
  const userJoined = deal.participants.some((p) => p.isCurrentUser);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e5e5e0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfcfc8]">
      {/* Image */}
      <button
        type="button"
        onClick={() => onViewDetails(deal)}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#f2f2ee] text-left focus:outline-none"
      >
        <img
          src={deal.image}
          alt={deal.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium text-[#111111] backdrop-blur-sm">
              {deal.subCategory}
            </span>
            {deal.isUserCreated && (
              <span className="rounded-full bg-[#111111]/88 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                New
              </span>
            )}
          </div>
          {discount > 0 && (
            <span className="rounded-full bg-[#111111]/88 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
              −{discount}%
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 backdrop-blur-sm">
            <MapPin className="h-3 w-3" />
            {deal.city}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 backdrop-blur-sm">
            <Clock className="h-3 w-3" />
            {timeInfo.label}
          </span>
        </div>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11.5px] text-[#7b7b7b]">
          <span>
            {deal.bids.length} {deal.bids.length === 1 ? 'seller' : 'sellers'} competing
          </span>
          {progress.reached ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
              MOQ met
            </span>
          ) : userJoined ? (
            <span className="font-medium text-[#111111]">Joined</span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(deal)}
          className="text-left focus:outline-none"
        >
          <h3 className="text-[17px] font-medium leading-snug tracking-[-0.02em] text-[#111111] transition-opacity group-hover:opacity-75">
            {deal.title}
          </h3>
        </button>
        <p className="mt-1 line-clamp-1 text-[12px] text-[#9a9a9a]">{deal.subtitle}</p>

        {/* Price block */}
        <div className="mt-4 rounded-2xl bg-[#f7f7f5] px-4 py-3.5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                Lowest price
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-[22px] font-semibold tracking-[-0.03em] text-[#111111] tabular-nums">
                  {formatPrice(best.price)}
                </span>
                <span className="text-[12px] text-[#9a9a9a] line-through tabular-nums">
                  {formatPrice(deal.retailPrice)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                Entry fee
              </p>
              <p className="mt-0.5 text-[13.5px] font-medium text-[#111111] tabular-nums">
                {formatINR(best.commitmentFee)}
              </p>
            </div>
          </div>
          <p className="mt-1.5 truncate text-[11px] text-[#7b7b7b]">
            By <span className="font-medium text-[#3a3a3a]">{best.sellerName}</span> · Refundable
          </p>
        </div>

        {/* MOQ progress */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
            <span className="font-medium text-[#3a3a3a] tabular-nums">
              {progress.committed} / {progress.moq} {deal.unitLabel}s
            </span>
            <span className="text-[#7b7b7b] tabular-nums">
              {progress.reached ? 'Price unlocked' : `${progress.remaining} needed`}
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#e5e5e0]">
            <div
              className="h-full rounded-full bg-[#111111] transition-all duration-500"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>

        {/* Pure Buyer Actions */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <button
            type="button"
            onClick={() => onJoin(deal)}
            className="inline-flex items-center justify-center rounded-full bg-[#111111] px-3 py-2.5 text-[12.5px] font-medium text-white transition-transform duration-200 hover:-translate-y-px hover:bg-black"
          >
            {userJoined ? 'Add another' : 'Join pool'}
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(deal)}
            className="inline-flex items-center justify-center rounded-full border border-[#d6d6d0] bg-white px-3 py-2.5 text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            {deal.bids.length} offers · View
          </button>
        </div>
      </div>
    </article>
  );
};

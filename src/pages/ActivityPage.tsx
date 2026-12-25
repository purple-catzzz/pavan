import React from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GroupDeal } from '../types';
import {
  formatCompactINR,
  formatINR,
  getBestBid,
  getMoqProgress,
  timeAgo,
} from '../utils/format';

interface ActivityPageProps {
  onViewDeal: (deal: GroupDeal) => void;
  onOpenRequestModal: () => void;
}

export const ActivityPage: React.FC<ActivityPageProps> = ({
  onViewDeal,
  onOpenRequestModal,
}) => {
  const { deals, requests, withdrawParticipation, resetDemoData, navigate } = useStore();

  const myCommitments = deals.flatMap((deal) =>
    deal.participants
      .filter((p) => p.isCurrentUser)
      .map((participant) => ({ deal, participant }))
  );

  const myRequests = requests.filter((r) => r.isCurrentUser);
  const totalFeesPaid = myCommitments.reduce((sum, item) => sum + item.participant.feePaid, 0);

  return (
    <div className="animate-fade-in mx-auto min-h-[calc(100vh-4.25rem)] max-w-7xl px-5 py-12 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e5e5e0] pb-8">
        <div>
          <h1 className="text-[clamp(34px,4vw,52px)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111]">
            <span className="block text-[#9a9a9a]">My Activity</span>
            Receipts & Bids.
          </h1>
          <p className="mt-3 text-[14.5px] text-[#7b7b7b]">
            Track your joined pools, refundable fees, posted requests, and seller offers.
          </p>
        </div>

        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d6d6d0] bg-white px-4 py-2 text-[12px] font-medium text-[#3a3a3a] transition-colors hover:border-[#111111] hover:text-[#111111]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo data
        </button>
      </div>

      {/* Minimal KPI row */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Pools joined', value: myCommitments.length },
          { label: 'Refundable fees held', value: formatINR(totalFeesPaid) },
          { label: 'Posted requests', value: myRequests.length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[20px] border border-[#e5e5e0] bg-white px-5 py-5"
          >
            <p className="text-[12px] text-[#7b7b7b]">{stat.label}</p>
            <p className="mt-1.5 text-[26px] font-semibold tracking-[-0.03em] text-[#111111] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Joined Pools */}
      <section className="mt-12">
        <h2 className="text-[19px] font-medium tracking-[-0.02em] text-[#111111]">
          Joined pools & receipts
        </h2>

        {myCommitments.length > 0 ? (
          <div className="mt-4 space-y-3">
            {myCommitments.map(({ deal, participant }) => {
              const best = getBestBid(deal);
              const prog = getMoqProgress(deal);
              const isCar = deal.category === 'cars';
              return (
                <div
                  key={participant.id}
                  className="flex flex-col gap-4 rounded-[20px] border border-[#e5e5e0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={deal.image}
                      alt={deal.title}
                      className="h-16 w-24 shrink-0 rounded-xl bg-[#f2f2ee] object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7b7b7b]">
                        <span className="rounded-full bg-[#f2f2ee] px-2 py-0.5 font-medium text-[#3a3a3a]">
                          {isCar ? 'Car' : 'School item'}
                        </span>
                        <span className="font-mono text-[#111111]">{participant.receiptId}</span>
                        {prog.reached && (
                          <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                            MOQ met
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-[16px] font-medium text-[#111111]">
                        {deal.title}
                      </h3>
                      <p className="mt-0.5 text-[12px] text-[#7b7b7b]">
                        {participant.name} · Qty {participant.quantity} · Fee{' '}
                        <span className="font-medium text-[#111111] tabular-nums">
                          {formatINR(participant.feePaid)}
                        </span>{' '}
                        ({participant.paymentMethod}) · Lowest{' '}
                        <span className="tabular-nums">
                          {isCar ? formatCompactINR(best.price) : formatINR(best.price)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9a9a9a]">
                        {prog.committed}/{prog.moq} {deal.unitLabel}s · {timeAgo(participant.joinedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => onViewDeal(deal)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d6d6d0] bg-white px-4 py-2 text-[12px] font-medium text-[#111111] hover:border-[#111111]"
                    >
                      View <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => withdrawParticipation(deal.id, participant.id)}
                      className="rounded-full bg-[#f2f2ee] px-4 py-2 text-[12px] font-medium text-[#3a3a3a] hover:bg-[#e5e5e0] hover:text-[#111111]"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-[22px] border border-dashed border-[#d6d6d0] bg-white p-10 text-center">
            <p className="text-[14px] font-medium text-[#111111]">No pools joined yet</p>
            <p className="mt-1 text-[12.5px] text-[#7b7b7b]">
              Reserve a spot in Cars or School Items to see your receipt here.
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button
                onClick={() => navigate('cars')}
                className="rounded-full bg-[#111111] px-5 py-2 text-[12.5px] font-medium text-white hover:bg-black"
              >
                Explore Cars
              </button>
              <button
                onClick={() => navigate('school')}
                className="rounded-full border border-[#d6d6d0] bg-white px-5 py-2 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
              >
                School Items
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Posted Requests */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-medium tracking-[-0.02em] text-[#111111]">
            Posted product requests
          </h2>
          <button
            onClick={onOpenRequestModal}
            className="text-[12.5px] font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
          >
            New request
          </button>
        </div>

        {myRequests.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {myRequests.map((req) => {
              const linked = req.linkedDealId
                ? deals.find((d) => d.id === req.linkedDealId)
                : undefined;
              return (
                <div
                  key={req.id}
                  className="rounded-[20px] border border-[#e5e5e0] bg-white p-5"
                >
                  <div className="flex items-center justify-between text-[11.5px] text-[#7b7b7b]">
                    <span className="rounded-full bg-[#f2f2ee] px-2.5 py-0.5 font-medium text-[#111111]">
                      {linked ? 'Deal live' : 'Awaiting sellers'}
                    </span>
                    <span className="text-[#9a9a9a]">{timeAgo(req.createdAt)}</span>
                  </div>
                  <h3 className="mt-2.5 text-[16px] font-medium text-[#111111]">{req.title}</h3>
                  <p className="mt-1 text-[12px] text-[#7b7b7b]">
                    Target {formatINR(req.targetPrice)} · Qty {req.desiredQuantity} · {req.city}
                  </p>
                  {linked && (
                    <button
                      onClick={() => onViewDeal(linked)}
                      className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#111111] underline underline-offset-4"
                    >
                      Open launched pool <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 rounded-[20px] border border-dashed border-[#d6d6d0] bg-white p-7 text-center text-[13px] text-[#7b7b7b]">
            No requests submitted yet.
          </p>
        )}
      </section>
    </div>
  );
};

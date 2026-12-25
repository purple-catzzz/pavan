import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GroupDeal } from '../types';
import { formatINR, getBestBid } from '../utils/format';

interface PlaceBidModalProps {
  deal: GroupDeal | null;
  onClose: () => void;
}

export const PlaceBidModal: React.FC<PlaceBidModalProps> = ({ deal, onClose }) => {
  const { placeBid, currentUser } = useStore();
  const [sellerName, setSellerName] = useState('');
  const [price, setPrice] = useState('');
  const [moq, setMoq] = useState('');
  const [commitmentFee, setCommitmentFee] = useState('');
  const [deliveryWindow, setDeliveryWindow] = useState('2 weeks after MOQ');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!deal) return;
    const best = getBestBid(deal);
    const step = deal.category === 'cars' ? 15000 : Math.max(50, Math.round(best.price * 0.05));
    setPrice(String(Math.max(100, best.price - step)));
    setMoq(String(best.moq));
    setCommitmentFee(String(best.commitmentFee));
    setDeliveryWindow(best.deliveryWindow);
    setSellerName(currentUser?.businessName || currentUser?.name || '');
    setNotes('');
    setError('');
  }, [deal, currentUser]);

  if (!deal) return null;

  const best = getBestBid(deal);
  const numericPrice = Number(price) || 0;
  const beatingBy = best.price - numericPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerName.trim()) {
      setError('Enter your dealership or supplier name.');
      return;
    }
    if (numericPrice <= 0 || Number(moq) <= 0) {
      setError('Offer price and MOQ must be greater than zero.');
      return;
    }
    placeBid(deal.id, {
      sellerName,
      price: numericPrice,
      moq: Number(moq),
      commitmentFee: Math.max(0, Number(commitmentFee) || 0),
      deliveryWindow: deliveryWindow.trim() || '2–3 weeks after MOQ',
      notes: notes.trim() || 'Competitive group-buy pricing with standard warranty.',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#e5e5e0] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#7b7b7b] hover:bg-[#f2f2ee] hover:text-[#111111]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-medium uppercase tracking-widest text-[#9a9a9a]">
          Reverse-auction bid
        </p>
        <h2 className="mt-1 text-[22px] font-medium tracking-[-0.025em] text-[#111111]">
          {deal.title}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#7b7b7b]">
          Current lowest: <span className="font-medium text-[#111111]">{formatINR(best.price)}</span>{' '}
          by {best.sellerName} (MOQ {best.moq})
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {error && (
            <div className="rounded-xl border border-[#e5d0d0] bg-[#fcf5f5] px-3.5 py-2.5 text-[12px] text-[#7a2020]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
              Dealership / vendor name *
            </label>
            <input
              type="text"
              required
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Group price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] font-semibold tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                MOQ ({deal.unitLabel}s) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={moq}
                onChange={(e) => setMoq(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] font-semibold tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {numericPrice > 0 && (
            <div className="rounded-xl bg-[#f7f7f5] px-3.5 py-2.5 text-[12px] text-[#3a3a3a]">
              {beatingBy > 0
                ? `Beats the current lowest quote by ${formatINR(beatingBy)} per ${deal.unitLabel}.`
                : `${formatINR(Math.abs(beatingBy))} above the current lowest bid.`}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Entry fee / {deal.unitLabel} (₹)
              </label>
              <input
                type="number"
                min={0}
                value={commitmentFee}
                onChange={(e) => setCommitmentFee(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Delivery timeline
              </label>
              <input
                type="text"
                value={deliveryWindow}
                onChange={(e) => setDeliveryWindow(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
              Notes & inclusions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Warranty, accessories, doorstep shipping..."
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-1">
            <div className="cb-hero-cta w-full">
              <button type="submit" className="cb-hero-cta-btn w-full">
                Submit competing bid
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GroupDeal, Participant, PaymentMethod } from '../types';
import { formatCompactINR, formatINR, getBestBid } from '../utils/format';

interface JoinPoolModalProps {
  deal: GroupDeal | null;
  onClose: () => void;
}

export const JoinPoolModal: React.FC<JoinPoolModalProps> = ({ deal, onClose }) => {
  const { joinDeal, currentUser } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<Participant | null>(null);

  useEffect(() => {
    if (!deal || !currentUser) return;
    setName((prev) => prev || currentUser.name);
    setEmail((prev) => prev || currentUser.email);
    setPhone((prev) => prev || currentUser.phone);
    setCity((prev) => prev || currentUser.city);
  }, [deal, currentUser]);

  if (!deal) return null;

  const isCar = deal.category === 'cars';
  const best = getBestBid(deal);
  const maxQty = isCar ? 5 : 500;
  const safeQty = Math.max(1, Math.min(maxQty, quantity));
  const totalFee = best.commitmentFee * safeQty;
  const estimatedSavings = Math.max(0, (deal.retailPrice - best.price) * safeQty);

  const handleClose = () => {
    setReceipt(null);
    setError('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !city.trim()) {
      setError('Please enter your full name, phone number, and city.');
      return;
    }
    setError('');
    const created = joinDeal(deal.id, {
      name,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@example.com`,
      phone,
      city,
      quantity: safeQty,
      paymentMethod,
    });
    if (created) setReceipt(created);
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="animate-modal-in relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#e5e5e0] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#7b7b7b] hover:bg-[#f2f2ee] hover:text-[#111111]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {receipt ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-[24px] font-medium tracking-[-0.025em] text-[#111111]">
              You&apos;re in the pool.
            </h2>
            <p className="mt-1.5 text-[13px] text-[#7b7b7b]">
              Added under <span className="font-medium text-[#111111]">{deal.title}</span>.
            </p>

            <div className="mt-6 rounded-2xl bg-[#f7f7f5] p-4 text-left text-[12.5px]">
              <div className="flex justify-between py-1.5">
                <span className="text-[#7b7b7b]">Receipt ID</span>
                <span className="font-mono font-semibold text-[#111111]">
                  {receipt.receiptId}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#7b7b7b]">Buyer</span>
                <span className="font-medium text-[#111111]">{receipt.name}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#7b7b7b]">Quantity</span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {receipt.quantity} {deal.unitLabel}(s)
                </span>
              </div>
              <div className="flex justify-between border-t border-[#e5e5e0] pt-2.5">
                <span className="text-[#3a3a3a]">Refundable fee paid</span>
                <span className="font-semibold text-[#111111] tabular-nums">
                  {formatINR(receipt.feePaid)} ({receipt.paymentMethod})
                </span>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="mt-6 w-full rounded-full bg-[#111111] py-3 text-[13.5px] font-medium text-white hover:bg-black"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#9a9a9a]">
              Reserve MOQ slot
            </p>
            <h2 className="mt-1 text-[22px] font-medium tracking-[-0.025em] text-[#111111]">
              {deal.title}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7b7b7b]">
              Lowest bid by <span className="text-[#111111]">{best.sellerName}</span> ·{' '}
              <span className="font-medium text-[#111111] tabular-nums">
                {isCar ? formatCompactINR(best.price) : formatINR(best.price)}
              </span>
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {error && (
                <div className="rounded-xl border border-[#e5d0d0] bg-[#fcf5f5] px-3.5 py-2.5 text-[12px] text-[#7a2020]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                  Full name (or school / PTA) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                    Quantity ({deal.unitLabel}s)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] font-medium tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#3a3a3a]">
                  Payment method (demo)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'UPI', label: 'UPI', icon: Smartphone },
                      { id: 'Card', label: 'Card', icon: CreditCard },
                      { id: 'NetBanking', label: 'NetBank', icon: Landmark },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[12px] font-medium transition-colors ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#e0e0da] bg-white text-[#555550] hover:border-[#111111]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#f7f7f5] p-4 text-[12px]">
                <div className="flex justify-between text-[#555550]">
                  <span>
                    Refundable fee ({safeQty} × {formatINR(best.commitmentFee)})
                  </span>
                  <span className="font-semibold text-[#111111] tabular-nums">
                    {formatINR(totalFee)}
                  </span>
                </div>
                {estimatedSavings > 0 && (
                  <div className="mt-1 flex justify-between text-[#7b7b7b]">
                    <span>Estimated group savings</span>
                    <span className="font-medium text-[#111111] tabular-nums">
                      ~{formatINR(estimatedSavings)}
                    </span>
                  </div>
                )}
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#7b7b7b]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                  100% refundable if MOQ isn&apos;t met.
                </p>
              </div>

              <div className="pt-1">
                <div className="cb-hero-cta w-full">
                  <button type="submit" className="cb-hero-cta-btn w-full">
                    Pay {formatINR(totalFee)} & join pool
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

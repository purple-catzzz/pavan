import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Category } from '../types';

interface CreateRequestModalProps {
  isOpen: boolean;
  defaultCategory?: Category;
  onClose: () => void;
}

const CAR_TYPES = ['SUV', 'EV', 'Sedan', '7-Seater SUV'];
const SCHOOL_TYPES = ['Uniforms', 'Books & Kits', 'Bags', 'Tech & Stationery'];

export const CreateRequestModal: React.FC<CreateRequestModalProps> = ({
  isOpen,
  defaultCategory = 'cars',
  onClose,
}) => {
  const { createRequest, navigate, currentUser } = useStore();
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [subCategory, setSubCategory] = useState(
    defaultCategory === 'cars' ? CAR_TYPES[0] : SCHOOL_TYPES[0]
  );
  const [title, setTitle] = useState('');
  const [specsSummary, setSpecsSummary] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [city, setCity] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [desiredQuantity, setDesiredQuantity] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setCategory(defaultCategory);
    setSubCategory(defaultCategory === 'cars' ? CAR_TYPES[0] : SCHOOL_TYPES[0]);
    if (currentUser) {
      setBuyerName((prev) => prev || currentUser.name);
      setCity((prev) => prev || currentUser.city);
    }
  }, [isOpen, defaultCategory, currentUser]);

  if (!isOpen) return null;

  const isCar = category === 'cars';
  const typeOptions = isCar ? CAR_TYPES : SCHOOL_TYPES;

  const handleCategorySwitch = (next: Category) => {
    setCategory(next);
    setSubCategory(next === 'cars' ? CAR_TYPES[0] : SCHOOL_TYPES[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !buyerName.trim() || !city.trim()) return;

    createRequest({
      category,
      subCategory,
      title,
      specsSummary: specsSummary || (isCar ? 'Standard Variant · Factory Warranty' : 'Bulk Academic Quality'),
      buyerName,
      city,
      targetPrice: Math.max(1, Number(targetPrice) || (isCar ? 1200000 : 1000)),
      desiredQuantity: Math.max(1, Number(desiredQuantity) || (isCar ? 5 : 50)),
      notes: notes || 'Looking for the lowest verified seller quote with MOQ protection.',
    });

    setTitle('');
    setSpecsSummary('');
    setTargetPrice('');
    setDesiredQuantity('');
    setNotes('');
    onClose();
    navigate(category === 'cars' ? 'cars' : 'school');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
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
          Buyer request
        </p>
        <h2 className="mt-1 text-[22px] font-medium tracking-[-0.025em] text-[#111111]">
          Post a required product
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#7b7b7b]">
          Sellers can see your request and launch a live MOQ pool with their lowest price.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div className="inline-flex w-full rounded-full border border-[#e0e0da] bg-[#ededE8] p-1">
            <button
              type="button"
              onClick={() => handleCategorySwitch('cars')}
              className={`flex-1 rounded-full py-2 text-[12.5px] font-medium ${
                isCar ? 'bg-[#111111] text-white' : 'text-[#6f6f6a]'
              }`}
            >
              Car
            </button>
            <button
              type="button"
              onClick={() => handleCategorySwitch('school')}
              className={`flex-1 rounded-full py-2 text-[12.5px] font-medium ${
                !isCar ? 'bg-[#111111] text-white' : 'text-[#6f6f6a]'
              }`}
            >
              School item
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Product name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isCar ? 'Toyota Hyryder Hybrid V' : 'ICSE Class 9 Science Kit'}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">Type</label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              >
                {typeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
              Specs / variant / sizes
            </label>
            <input
              type="text"
              value={specsSummary}
              onChange={(e) => setSpecsSummary(e.target.value)}
              placeholder={isCar ? 'Automatic · Sunroof · White' : 'Cotton blend · Sizes 26–38'}
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Target price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder={isCar ? '1750000' : '850'}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Group qty *
              </label>
              <input
                type="number"
                required
                min={1}
                value={desiredQuantity}
                onChange={(e) => setDesiredQuantity(e.target.value)}
                placeholder={isCar ? '6' : '120'}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Your name *
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred delivery window, inclusions..."
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-1">
            <div className="cb-hero-cta w-full">
              <button type="submit" className="cb-hero-cta-btn w-full">
                Publish request
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

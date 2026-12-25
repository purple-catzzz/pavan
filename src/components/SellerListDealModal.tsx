import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { pickImageForDeal, useStore } from '../context/StoreContext';
import type { BuyerRequest, Category } from '../types';

interface SellerListDealModalProps {
  isOpen: boolean;
  defaultCategory?: Category;
  linkedRequest?: BuyerRequest | null;
  onClose: () => void;
}

const CAR_TYPES = ['SUV', 'EV', 'Sedan', '7-Seater SUV'];
const SCHOOL_TYPES = ['Uniforms', 'Books & Kits', 'Bags', 'Tech & Stationery'];

export const SellerListDealModal: React.FC<SellerListDealModalProps> = ({
  isOpen,
  defaultCategory = 'cars',
  linkedRequest = null,
  onClose,
}) => {
  const { createDeal, navigate, currentUser } = useStore();
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [subCategory, setSubCategory] = useState('SUV');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [city, setCity] = useState('');
  const [retailPrice, setRetailPrice] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [moq, setMoq] = useState('');
  const [commitmentFee, setCommitmentFee] = useState('');
  const [durationDays, setDurationDays] = useState('7');
  const [deliveryWindow, setDeliveryWindow] = useState('2 weeks after MOQ');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (linkedRequest) {
      const cat = linkedRequest.category;
      setCategory(cat);
      setSubCategory(linkedRequest.subCategory);
      setTitle(linkedRequest.title);
      setSubtitle(linkedRequest.specsSummary);
      setCity(linkedRequest.city);
      const estimatedRetail =
        cat === 'cars'
          ? Math.round(linkedRequest.targetPrice * 1.1)
          : Math.round(linkedRequest.targetPrice * 1.35);
      setRetailPrice(String(estimatedRetail));
      setOfferPrice(String(linkedRequest.targetPrice));
      setMoq(String(linkedRequest.desiredQuantity));
      setCommitmentFee(cat === 'cars' ? '10000' : '250');
      setNotes(`Direct response to buyer request by ${linkedRequest.buyerName}.`);
      setImagePreview('');
    } else {
      setCategory(defaultCategory);
      setSubCategory(defaultCategory === 'cars' ? CAR_TYPES[0] : SCHOOL_TYPES[0]);
      setTitle('');
      setSubtitle('');
      setCity('');
      setRetailPrice(defaultCategory === 'cars' ? '1850000' : '2500');
      setOfferPrice(defaultCategory === 'cars' ? '1690000' : '1650');
      setMoq(defaultCategory === 'cars' ? '8' : '100');
      setCommitmentFee(defaultCategory === 'cars' ? '10000' : '200');
      setNotes('');
      setImagePreview('');
    }
    setSellerName(currentUser?.businessName || currentUser?.name || '');
    setDurationDays('7');
  }, [isOpen, linkedRequest, defaultCategory, currentUser]);

  if (!isOpen) return null;

  const isCar = category === 'cars';
  const typeOptions = isCar ? CAR_TYPES : SCHOOL_TYPES;
  const resolvedPreview = imagePreview || pickImageForDeal(category, subCategory);

  const handleCategorySwitch = (next: Category) => {
    if (linkedRequest) return;
    setCategory(next);
    setSubCategory(next === 'cars' ? CAR_TYPES[0] : SCHOOL_TYPES[0]);
    setCommitmentFee(next === 'cars' ? '10000' : '200');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !sellerName.trim() || !offerPrice || !moq) return;

    const unitLabel = isCar ? 'car' : 'unit';
    createDeal({
      category,
      subCategory,
      title,
      subtitle:
        subtitle ||
        (isCar ? 'Authorized Group Deal · Warranty Included' : 'Bulk Mill-Direct Offer'),
      city: city || 'Pan-India',
      retailPrice: Math.max(Number(retailPrice) || 0, Number(offerPrice)),
      unitLabel,
      image: imagePreview || undefined,
      description:
        notes ||
        `Group deal uploaded by ${sellerName}. Pay a small refundable fee to lock your slot until MOQ is reached.`,
      durationDays: Math.max(1, Number(durationDays) || 7),
      linkedRequestId: linkedRequest?.id,
      initialBid: {
        sellerName,
        price: Number(offerPrice),
        moq: Math.max(1, Number(moq)),
        commitmentFee: Math.max(0, Number(commitmentFee) || 0),
        deliveryWindow: deliveryWindow || '2 weeks after MOQ',
        notes: notes || 'Verified lowest-price group offer.',
      },
    });

    onClose();
    navigate('seller');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-[#e5e5e0] bg-white p-6 shadow-2xl sm:p-8"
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
          {linkedRequest ? 'Launch from buyer request' : 'Upload to buyer catalog'}
        </p>
        <h2 className="mt-1 text-[22px] font-medium tracking-[-0.025em] text-[#111111]">
          {linkedRequest ? 'Launch deal from request' : 'Upload a car or school item'}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#7b7b7b]">
          Whatever you publish here immediately appears on the Buyer pages.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {/* Category toggle */}
          <div className="inline-flex w-full rounded-full border border-[#e0e0da] bg-[#ededE8] p-1">
            <button
              type="button"
              onClick={() => handleCategorySwitch('cars')}
              disabled={Boolean(linkedRequest)}
              className={`flex-1 rounded-full py-2 text-[12.5px] font-medium ${
                isCar ? 'bg-[#111111] text-white' : 'text-[#6f6f6a]'
              } disabled:opacity-70`}
            >
              Cars
            </button>
            <button
              type="button"
              onClick={() => handleCategorySwitch('school')}
              disabled={Boolean(linkedRequest)}
              className={`flex-1 rounded-full py-2 text-[12.5px] font-medium ${
                !isCar ? 'bg-[#111111] text-white' : 'text-[#6f6f6a]'
              } disabled:opacity-70`}
            >
              School items
            </button>
          </div>

          {/* Product Image Upload */}
          <div className="flex items-center gap-4 rounded-2xl border border-[#e5e5e0] bg-[#f7f7f5] p-3">
            <img
              src={resolvedPreview}
              alt="Preview"
              className="h-16 w-24 shrink-0 rounded-xl bg-white object-cover"
            />
            <div className="flex-1">
              <p className="text-[12px] font-medium text-[#111111]">Product photo</p>
              <p className="text-[11px] text-[#7b7b7b]">
                Upload your own photo or keep the default studio image.
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d6d6d0] bg-white px-3 py-1 text-[11.5px] font-medium text-[#111111] hover:border-[#111111]">
                <Upload className="h-3 w-3" />
                Choose image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Dealership / supplier *
              </label>
              <input
                type="text"
                required
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                City / hub *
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Product title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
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
              Subtitle / variant
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Retail (₹)
              </label>
              <input
                type="number"
                min={1}
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3 py-2.5 text-[13px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Group price *
              </label>
              <input
                type="number"
                required
                min={1}
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2.5 text-[13px] font-semibold tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">MOQ *</label>
              <input
                type="number"
                required
                min={1}
                value={moq}
                onChange={(e) => setMoq(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3 py-2.5 text-[13px] font-semibold tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Entry fee *
              </label>
              <input
                type="number"
                required
                min={0}
                value={commitmentFee}
                onChange={(e) => setCommitmentFee(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3 py-2.5 text-[13px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Delivery window
              </label>
              <input
                type="text"
                value={deliveryWindow}
                onChange={(e) => setDeliveryWindow(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                Open days
              </label>
              <input
                type="number"
                min={1}
                max={45}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] tabular-nums focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
              Details &amp; inclusions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-1">
            <div className="cb-hero-cta w-full">
              <button type="submit" className="cb-hero-cta-btn w-full">
                Publish live to buyers ({isCar ? 'Cars' : 'School Items'})
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

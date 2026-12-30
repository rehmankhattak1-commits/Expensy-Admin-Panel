import React, { useState, useEffect } from 'react';
import { Flyer } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';
import {
  Calendar,
  Clock,
  MapPin,
  Share2,
  Copy,
  Check,
  Ticket,
  Sparkles,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { isPdfFlyerAsset, downloadFlyerPdfAsset } from '../../utils/flyerUtils';

interface FlyerPreviewModalProps {
  flyer: Flyer | null;
  isOpen: boolean;
  onClose: () => void;
}

export const FlyerPreviewModal: React.FC<FlyerPreviewModalProps> = ({ flyer, isOpen, onClose }) => {
  const { stores, branches, categories, merchants, addToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [flyer?.id, isOpen]);

  if (!flyer) return null;

  const store = stores.find(s => s.id === flyer.storeId);
  const merchant = merchants.find(m => m.id === flyer.merchantId);
  const category = categories.find(c => c.id === flyer.categoryId);
  const assignedBranches = branches.filter(b => b.storeId === flyer.storeId && flyer.branchIds.includes(b.id));
  const isAssignedToMainStore = store ? flyer.branchIds.includes(store.id) : false;
  const assignedLocationCount = assignedBranches.length + (isAssignedToMainStore ? 1 : 0);

  const mediaList =
    flyer.images && flyer.images.length > 0
      ? flyer.images
      : flyer.image
        ? [flyer.image]
        : [];
  const safeIndex = activeIndex >= 0 && activeIndex < mediaList.length ? activeIndex : 0;
  const currentAsset = mediaList[safeIndex] || flyer.image;
  const hasMultiple = mediaList.length > 1;

  const handlePrev = () => {
    setActiveIndex(prev => (prev - 1 + mediaList.length) % mediaList.length);
  };

  const handleNext = () => {
    setActiveIndex(prev => (prev + 1) % mediaList.length);
  };

  const handleCopyCoupon = () => {
    if (flyer.couponCode) {
      navigator.clipboard.writeText(flyer.couponCode);
      setCopied(true);
      addToast('success', `Copied coupon code: ${flyer.couponCode}`);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mobile Flyer Preview"
      subtitle="How shoppers see your flyer in the Xamate App"
      maxWidth="md"
    >
      {/* Phone Mockup Frame */}
      <div className="mx-auto max-w-sm rounded-[32px] border-[8px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden text-slate-900 relative">
        {/* Notch */}
        <div className="w-28 h-4 bg-slate-900 mx-auto rounded-b-xl flex items-center justify-center">
          <div className="w-8 h-1 bg-slate-700 rounded-full"></div>
        </div>

        {/* Screen Content */}
        <div className="bg-slate-50 min-h-[520px] pb-6 flex flex-col">
          {/* Header Bar */}
          <div className="bg-white p-3 border-b border-slate-100 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <img
                src={store?.logo || merchant?.logo || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=100&q=80'}
                alt="Store Logo"
                className="w-9 h-9 rounded-full object-cover border border-blue-100 ring-2 ring-blue-50"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">
                  {store?.name || merchant?.businessName || 'Store Name'}
                </h4>
                <p className="text-[10px] text-[#4285F4] font-medium">{category?.name || 'Category'}</p>
              </div>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-100 text-[#4285F4] rounded-full border border-blue-200">
              Xamate Deal
            </span>
          </div>

          {/* Flyer Image / PDF Container */}
          <div className="relative aspect-[4/3] bg-slate-200 overflow-hidden group">
            {isPdfFlyerAsset(currentAsset) ? (
              <div className="w-full h-full bg-gradient-to-br from-rose-50 via-white to-blue-50 flex flex-col items-center justify-center p-5 text-center gap-2">
                <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center shadow-sm">
                  <FileText className="w-8 h-8" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                  PDF Flyer {hasMultiple ? `(${safeIndex + 1}/${mediaList.length})` : 'Catalog'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    downloadFlyerPdfAsset(
                      currentAsset,
                      hasMultiple ? `${flyer.title}-page-${safeIndex + 1}` : flyer.title
                    );
                    addToast('success', 'PDF flyer downloaded!');
                  }}
                  className="mt-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
              </div>
            ) : (
              <img
                src={currentAsset}
                alt={`${flyer.title} page ${safeIndex + 1}`}
                className="w-full h-full object-cover"
              />
            )}

            {/* Page counter badge */}
            {hasMultiple && (
              <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {safeIndex + 1} / {mediaList.length}
              </span>
            )}

            {flyer.discountPercentage > 0 && (
              <div className="absolute top-3 right-3 bg-gradient-to-r from-[#4285F4] to-blue-600 text-white font-extrabold text-sm px-3 py-1 rounded-full shadow-lg flex items-center gap-1 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                {flyer.discountPercentage}% OFF
              </div>
            )}

            {/* Carousel navigation arrows */}
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous flyer page"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900/90 text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next flyer page"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900/90 text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white">
              <span className="bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                <Calendar className="w-3 h-3 text-blue-200" />
                Valid: {flyer.startDate}
              </span>
              <span className="bg-rose-600/90 backdrop-blur-md px-2 py-0.5 rounded-md flex items-center gap-1 font-bold">
                <Clock className="w-3 h-3" />
                Expires: {flyer.expiryDate}
              </span>
            </div>
          </div>

          {/* Multi-page Thumbnail Strip */}
          {hasMultiple && (
            <div className="px-3 pt-2.5 flex items-center gap-1.5 overflow-x-auto bg-white border-b border-slate-100 pb-2">
              {mediaList.map((asset, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      isActive ? 'border-[#2563EB] scale-105' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                    title={`Page ${idx + 1}`}
                  >
                    {isPdfFlyerAsset(asset) ? (
                      <div className="w-full h-full bg-rose-50 flex flex-col items-center justify-center text-rose-600">
                        <FileText className="w-4 h-4" />
                        <span className="text-[8px] font-bold">PDF</span>
                      </div>
                    ) : (
                      <img src={asset} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Flyer Body Details */}
          <div className="p-4 space-y-3.5 flex-1">
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-snug">{flyer.title}</h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">{flyer.offerDetails}</p>
            </div>

            {/* Expiry Date Highlight Card */}
            <div className="p-2.5 bg-rose-50 border border-rose-200/80 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-rose-100 rounded-lg text-rose-700">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-rose-700 uppercase tracking-wider block">
                    Offer Expiry Date
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {flyer.expiryDate}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-extrabold rounded-md shadow-2xs">
                Limited Time
              </span>
            </div>

            {/* Coupon Code Callout */}
            {flyer.couponCode && (
              <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-[#4285F4]" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#4285F4] tracking-wider">PROMO CODE</span>
                    <p className="text-xs font-mono font-bold text-slate-900">{flyer.couponCode}</p>
                  </div>
                </div>
                <button
                  id="btn-copy-coupon"
                  onClick={handleCopyCoupon}
                  className="px-2.5 py-1 bg-[#4285F4] text-white text-[10px] font-semibold rounded-lg hover:bg-[#3367D6] transition-colors flex items-center gap-1 shadow-xs"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}

            {/* Applicable Store / Branches */}
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-[#4285F4]" />
                Available at Locations ({assignedLocationCount > 0 ? assignedLocationCount : 'All'}):
              </div>
              <div className="flex flex-wrap gap-1">
                {assignedLocationCount > 0 ? (
                  <>
                    {isAssignedToMainStore && store && (
                      <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-[#2563EB] rounded-md font-semibold">
                        Main Store: {store.name}
                      </span>
                    )}
                    {assignedBranches.map(b => (
                      <span key={b.id} className="text-[10px] px-2 py-0.5 bg-slate-200/80 text-slate-700 rounded-md font-medium">
                        {b.name} ({b.city})
                      </span>
                    ))}
                  </>
                ) : (
                  <span className="text-[10px] text-slate-500 italic">All Store Branches</span>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 pt-2 border-t border-slate-200 flex gap-2">
            <button
              id="btn-share-flyer"
              onClick={() => addToast('info', 'Simulated sharing flyer link!')}
              className="flex-1 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
            <button
              id="btn-claim-deal"
              onClick={() => addToast('success', 'Claimed flyer coupon successfully!')}
              className="flex-[2] py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md"
            >
              Claim Offer
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

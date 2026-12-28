import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OfferBanner } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import {
  Image as ImageIcon,
  Trash2,
  Power,
  UploadCloud,
  Store,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const PRESET_BANNER_IMAGES = [
  {
    label: 'Supermarket Special',
    url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Fashion & Style',
    url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Electronics Deals',
    url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Mega Savings',
    url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80'
  }
];

export const AppBannersManager: React.FC = () => {
  const {
    offerBanners,
    addOfferBanner,
    updateOfferBanner,
    deleteOfferBanner,
    stores,
    merchants,
    addToast,
    role,
    activeMerchant
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<OfferBanner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<OfferBanner | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  // Form states
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  const [imageFileSize, setImageFileSize] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeBanners = offerBanners.filter(
    b => String(b.status || '').toLowerCase() === 'active'
  );

  useEffect(() => {
    if (activeBanners.length <= 1) {
      setActiveSlide(0);
      return;
    }
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % activeBanners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  const safeSlideIndex = activeBanners.length > 0 ? activeSlide % activeBanners.length : 0;

  const handleOpenUploadModal = () => {
    setEditingBanner(null);
    setTitle('');
    setSubtitle('');
    setImageUrl('');
    setImageFileName('');
    setImageFileSize('');
    setSelectedMerchantId(activeMerchant?.id || merchants[0]?.id || '');
    setSelectedStoreId(stores[0]?.id || '');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleImageFileUpload = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      addToast('error', 'Please select a PNG, JPG, or WebP image from your gallery.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Banner image must be 5 MB or smaller.');
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const formattedSize =
      file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setImageFileName(file.name);
        setImageFileSize(formattedSize);
        addToast('success', `Banner image loaded: ${file.name}`);
      }
    };
    reader.onerror = () => {
      addToast('error', 'Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFileUpload(file);
  };

  const handleClearImage = () => {
    setImageUrl('');
    setImageFileName('');
    setImageFileSize('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleToggleStatus = (banner: OfferBanner) => {
    const currentlyActive = String(banner.status || '').toLowerCase() === 'active';
    const newStatus: OfferBanner['status'] = currentlyActive ? 'inactive' : 'active';
    updateOfferBanner(banner.id, { status: newStatus });
  };

  const handleConfirmDelete = () => {
    if (!bannerToDelete) return;
    deleteOfferBanner(bannerToDelete.id);
    setBannerToDelete(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      addToast('warning', 'Please enter a banner title.');
      return;
    }
    if (!imageUrl.trim()) {
      addToast('warning', 'Please upload a banner image from your device.');
      return;
    }

    const mId = selectedMerchantId || activeMerchant?.id || merchants[0]?.id || 'mer_1';
    const sId = selectedStoreId || stores.find(s => s.merchantId === mId)?.id || stores[0]?.id || 'st_1';

    if (editingBanner) {
      updateOfferBanner(editingBanner.id, {
        title: title.trim(),
        subtitle: subtitle.trim(),
        imageUrl: imageUrl.trim(),
        merchantId: mId,
        storeId: sId
      });
    } else {
      addOfferBanner({
        merchantId: mId,
        storeId: sId,
        title: title.trim(),
        subtitle: subtitle.trim(),
        imageUrl: imageUrl.trim(),
        priority: offerBanners.length + 1,
        status: 'active',
        startDate: new Date().toISOString().split('T')[0],
        expiryDate: '2026-12-31'
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-[#4285F4] rounded-2xl border border-blue-100">
              <ImageIcon className="w-6 h-6" />
            </div>
            App Banner
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Upload and manage promotional application banners.
          </p>
        </div>

        <button
          id="btn-upload-app-banner-trigger"
          onClick={handleOpenUploadModal}
          className="px-4 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          Upload App Banner
        </button>
      </div>

      {/* Live App Sales & Offers Landscape Slider Preview */}
      {activeBanners.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black text-slate-900">Sales & Offers Slider Preview</h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Live landscape carousel showing active banners ({activeBanners.length})
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#1E62EC] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
              {safeSlideIndex + 1} / {activeBanners.length}
            </span>
          </div>

          <div className="relative aspect-[16/7] sm:aspect-[21/7] rounded-2xl overflow-hidden bg-slate-900">
            <img
              src={activeBanners[safeSlideIndex].imageUrl}
              alt={activeBanners[safeSlideIndex].title}
              className="w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4 sm:p-6 text-white">
              <h3 className="text-base sm:text-xl font-black leading-tight drop-shadow">
                {activeBanners[safeSlideIndex].title}
              </h3>
              {activeBanners[safeSlideIndex].subtitle && (
                <p className="text-xs sm:text-sm text-white/90 font-medium mt-0.5 line-clamp-1 drop-shadow">
                  {activeBanners[safeSlideIndex].subtitle}
                </p>
              )}
            </div>

            {activeBanners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(prev => (prev - 1 + activeBanners.length) % activeBanners.length)
                  }
                  aria-label="Previous banner"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide(prev => (prev + 1) % activeBanners.length)}
                  aria-label="Next banner"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2.5 right-4 flex items-center gap-1.5">
                  {activeBanners.map((ab, idx) => (
                    <button
                      key={ab.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === safeSlideIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Section Title */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-black text-slate-900 tracking-tight">All App Banners</h2>
          <p className="text-xs text-slate-500 font-medium">
            Manage status (Activate/Deactivate) or delete uploaded application banners.
          </p>
        </div>
        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 whitespace-nowrap shrink-0">
          Total Banners: {offerBanners.length}
        </span>
      </div>

      {/* Uploaded Banners Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {offerBanners.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="w-12 h-12 bg-blue-50 text-[#4285F4] rounded-full flex items-center justify-center mx-auto">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base font-black text-slate-800">No App Banners uploaded yet.</p>
              <p className="text-xs text-slate-500 mt-1">Upload your first sliding promotional banner for the application.</p>
            </div>
            <button
              onClick={handleOpenUploadModal}
              className="px-4 py-2 bg-[#4285F4] text-white text-xs font-bold rounded-xl shadow-sm hover:bg-[#3367D6] transition-all"
            >
              Upload App Banner
            </button>
          </div>
        ) : (
          offerBanners.map(b => {
            const linkedMerchant = merchants.find(m => m.id === b.merchantId);
            const linkedStore = stores.find(s => s.id === b.storeId);
            const isActive = String(b.status || '').toLowerCase() === 'active';

            return (
              <div
                key={b.id}
                className={`bg-white rounded-3xl border overflow-hidden transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                  isActive ? 'border-slate-200/90' : 'border-rose-200 bg-slate-50/70'
                }`}
              >
                <div>
                  {/* Banner Image Preview */}
                  <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden group">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className={`w-full h-full object-cover transition-all duration-300 ${
                        isActive ? 'group-hover:scale-105' : 'grayscale opacity-65'
                      }`}
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <StatusBadge status={isActive ? 'active' : 'inactive'} size="sm" />
                    </div>
                  </div>

                  {/* Banner Info */}
                  <div className="p-4 space-y-2">
                    <h3 className={`text-sm font-black leading-snug ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                      {b.title}
                    </h3>
                    {b.subtitle && (
                      <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
                        {b.subtitle}
                      </p>
                    )}

                    {(linkedMerchant || linkedStore) && (
                      <div className="pt-2 flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                        <Store className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
                        <span className="truncate">
                          {linkedStore?.name || linkedMerchant?.businessName || 'All Stores'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Action Options: Activate / Deactivate & Delete */}
                <div className="p-4 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {/* Deactivate / Activate Button */}
                    <button
                      type="button"
                      id={`btn-toggle-status-${b.id}`}
                      onClick={() => handleToggleStatus(b)}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      id={`btn-delete-app-banner-${b.id}`}
                      onClick={() => setBannerToDelete(b)}
                      className="py-2.5 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all border border-rose-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                      title="Delete Banner"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload / Edit App Banner Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingBanner ? 'Edit App Banner' : 'Upload App Banner'}
          subtitle="Add top sliding promotional banner for the application header"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Title */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Banner Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-app-banner-title"
                type="text"
                required
                placeholder="e.g. Grand Summer Shopping Fest"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-[#4285F4]"
              />
            </div>

            {/* Subtitle */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">Subtitle / Callout</label>
              <input
                id="input-app-banner-subtitle"
                type="text"
                placeholder="e.g. Up to 50% OFF on all supermarket essentials"
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-[#4285F4]"
              />
            </div>

            {/* Banner Image Upload (Gallery / Device) */}
            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Upload Banner Image <span className="text-rose-500">*</span>
              </label>

              <input
                ref={fileInputRef}
                id="input-app-banner-file"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleFileInputChange}
                className="hidden"
              />

              {!imageUrl ? (
                <div
                  onDragOver={e => {
                    e.preventDefault();
                    setIsDraggingImage(true);
                  }}
                  onDragLeave={() => setIsDraggingImage(false)}
                  onDrop={e => {
                    e.preventDefault();
                    setIsDraggingImage(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleImageFileUpload(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                    isDraggingImage
                      ? 'border-[#4285F4] bg-blue-50/60'
                      : 'border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-[#4285F4]'
                  }`}
                >
                  <UploadCloud className="w-9 h-9 text-[#4285F4] mb-2" />
                  <p className="text-xs font-black text-slate-800">
                    Tap to upload banner image from Gallery / Device
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium mt-1">
                    Landscape recommended (16:9 / 1200×500 px) • PNG, JPG, WebP (Max 5 MB)
                  </p>
                </div>
              ) : (
                <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="aspect-[16/7] rounded-xl overflow-hidden bg-slate-200 relative">
                    <img src={imageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-800 truncate">
                        {imageFileName || 'Selected Sample Banner'}
                      </p>
                      {imageFileSize && (
                        <p className="text-[10px] text-slate-400 font-semibold">{imageFileSize}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        id="btn-change-app-banner-image"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        Change Image
                      </button>
                      <button
                        type="button"
                        id="btn-remove-app-banner-image"
                        onClick={handleClearImage}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Preset Sample Images */}
              <div className="mt-3 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 block">Quick Sample Banner Images:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_BANNER_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.url);
                        setImageFileName(preset.label);
                        setImageFileSize('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className={`p-1.5 border rounded-xl text-left transition-all relative overflow-hidden group cursor-pointer ${
                        imageUrl === preset.url ? 'border-[#4285F4] bg-blue-50/50 ring-2 ring-blue-400' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-12 object-cover rounded-lg mb-1" />
                      <span className="text-[10px] font-bold text-slate-700 block truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Target Store Selection (Optional) */}
            {role === 'super_admin' && merchants.length > 0 && (
              <div>
                <label className="block font-bold text-slate-800 mb-1">Assign to Merchant / Store</label>
                <select
                  id="select-app-banner-merchant"
                  value={selectedMerchantId}
                  onChange={e => {
                    setSelectedMerchantId(e.target.value);
                    const firstStore = stores.find(s => s.merchantId === e.target.value);
                    if (firstStore) setSelectedStoreId(firstStore.id);
                  }}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-[#4285F4] bg-white"
                >
                  {merchants.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.businessName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Form Actions */}
            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                id="btn-cancel-app-banner-modal"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-app-banner-modal"
                className="px-5 py-2.5 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-sm transition-all cursor-pointer"
              >
                {editingBanner ? 'Save Changes' : 'Upload Banner'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal (replaces blocked window.confirm) */}
      {bannerToDelete && (
        <Modal
          isOpen={!!bannerToDelete}
          onClose={() => setBannerToDelete(null)}
          title="Delete App Banner"
          subtitle={`Are you sure you want to permanently delete "${bannerToDelete.title}"?`}
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
              <img
                src={bannerToDelete.imageUrl}
                alt={bannerToDelete.title}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-600 font-medium">
              This action will immediately remove the banner from the application and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                id="btn-cancel-delete-app-banner"
                onClick={() => setBannerToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-app-banner"
                onClick={handleConfirmDelete}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Banner
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

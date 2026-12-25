import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OfferBanner } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import {
  Image as ImageIcon,
  Trash2,
  Power,
  UploadCloud,
  Store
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

  // Form states
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_BANNER_IMAGES[0].url);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');

  const handleOpenUploadModal = () => {
    setEditingBanner(null);
    setTitle('');
    setSubtitle('');
    setImageUrl(PRESET_BANNER_IMAGES[0].url);
    setSelectedMerchantId(activeMerchant?.id || merchants[0]?.id || '');
    setSelectedStoreId(stores[0]?.id || '');
    setIsModalOpen(true);
  };

  const handleToggleStatus = (banner: OfferBanner) => {
    const newStatus = banner.status === 'active' ? 'inactive' : 'active';
    updateOfferBanner(banner.id, { status: newStatus });
    addToast(
      newStatus === 'active' ? 'success' : 'info',
      `Banner "${banner.title}" is now ${newStatus === 'active' ? 'Activated' : 'Deactivated'}.`
    );
  };

  const handleDelete = (banner: OfferBanner) => {
    if (window.confirm(`Are you sure you want to delete banner "${banner.title}"?`)) {
      deleteOfferBanner(banner.id);
      addToast('success', `Banner "${banner.title}" deleted.`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      addToast('warning', 'Please provide a title and image URL for the banner.');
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
      addToast('success', 'App Banner updated successfully!');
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
      addToast('success', 'New App Banner uploaded and activated!');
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

      {/* Section Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight">All App Banners</h2>
          <p className="text-xs text-slate-500 font-medium">
            Manage status (Activate/Deactivate) or delete uploaded application banners.
          </p>
        </div>
        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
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
            const isActive = b.status === 'active';

            return (
              <div
                key={b.id}
                className={`bg-white rounded-3xl border overflow-hidden transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                  isActive ? 'border-slate-200/90' : 'border-slate-300 bg-slate-50/50 opacity-80'
                }`}
              >
                <div>
                  {/* Banner Image Preview */}
                  <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden group">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <StatusBadge status={b.status} size="sm" />
                    </div>
                  </div>

                  {/* Banner Info */}
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-black text-slate-900 leading-snug">{b.title}</h3>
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
                      id={`btn-toggle-status-${b.id}`}
                      onClick={() => handleToggleStatus(b)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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
                      id={`btn-delete-app-banner-${b.id}`}
                      onClick={() => handleDelete(b)}
                      className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all border border-rose-200 flex items-center justify-center gap-1.5 cursor-pointer"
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

            {/* Banner Image URL */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Banner Image URL <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-app-banner-url"
                type="url"
                required
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-[#4285F4]"
              />

              {/* Preset Sample Images */}
              <div className="mt-2 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 block">Quick Sample Banner Images:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_BANNER_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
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
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-[#4285F4]"
                >
                  {merchants.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.businessName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Live Modal Image Preview */}
            {imageUrl && (
              <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Image Preview:</span>
                <div className="aspect-[21/9] rounded-xl overflow-hidden bg-slate-200">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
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
    </div>
  );
};

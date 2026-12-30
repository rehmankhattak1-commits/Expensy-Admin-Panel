import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OfferBanner } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Image as ImageIcon, Plus, Edit3, Trash2, Calendar, Sparkles } from 'lucide-react';

export const OfferBannersManager: React.FC = () => {
  const {
    activeMerchant,
    stores,
    offerBanners,
    addOfferBanner,
    updateOfferBanner,
    deleteOfferBanner
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<OfferBanner | null>(null);

  if (!activeMerchant) return null;

  const myStores = stores.filter(s => s.merchantId === activeMerchant.id);
  const myBanners = offerBanners.filter(b => b.merchantId === activeMerchant.id);

  const [storeId, setStoreId] = useState(myStores[0]?.id || '');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80');
  const [priority, setPriority] = useState<number>(1);
  const [startDate, setStartDate] = useState('2026-08-01');
  const [expiryDate, setExpiryDate] = useState('2026-08-30');

  const handleOpenAdd = () => {
    setEditingBanner(null);
    setStoreId(myStores[0]?.id || '');
    setTitle('');
    setSubtitle('');
    setImageUrl('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80');
    setPriority(1);
    setStartDate('2026-08-01');
    setExpiryDate('2026-08-30');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: OfferBanner) => {
    setEditingBanner(b);
    setStoreId(b.storeId);
    setTitle(b.title);
    setSubtitle(b.subtitle);
    setImageUrl(b.imageUrl);
    setPriority(b.priority);
    setStartDate(b.startDate);
    setExpiryDate(b.expiryDate);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !storeId) return;

    if (editingBanner) {
      updateOfferBanner(editingBanner.id, {
        storeId,
        title,
        subtitle,
        imageUrl,
        priority: Number(priority),
        startDate,
        expiryDate
      });
    } else {
      addOfferBanner({
        merchantId: activeMerchant.id,
        storeId,
        title,
        subtitle,
        imageUrl,
        priority: Number(priority),
        status: 'active',
        startDate,
        expiryDate
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#4285F4] shrink-0" />
            <span>Offer Banners</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Create high-impact promotional hero banners displayed on the consumer app homepage.
          </p>
        </div>
        <button
          id="btn-add-offer-banner-trigger"
          onClick={handleOpenAdd}
          className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Offer Banner
        </button>
      </div>

      {/* Offer Banner Cards - Reduced Width & Upgraded UI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {myBanners.length === 0 ? (
          <div className="col-span-full p-10 text-center bg-white rounded-3xl border border-slate-200/90 shadow-sm">
            <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-black text-slate-800">No offer banners created yet.</p>
          </div>
        ) : (
          myBanners.map(b => (
            <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 bg-slate-900/85 backdrop-blur-md text-white font-mono font-black text-[10px] rounded-full shadow-xs">
                      Priority #{b.priority}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-black text-slate-900 leading-tight">{b.title}</h3>
                    <StatusBadge status={b.status} size="sm" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">{b.subtitle || 'Promotional hero banner displayed on application homepage.'}</p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                    <Calendar className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
                    {b.startDate} - {b.expiryDate}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      id={`btn-edit-banner-${b.id}`}
                      onClick={() => handleOpenEdit(b)}
                      className="p-1.5 text-slate-600 hover:text-[#4285F4] hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Banner"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-banner-${b.id}`}
                      onClick={() => {
                        if (window.confirm(`Delete banner "${b.title}"?`)) {
                          deleteOfferBanner(b.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingBanner ? 'Edit Offer Banner' : 'Create Offer Banner'}
          subtitle="Configure promotional hero banner display details"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Store *</label>
              <select
                id="select-banner-store"
                value={storeId}
                onChange={e => setStoreId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold"
              >
                {myStores.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Banner Title *</label>
              <input
                id="input-banner-title"
                type="text"
                required
                placeholder="e.g. Grand Carnival Sale"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subtitle / Callout</label>
              <input
                id="input-banner-subtitle"
                type="text"
                placeholder="e.g. Save up to 50% on household items"
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Banner Image URL</label>
              <input
                id="input-banner-image"
                type="url"
                required
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Priority Order</label>
                <input
                  id="input-banner-priority"
                  type="number"
                  min={1}
                  value={priority}
                  onChange={e => setPriority(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  id="input-banner-start"
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expiry Date</label>
                <input
                  id="input-banner-expiry"
                  type="date"
                  value={expiryDate}
                  onChange={e => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                id="btn-cancel-banner-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-banner-modal"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-xs"
              >
                {editingBanner ? 'Save Changes' : 'Create Offer Banner'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

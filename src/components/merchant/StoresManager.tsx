import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Store as StoreType } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Store, Plus, Edit3, Trash2, GitBranch, FileText, Upload, Image as ImageIcon, X } from 'lucide-react';
import { COUNTRIES } from '../../data/countries';

const DEFAULT_STORE_LOGO = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80';

export const StoresManager: React.FC = () => {
  const {
    activeMerchant,
    stores,
    branches,
    flyers,
    addStore,
    updateStore,
    deleteStore,
    addToast,
    setActiveNav
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [logo, setLogo] = useState(DEFAULT_STORE_LOGO);
  const [logoFileName, setLogoFileName] = useState('');
  const [category, setCategory] = useState('Hypermarket & Grocery');
  const [country, setCountry] = useState(activeMerchant?.country || 'United Arab Emirates');
  const [description, setDescription] = useState('');

  if (!activeMerchant) return null;

  const myStores = stores.filter(s => s.merchantId === activeMerchant.id);

  const handleOpenAdd = () => {
    setEditingStore(null);
    setName('');
    setLogo('');
    setLogoFileName('');
    setCategory('Hypermarket & Grocery');
    setCountry(activeMerchant?.country || 'United Arab Emirates');
    setDescription('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: StoreType) => {
    setEditingStore(s);
    setName(s.name);
    setLogo(s.logo || '');
    setLogoFileName('');
    setCategory(s.category);
    setCountry(s.country || activeMerchant?.country || 'United Arab Emirates');
    setDescription(s.description);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('error', 'Please select a valid image file (JPG, PNG, WEBP).');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setLogo(reader.result);
        setLogoFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogo('');
    setLogoFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const finalLogo = logo || DEFAULT_STORE_LOGO;

    if (editingStore) {
      updateStore(editingStore.id, {
        name,
        logo: finalLogo,
        category,
        country,
        description
      });
    } else {
      addStore({
        merchantId: activeMerchant.id,
        name,
        logo: finalLogo,
        category,
        country,
        description,
        status: 'active'
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Store className="w-6 h-6 text-[#4285F4]" />
            My Stores
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Create and manage your store entities and brand profiles.
          </p>
        </div>
        <button
          id="btn-add-store-trigger"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Store
        </button>
      </div>

      {/* Stores List - Reduced Card Width with Grid layout & Upgraded UI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {myStores.length === 0 ? (
          <div className="col-span-full p-10 text-center bg-white rounded-3xl border border-slate-200/90 shadow-sm">
            <Store className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-black text-slate-800">No stores created yet.</p>
            <button
              onClick={handleOpenAdd}
              className="mt-3 px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl shadow-xs"
            >
              Add Your First Store
            </button>
          </div>
        ) : (
          myStores.map(s => {
            const storeBranches = branches.filter(b => b.storeId === s.id);
            const storeFlyers = flyers.filter(f => f.storeId === s.id);

            return (
              <div key={s.id} className="bg-white rounded-3xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group">
                <div className="w-full h-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 absolute top-0 left-0 right-0"></div>
                
                <div className="space-y-3 pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={s.logo} alt={s.name} className="w-11 h-11 rounded-2xl object-cover border border-slate-200/80 shadow-2xs shrink-0 group-hover:scale-105 transition-transform" />
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-slate-900 truncate">{s.name}</h3>
                        <div className="flex flex-wrap items-center gap-1 mt-0.5">
                          <span className="inline-block text-[10px] font-extrabold text-[#4285F4] bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
                            {s.category}
                          </span>
                          {s.country && (
                            <span className="inline-block text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                              🌍 {s.country}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={s.status} size="sm" />
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">{s.description || 'No description added for this store entity.'}</p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      id={`btn-store-branches-${s.id}`}
                      onClick={() => setActiveNav('branches')}
                      className="flex items-center justify-between gap-1.5 p-2 bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-200/80 rounded-xl transition-colors cursor-pointer text-left w-full"
                      title="View branches"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <GitBranch className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span className="font-extrabold text-indigo-950 text-[11px] truncate">
                          {storeBranches.length} {storeBranches.length === 1 ? 'Branch' : 'Branches'}
                        </span>
                      </span>
                    </button>
                    <div className="flex items-center gap-1.5 p-2 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                      <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-extrabold text-emerald-950 text-[11px]">{storeFlyers.length} Active Flyers</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">ID: {s.id.slice(0, 8)}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      id={`btn-edit-store-${s.id}`}
                      onClick={() => handleOpenEdit(s)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      id={`btn-delete-store-${s.id}`}
                      onClick={() => {
                        if (window.confirm(`Delete store "${s.name}"?`)) {
                          deleteStore(s.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Store"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Store Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingStore ? 'Edit Store Details' : 'Create New Store'}
          subtitle="Define store entity name, branding logo, and category"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Name *</label>
              <input
                id="input-store-name"
                type="text"
                required
                placeholder="e.g. HyperStar Supermarket"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Category *</label>
              <input
                id="input-store-category"
                type="text"
                required
                placeholder="e.g. Hypermarket & Grocery"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Country / Region *</label>
              <select
                id="select-store-country"
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white text-slate-800 focus:ring-2 focus:ring-[#4285F4]"
              >
                <optgroup label="Middle East">
                  {COUNTRIES.filter(c => c.region === 'Middle East').map(c => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="North America">
                  {COUNTRIES.filter(c => c.region === 'North America').map(c => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Europe">
                  {COUNTRIES.filter(c => c.region === 'Europe').map(c => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Asia & Other">
                  {COUNTRIES.filter(c => c.region === 'Asia & Other').map(c => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Store Logo</label>
              <input
                ref={fileInputRef}
                id="input-store-logo"
                type="file"
                accept="image/*"
                onChange={handleLogoFileChange}
                className="hidden"
              />
              <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                  {logo ? (
                    <img src={logo} alt={name || 'Store logo preview'} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      id="btn-upload-store-logo"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {logo ? 'Change Logo' : 'Upload Logo'}
                    </button>
                    {logo && (
                      <button
                        type="button"
                        id="btn-remove-store-logo"
                        onClick={handleRemoveLogo}
                        className="px-2.5 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {logoFileName ? logoFileName : 'PNG, JPG, or WEBP (max 5 MB)'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                id="textarea-store-desc"
                rows={3}
                placeholder="Brief description of products sold..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                id="btn-cancel-store-modal"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-store-modal"
                className="px-5 py-2 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-xs"
              >
                {editingStore ? 'Save Changes' : 'Create Store'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

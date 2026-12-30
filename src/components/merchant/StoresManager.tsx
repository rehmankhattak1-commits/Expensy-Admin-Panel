import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Store as StoreType, SubscriptionPlanTier, PaymentRecord } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { CategorySelect } from '../common/CategorySelect';
import { StoreLocationField, getSafeMapUrl } from '../common/StoreLocationField';
import { formatMoney } from '../../utils/geoCurrency';
import {
  Store,
  Plus,
  Edit3,
  Trash2,
  GitBranch,
  FileText,
  Upload,
  Image as ImageIcon,
  X,
  Crown,
  Check,
  Banknote,
  Landmark,
  CreditCard,
  Wallet,
  Calendar,
  AlertCircle,
  Clock,
  Receipt,
  MapPin
} from 'lucide-react';
import { COUNTRIES } from '../../data/countries';

const DEFAULT_STORE_LOGO = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80';

const PAYMENT_METHOD_OPTIONS: {
  value: PaymentRecord['paymentMethod'];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'Cash', label: 'Cash', icon: Banknote },
  { value: 'Bank Transfer', label: 'Bank Transfer', icon: Landmark },
  { value: 'Credit Card', label: 'Credit Card', icon: CreditCard },
  { value: 'Stripe', label: 'Stripe', icon: Wallet },
  { value: 'PayPal', label: 'PayPal', icon: Wallet }
];

const getOneYearLater = (startDate: string): string => {
  const base = new Date(startDate);
  if (Number.isNaN(base.getTime())) return startDate;
  base.setFullYear(base.getFullYear() + 1);
  return base.toISOString().split('T')[0];
};

export const StoresManager: React.FC = () => {
  const {
    activeMerchant,
    stores,
    branches,
    flyers,
    plans,
    categories,
    settings,
    addStore,
    updateStore,
    deleteStore,
    addCategory,
    addToast,
    setActiveNav
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [logo, setLogo] = useState(DEFAULT_STORE_LOGO);
  const [logoFileName, setLogoFileName] = useState('');
  const [category, setCategory] = useState('Hypermarket & Grocery');
  const [country, setCountry] = useState(activeMerchant?.country || 'United Arab Emirates');
  const [description, setDescription] = useState('');
  const [locationUrl, setLocationUrl] = useState('');

  // Subscription & Payment state (for new store requests)
  const today = new Date().toISOString().split('T')[0];
  const [selectedPlanTier, setSelectedPlanTier] = useState<SubscriptionPlanTier>(
    activeMerchant?.subscriptionPlan || plans[0]?.name || 'Professional'
  );
  const [subscriptionStart, setSubscriptionStart] = useState(today);
  const [subscriptionEnd, setSubscriptionEnd] = useState(getOneYearLater(today));
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentReceipt, setPaymentReceipt] = useState('');
  const [paymentReceiptName, setPaymentReceiptName] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const availableCategories = React.useMemo(() => {
    const merchantId = activeMerchant?.id || '';
    const visible = categories.filter(
      c => c.merchantId === 'global' || c.merchantId === merchantId
    );
    const seen = new Set<string>();
    const list = visible.filter(c => {
      const key = (c.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (
      category &&
      category.trim() &&
      !seen.has(category.trim().toLowerCase())
    ) {
      return [
        {
          id: '__current__',
          merchantId,
          name: category.trim(),
          icon: 'Tag',
          description: 'Current store category'
        },
        ...list
      ];
    }
    return list;
  }, [categories, activeMerchant?.id, category]);

  if (!activeMerchant) return null;

  const myStores = stores.filter(s => s.merchantId === activeMerchant.id);
  const selectedPlanObj = plans.find(p => p.name === selectedPlanTier) || plans[0];

  const selectedCategoryId =
    availableCategories.find(
      c => c.name.trim().toLowerCase() === (category || '').trim().toLowerCase()
    )?.id ||
    availableCategories[0]?.id ||
    '';

  const handleOpenAdd = () => {
    const start = new Date().toISOString().split('T')[0];
    setEditingStore(null);
    setName('');
    setLogo('');
    setLogoFileName('');
    setCategory(
      categories.find(c => c.merchantId === 'global' || c.merchantId === activeMerchant.id)?.name ||
        'Consumer Electronics'
    );
    setCountry(activeMerchant?.country || settings.currencyCountry || 'Qatar');
    setDescription('');
    setLocationUrl(activeMerchant?.locationUrl || '');
    setSelectedPlanTier(activeMerchant?.subscriptionPlan || plans[0]?.name || 'Professional');
    setSubscriptionStart(start);
    setSubscriptionEnd(getOneYearLater(start));
    setPaymentMethod('Bank Transfer');
    setPaymentReference('');
    setPaymentReceipt('');
    setPaymentReceiptName('');
    setPaymentNotes('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (receiptInputRef.current) receiptInputRef.current.value = '';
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
    setLocationUrl(s.locationUrl || '');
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

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const valid = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!valid) {
      addToast('error', 'Please upload an image (PNG, JPG, WEBP) or PDF receipt.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Receipt file must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setPaymentReceipt(reader.result);
        setPaymentReceiptName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogo('');
    setLogoFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveReceipt = () => {
    setPaymentReceipt('');
    setPaymentReceiptName('');
    if (receiptInputRef.current) receiptInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalLogo = logo || DEFAULT_STORE_LOGO;

    if (editingStore) {
      updateStore(editingStore.id, {
        name: name.trim(),
        logo: finalLogo,
        category: category.trim(),
        country,
        description: description.trim(),
        locationUrl: locationUrl.trim() || undefined
      });
    } else {
      addStore({
        merchantId: activeMerchant.id,
        name: name.trim(),
        logo: finalLogo,
        category: category.trim(),
        country,
        description: description.trim(),
        locationUrl: locationUrl.trim() || undefined,
        status: 'pending_approval',
        approvalStatus: 'pending',
        subscriptionPlan: selectedPlanObj?.name || selectedPlanTier,
        planPrice: selectedPlanObj?.pricePerMonth || 0,
        subscriptionStart,
        subscriptionEnd,
        paymentMethod,
        paymentReference: paymentReference.trim() || undefined,
        paymentReceipt: paymentReceipt || undefined,
        paymentReceiptName: paymentReceiptName || undefined,
        paymentNotes: paymentNotes.trim() || undefined
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Store className="w-5 h-5 sm:w-6 sm:h-6 text-[#4285F4] shrink-0" />
            <span>My Stores</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Create and manage your store entities and brand profiles.
          </p>
        </div>
        <button
          id="btn-add-store-trigger"
          onClick={handleOpenAdd}
          className="w-full sm:w-auto justify-center shrink-0 px-4 py-2.5 sm:py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {myStores.length > 0 ? 'Request New Store' : 'Add Store'}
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

                  {getSafeMapUrl(s.locationUrl) && (
                    <a
                      href={getSafeMapUrl(s.locationUrl)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1E62EC] border border-blue-200 text-[11px] font-bold transition-colors w-fit"
                    >
                      <MapPin className="w-3 h-3" />
                      Open Store Location
                    </a>
                  )}

                  {s.subscriptionPlan && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold">
                        <Crown className="w-3 h-3" />
                        {s.subscriptionPlan}
                        {typeof s.planPrice === 'number' && s.planPrice > 0
                          ? ` • ${formatMoney(s.planPrice, settings.currencySymbol)}/mo`
                          : ''}
                      </span>
                      {s.paymentMethod && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                          <CreditCard className="w-3 h-3" />
                          {s.paymentMethod}
                        </span>
                      )}
                    </div>
                  )}

                  {s.status === 'pending_approval' && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-800 font-medium">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>Submitted for Super Admin approval. You will be notified once reviewed.</span>
                    </div>
                  )}

                  {s.status === 'rejected' && (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-[11px] text-rose-800 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <span>Rejected{s.rejectionReason ? `: ${s.rejectionReason}` : '.'}</span>
                    </div>
                  )}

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

      {/* Add / Request New Store / Edit Store Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingStore ? 'Edit Store Details' : 'Request New Store'}
          subtitle={
            editingStore
              ? 'Update store entity name, branding logo, and category'
              : 'Enter store details, choose a subscription plan, and add payment details for Super Admin approval'
          }
          maxWidth={editingStore ? 'md' : '2xl'}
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
              <CategorySelect
                id="select-store-category"
                categories={availableCategories}
                value={selectedCategoryId}
                onChange={catId => {
                  const chosen = availableCategories.find(c => c.id === catId);
                  if (chosen) setCategory(chosen.name);
                }}
                onCreateCategory={newName => {
                  const created = addCategory({
                    merchantId: activeMerchant.id,
                    name: newName,
                    icon: 'Tag',
                    description: 'Custom merchant category',
                    color: '#4285F4'
                  });
                  setCategory(created.name);
                }}
                placeholder="Search or select a category..."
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
              <StoreLocationField
                id="input-store-location"
                value={locationUrl}
                onChange={setLocationUrl}
              />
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

            {!editingStore && (
              <>
                {/* Subscription Plan Selection */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg border border-purple-100">
                      <Crown className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        Select Subscription Plan *
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Choose a package for this new store
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {plans.map(p => {
                      const isSelected = selectedPlanTier === p.name;
                      const isPopular = p.name === 'Professional';
                      let selectedClass = 'border-slate-200 hover:border-slate-300 bg-white';
                      let iconColor = 'bg-slate-100 text-slate-500';
                      if (p.name === 'Starter') {
                        iconColor = 'bg-blue-50 text-blue-600';
                        if (isSelected) selectedClass = 'border-[#1E62EC] bg-blue-50/30 ring-2 ring-[#1E62EC]/20';
                      } else if (p.name === 'Professional') {
                        iconColor = 'bg-purple-50 text-purple-600';
                        if (isSelected) selectedClass = 'border-purple-500 bg-purple-50/30 ring-2 ring-purple-500/20';
                      } else if (p.name === 'Enterprise') {
                        iconColor = 'bg-emerald-50 text-emerald-600';
                        if (isSelected) selectedClass = 'border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20';
                      }

                      return (
                        <button
                          key={p.id}
                          type="button"
                          id={`btn-store-plan-${p.name.toLowerCase()}`}
                          onClick={() => setSelectedPlanTier(p.name)}
                          className={`p-3.5 rounded-2xl border text-left transition-all relative cursor-pointer ${selectedClass}`}
                        >
                          {isSelected && (
                            <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#1E62EC] text-white flex items-center justify-center shadow-2xs">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                          <div className="flex items-center gap-2 pr-6">
                            <span className={`p-1.5 rounded-lg ${iconColor}`}>
                              <Crown className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-black text-slate-900">{p.name}</span>
                          </div>
                          {isPopular && (
                            <span className="inline-block mt-1.5 bg-purple-500 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md tracking-wider">
                              Popular
                            </span>
                          )}
                          <div className="text-lg font-black text-slate-950 mt-2">
                            {formatMoney(p.pricePerMonth, settings.currencySymbol)}
                            <span className="text-[10px] font-semibold text-slate-400"> /mo</span>
                          </div>
                          <ul className="mt-2 pt-2 border-t border-slate-100 space-y-1 text-[10px] text-slate-600">
                            <li>Max Stores: <span className="font-bold text-slate-800">{p.maxStores}</span></li>
                            <li>Max Branches: <span className="font-bold text-slate-800">{p.maxBranches}</span></li>
                            <li>Max Flyers: <span className="font-bold text-slate-800">{p.maxFlyers}</span></li>
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Details */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        Payment Details
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Specify how you are paying so Admin can verify & approve quickly
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Plan Start Date
                      </label>
                      <input
                        type="date"
                        value={subscriptionStart}
                        onChange={e => {
                          setSubscriptionStart(e.target.value);
                          setSubscriptionEnd(getOneYearLater(e.target.value));
                        }}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Plan End Date
                      </label>
                      <input
                        type="date"
                        value={subscriptionEnd}
                        onChange={e => setSubscriptionEnd(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Payment Method *</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      {PAYMENT_METHOD_OPTIONS.map(opt => {
                        const Icon = opt.icon;
                        const active = paymentMethod === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            id={`btn-store-pay-${opt.value.toLowerCase().replace(/\s+/g, '-')}`}
                            onClick={() => setPaymentMethod(opt.value)}
                            className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              active
                                ? 'bg-[#1E62EC] border-[#1E62EC] text-white shadow-xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Transaction / Receipt Ref. No.
                      </label>
                      <input
                        id="input-store-pay-ref"
                        type="text"
                        placeholder="e.g. TXN-984512 / Slip #"
                        value={paymentReference}
                        onChange={e => setPaymentReference(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Upload Payment Receipt (Optional)
                      </label>
                      <input
                        ref={receiptInputRef}
                        id="input-store-pay-receipt"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleReceiptFileChange}
                        className="hidden"
                      />
                      {!paymentReceipt ? (
                        <button
                          type="button"
                          onClick={() => receiptInputRef.current?.click()}
                          className="w-full px-3 py-2 border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#1E62EC]" />
                          Attach Receipt (Image / PDF)
                        </button>
                      ) : (
                        <div className="px-3 py-2 border border-emerald-200 bg-emerald-50 rounded-xl flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 truncate">
                            <Receipt className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{paymentReceiptName || 'Receipt attached'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={handleRemoveReceipt}
                            className="p-0.5 text-rose-600 hover:bg-rose-100 rounded cursor-pointer shrink-0"
                            title="Remove receipt"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Notes for Admin (Optional)</label>
                    <input
                      type="text"
                      placeholder="Any extra note regarding this store or payment..."
                      value={paymentNotes}
                      onChange={e => setPaymentNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>

                  {/* Summary Notice */}
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2 text-[11px] text-amber-900">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-black block">Approval Required</span>
                        <span>This store request & payment details will be sent to Super Admin for verification.</span>
                      </div>
                    </div>
                    {selectedPlanObj && (
                      <div className="shrink-0 bg-white border border-amber-200 rounded-lg px-3 py-1.5 text-right">
                        <span className="block text-[9px] font-bold uppercase text-slate-400">Plan Total</span>
                        <span className="text-sm font-black text-slate-900">
                          {formatMoney(selectedPlanObj.pricePerMonth, settings.currencySymbol)}
                          <span className="text-[10px] font-medium text-slate-400">/mo</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="sticky -bottom-4 sm:-bottom-6 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xs border-t border-slate-200 flex flex-col-reverse sm:flex-row justify-end gap-2 z-10">
              <button
                type="button"
                id="btn-cancel-store-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-store-modal"
                className="w-full sm:w-auto justify-center px-5 py-2.5 sm:py-2 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-xs cursor-pointer"
              >
                {editingStore ? 'Save Changes' : 'Submit Request for Approval'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

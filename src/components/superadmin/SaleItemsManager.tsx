import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SaleItem, UserRole } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import {
  Zap,
  Tag,
  Store as StoreIcon,
  UploadCloud,
  Trash2,
  Power,
  Search,
  Clock,
  Image as ImageIcon,
  Pencil
} from 'lucide-react';

interface SaleItemsManagerProps {
  mode?: UserRole;
}

const formatPrice = (value: number): string => {
  if (!Number.isFinite(value)) return 'QAR 0';
  return Number.isInteger(value) ? `QAR ${value}` : `QAR ${value.toFixed(2)}`;
};

const formatEndsAt = (value: string): string => {
  if (!value) return 'No expiry set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const isExpired = (value: string): boolean => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
};

export const SaleItemsManager: React.FC<SaleItemsManagerProps> = ({ mode }) => {
  const {
    role,
    activeMerchant,
    stores,
    merchants,
    saleItems,
    addSaleItem,
    updateSaleItem,
    deleteSaleItem,
    updateSaleItemStatus,
    addToast
  } = useApp();

  const effectiveRole: UserRole = mode || role;
  const isSuperAdmin = effectiveRole === 'super_admin';

  // Stores allowed for the current user
  const availableStores = useMemo(() => {
    if (isSuperAdmin) return stores;
    if (!activeMerchant) return [];
    return stores.filter(s => s.merchantId === activeMerchant.id);
  }, [isSuperAdmin, stores, activeMerchant]);

  const availableStoreIds = useMemo(
    () => new Set(availableStores.map(s => s.id)),
    [availableStores]
  );

  // Store lookup map for labels & merchant mapping
  const storeById = useMemo(() => {
    const map = new Map<string, (typeof stores)[number]>();
    stores.forEach(s => map.set(s.id, s));
    return map;
  }, [stores]);

  const merchantById = useMemo(() => {
    const map = new Map<string, (typeof merchants)[number]>();
    merchants.forEach(m => map.set(m.id, m));
    return map;
  }, [merchants]);

  // Form state
  const [storeId, setStoreId] = useState<string>('');
  const [name, setName] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [kind, setKind] = useState<'flash' | 'clearance'>('flash');
  const [endsAt, setEndsAt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  const [imageFileSize, setImageFileSize] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  // Search, edit & delete modal state
  const [search, setSearch] = useState('');
  const [itemToDelete, setItemToDelete] = useState<SaleItem | null>(null);
  const [editingItem, setEditingItem] = useState<SaleItem | null>(null);
  const [editStoreId, setEditStoreId] = useState('');
  const [editName, setEditName] = useState('');
  const [editOldPrice, setEditOldPrice] = useState('');
  const [editNewPrice, setEditNewPrice] = useState('');
  const [editKind, setEditKind] = useState<'flash' | 'clearance'>('flash');
  const [editEndsAt, setEditEndsAt] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editImageFileName, setEditImageFileName] = useState('');
  const [editImageFileSize, setEditImageFileSize] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Keep storeId synced to available stores
  useEffect(() => {
    if (availableStores.length === 0) {
      setStoreId('');
      return;
    }
    if (!storeId || !availableStoreIds.has(storeId)) {
      setStoreId(availableStores[0].id);
    }
  }, [availableStores, availableStoreIds, storeId]);

  // Live discount percentage
  const parsedOldPrice = oldPrice.trim() !== '' ? Number(oldPrice) : 0;
  const parsedNewPrice = newPrice.trim() !== '' ? Number(newPrice) : 0;
  const liveDiscount =
    parsedOldPrice > 0 && parsedNewPrice > 0 && parsedNewPrice < parsedOldPrice
      ? Math.round(((parsedOldPrice - parsedNewPrice) / parsedOldPrice) * 100)
      : 0;

  // Scoped sale items list: Merchant sees ONLY his own store's items; Super Admin sees ALL
  const visibleSaleItems = useMemo(() => {
    const scoped = isSuperAdmin
      ? saleItems
      : saleItems.filter(item => {
          if (!activeMerchant) return false;
          return item.merchantId === activeMerchant.id || availableStoreIds.has(item.storeId);
        });

    const q = search.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter(item => {
      const storeName = storeById.get(item.storeId)?.name || '';
      const merchantName = merchantById.get(item.merchantId)?.businessName || '';
      return (
        item.name.toLowerCase().includes(q) ||
        storeName.toLowerCase().includes(q) ||
        merchantName.toLowerCase().includes(q)
      );
    });
  }, [isSuperAdmin, saleItems, activeMerchant, availableStoreIds, search, storeById, merchantById]);

  const handleImageFileUpload = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      addToast('error', 'Please select a PNG, JPG, or WebP image from your gallery.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Product image must be 5 MB or smaller.');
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
        addToast('success', `Product image loaded: ${file.name}`);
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

  const resetForm = () => {
    setName('');
    setOldPrice('');
    setNewPrice('');
    setKind('flash');
    setEndsAt('');
    handleClearImage();
    if (availableStores.length > 0 && !isSuperAdmin) {
      setStoreId(availableStores[0].id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetStoreId = storeId || availableStores[0]?.id || '';
    if (!targetStoreId) {
      addToast('warning', 'Please select a store.');
      return;
    }
    if (!isSuperAdmin && !availableStoreIds.has(targetStoreId)) {
      addToast('error', 'You can only add sale items to your own store.');
      return;
    }
    if (!name.trim()) {
      addToast('warning', 'Please enter a product name.');
      return;
    }
    if (newPrice.trim() === '' || Number.isNaN(parsedNewPrice) || parsedNewPrice <= 0) {
      addToast('warning', 'Please enter a valid sale price.');
      return;
    }
    if (oldPrice.trim() !== '') {
      if (Number.isNaN(parsedOldPrice) || parsedOldPrice < 0) {
        addToast('warning', 'Please enter a valid old price.');
        return;
      }
      if (parsedOldPrice > 0 && parsedNewPrice >= parsedOldPrice) {
        addToast('warning', 'Sale price must be less than the old price.');
        return;
      }
    }

    if (endsAt) {
      const endsMs = new Date(endsAt).getTime();
      if (!Number.isNaN(endsMs) && endsMs <= Date.now()) {
        addToast('warning', 'Sale end date and time must be in the future.');
        return;
      }
    }

    const selectedStore = storeById.get(targetStoreId);
    const resolvedMerchantId = isSuperAdmin
      ? selectedStore?.merchantId || merchants[0]?.id || ''
      : activeMerchant?.id || selectedStore?.merchantId || '';

    addSaleItem({
      storeId: targetStoreId,
      merchantId: resolvedMerchantId,
      name: name.trim(),
      oldPrice: parsedOldPrice > 0 ? parsedOldPrice : 0,
      newPrice: parsedNewPrice,
      kind,
      endsAt,
      imageUrl,
      status: 'active'
    });

    resetForm();
  };

  const handleToggleStatus = (item: SaleItem) => {
    const nextStatus: SaleItem['status'] = item.status === 'active' ? 'inactive' : 'active';
    updateSaleItemStatus(item.id, nextStatus);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    deleteSaleItem(itemToDelete.id);
    setItemToDelete(null);
  };

  const totalCount = isSuperAdmin
    ? saleItems.length
    : saleItems.filter(item =>
        activeMerchant ? item.merchantId === activeMerchant.id || availableStoreIds.has(item.storeId) : false
      ).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <div className="p-2 bg-red-50 text-red-600 rounded-2xl border border-red-100">
              <Zap className="w-6 h-6" />
            </div>
            Sale Items
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {isSuperAdmin
              ? 'Review, deactivate, or delete Flash Sale and Clearance products uploaded by merchants. Expired items auto-delete with their image when the sale ends.'
              : 'Flash Sale and Clearance products for the app Sale tab. Expired items auto-delete with their image when the sale ends.'}
          </p>
        </div>

        <span className="text-xs font-bold text-[#0D4F8B] bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 whitespace-nowrap shrink-0 self-start sm:self-auto">
          Total Sale Items: {totalCount}
        </span>
      </div>

      {/* Add Sale Item Form (Merchant Side Only) */}
      {!isSuperAdmin && (
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h2 className="text-base font-black text-[#0D4F8B] flex items-center gap-2">
            <Tag className="w-4 h-4 text-red-600" />
            Add New Sale Item
          </h2>
          {liveDiscount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-black whitespace-nowrap shrink-0">
              -{liveDiscount}% OFF
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Store Field */}
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">
              Store <span className="text-red-500">*</span>
            </label>
            {availableStores.length === 0 ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                No store available. Please add a store first.
              </div>
            ) : !isSuperAdmin && availableStores.length === 1 ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-800 flex items-center gap-2">
                <StoreIcon className="w-4 h-4 text-[#0D4F8B] shrink-0" />
                <span className="truncate">{availableStores[0].name}</span>
              </div>
            ) : (
              <select
                id="select-sale-item-store"
                required
                value={storeId}
                onChange={e => setStoreId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
              >
                {availableStores.map(s => {
                  const owner = merchantById.get(s.merchantId);
                  return (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {isSuperAdmin && owner ? ` (${owner.businessName})` : ''}
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          {/* Product Name */}
          <div>
            <label htmlFor="input-sale-item-name" className="block font-bold text-slate-800 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              id="input-sale-item-name"
              type="text"
              required
              placeholder="e.g. Samsung Galaxy Buds FE"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B]"
            />
          </div>

          {/* Old Price */}
          <div>
            <label htmlFor="input-sale-item-old-price" className="block font-bold text-slate-800 mb-1.5">
              Old Price (QAR)
            </label>
            <input
              id="input-sale-item-old-price"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              placeholder="e.g. 199"
              value={oldPrice}
              onChange={e => setOldPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B]"
            />
          </div>

          {/* Sale Price with live discount badge */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="input-sale-item-new-price" className="font-bold text-slate-800">
                Sale Price (QAR) <span className="text-red-500">*</span>
              </label>
              {liveDiscount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-black">
                  -{liveDiscount}%
                </span>
              )}
            </div>
            <input
              id="input-sale-item-new-price"
              type="number"
              min="0.01"
              step="any"
              required
              inputMode="decimal"
              placeholder="e.g. 124"
              value={newPrice}
              onChange={e => setNewPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
            />
            {oldPrice.trim() !== '' && parsedOldPrice > 0 && parsedNewPrice >= parsedOldPrice && (
              <p className="text-[11px] font-semibold text-red-600 mt-1">
                Sale price must be less than old price.
              </p>
            )}
          </div>

          {/* Sale Type */}
          <div>
            <label htmlFor="select-sale-item-kind" className="block font-bold text-slate-800 mb-1.5">
              Sale Type
            </label>
            <select
              id="select-sale-item-kind"
              value={kind}
              onChange={e => setKind(e.target.value as 'flash' | 'clearance')}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
            >
              <option value="flash">Flash Sale</option>
              <option value="clearance">Clearance</option>
            </select>
          </div>

          {/* Sale Ends At */}
          <div>
            <label htmlFor="input-sale-item-ends-at" className="block font-bold text-slate-800 mb-1.5">
              Sale Ends At
            </label>
            <input
              id="input-sale-item-ends-at"
              type="datetime-local"
              value={endsAt}
              onChange={e => setEndsAt(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
            />
          </div>
        </div>

        {/* Product Image Upload */}
        <div className="text-xs">
          <label className="block font-bold text-slate-800 mb-1.5">
            Product Image
          </label>
          <input
            ref={fileInputRef}
            id="input-sale-item-file"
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
                  ? 'border-[#0D4F8B] bg-blue-50/60'
                  : 'border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-[#0D4F8B]'
              }`}
            >
              <UploadCloud className="w-9 h-9 text-[#0D4F8B] mb-2" />
              <p className="text-xs font-black text-slate-800">
                Tap to upload product image from Gallery / Device
              </p>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                PNG, JPG, or WebP (Max 5 MB)
              </p>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                <img src={imageUrl} alt="Product Preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {imageFileName || 'Uploaded Product Image'}
                </p>
                {imageFileSize && (
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">{imageFileSize}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  id="btn-change-sale-item-image"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-[#0D4F8B] hover:bg-[#0A3E6E] text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Change Image
                </button>
                <button
                  type="button"
                  id="btn-remove-sale-item-image"
                  onClick={handleClearImage}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-600 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Big Red Submit Button */}
        <button
          type="submit"
          id="btn-add-sale-item-submit"
          disabled={availableStores.length === 0}
          className="w-full py-3.5 px-5 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-black rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4 fill-current" />
          Add Sale Item — Live in App
        </button>
      </form>
      )}

      {/* Search & List Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight">
            {isSuperAdmin ? 'All Merchants Sale Items' : 'My Store Sale Items'}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {isSuperAdmin
              ? 'Manage, deactivate, or delete sale items from every merchant.'
              : 'Items shown here appear in your store Sale tab while active and not expired.'}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="input-search-sale-items"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by product or store name..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/20 focus:border-[#0D4F8B]"
          />
        </div>
      </div>

      {/* Sale Items Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleSaleItems.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Zap className="w-6 h-6" />
            </div>
            <p className="text-sm font-black text-slate-800">
              {search.trim()
                ? 'No sale items matched your search.'
                : isSuperAdmin
                  ? 'No sale items have been added by merchants yet.'
                  : 'No sale items yet. Add the first one above.'}
            </p>
          </div>
        ) : (
          visibleSaleItems.map(item => {
            const store = storeById.get(item.storeId);
            const discountPct =
              item.oldPrice > 0 && item.newPrice > 0 && item.newPrice < item.oldPrice
                ? Math.round(((item.oldPrice - item.newPrice) / item.oldPrice) * 100)
                : 0;
            const isActive = item.status === 'active';
            const expired = isExpired(item.endsAt);

            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                  isActive ? 'border-slate-200/90' : 'border-rose-200 bg-slate-50/70'
                }`}
              >
                <div>
                  {/* Image + Badges */}
                  <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className={`w-full h-full object-cover transition-all ${
                          isActive ? '' : 'grayscale opacity-65'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <ImageIcon className="w-12 h-12" />
                      </div>
                    )}

                    {/* Top-left: Flash / Clearance tag */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs ${
                          item.kind === 'flash'
                            ? 'bg-red-600 text-white'
                            : 'bg-[#0D4F8B] text-white'
                        }`}
                      >
                        {item.kind === 'flash' ? (
                          <Zap className="w-3 h-3 fill-current" />
                        ) : (
                          <Tag className="w-3 h-3" />
                        )}
                        {item.kind === 'flash' ? 'Flash Sale' : 'Clearance'}
                      </span>
                    </div>

                    {/* Top-right: Discount badge */}
                    {discountPct > 0 && (
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-black shadow-sm">
                        -{discountPct}%
                      </span>
                    )}

                    {/* Bottom-left: Status badge */}
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
                      <StatusBadge status={isActive ? 'active' : 'inactive'} size="sm" />
                      {expired && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                          Expired
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-2.5">
                    <h3
                      className={`text-sm font-black leading-snug line-clamp-2 ${
                        isActive ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {item.name}
                    </h3>

                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0D4F8B]">
                      <StoreIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{store?.name || 'Unknown Store'}</span>
                    </div>

                    {/* Prices */}
                    <div className="flex items-baseline gap-2.5 pt-0.5">
                      <span className="text-lg font-black text-emerald-600 tabular-nums">
                        {formatPrice(item.newPrice)}
                      </span>
                      {item.oldPrice > 0 && (
                        <span className="text-xs font-bold text-slate-400 line-through tabular-nums">
                          {formatPrice(item.oldPrice)}
                        </span>
                      )}
                    </div>

                    {/* End Date / Time */}
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">Ends: {formatEndsAt(item.endsAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-4 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    {!isSuperAdmin && (
                      <button
                        type="button"
                        id={`btn-edit-sale-item-${item.id}`}
                        onClick={() => {
                          setEditingItem(item);
                          setEditStoreId(item.storeId);
                          setEditName(item.name);
                          setEditOldPrice(item.oldPrice > 0 ? String(item.oldPrice) : '');
                          setEditNewPrice(String(item.newPrice));
                          setEditKind(item.kind);
                          setEditEndsAt(item.endsAt || '');
                          setEditImageUrl(item.imageUrl || '');
                          setEditImageFileName(item.imageUrl ? 'Current Product Image' : '');
                          setEditImageFileSize('');
                          if (editFileInputRef.current) editFileInputRef.current.value = '';
                        }}
                        className="flex-1 py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-[#0D4F8B] rounded-xl text-xs font-bold transition-all border border-blue-200 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}

                    {isSuperAdmin && (
                      <button
                        type="button"
                        id={`btn-toggle-sale-item-${item.id}`}
                        onClick={() => handleToggleStatus(item)}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isActive
                            ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      id={`btn-delete-sale-item-${item.id}`}
                      onClick={() => setItemToDelete(item)}
                      className="flex-1 py-2.5 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all border border-red-200 flex items-center justify-center gap-1.5 cursor-pointer"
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

      {/* Edit Sale Item Modal (Merchant Side Only) */}
      {!isSuperAdmin && editingItem && (() => {
        const parsedEditOld = editOldPrice.trim() !== '' ? Number(editOldPrice) : 0;
        const parsedEditNew = editNewPrice.trim() !== '' ? Number(editNewPrice) : 0;
        const editLiveDiscount =
          parsedEditOld > 0 && parsedEditNew > 0 && parsedEditNew < parsedEditOld
            ? Math.round(((parsedEditOld - parsedEditNew) / parsedEditOld) * 100)
            : 0;

        const handleEditImageUpload = (file: File) => {
          const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
          if (!validTypes.includes(file.type)) {
            addToast('error', 'Please select a PNG, JPG, or WebP image from your gallery.');
            return;
          }
          if (file.size > 5 * 1024 * 1024) {
            addToast('error', 'Product image must be 5 MB or smaller.');
            return;
          }
          const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
          const formattedSize =
            file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              setEditImageUrl(reader.result);
              setEditImageFileName(file.name);
              setEditImageFileSize(formattedSize);
            }
          };
          reader.onerror = () => addToast('error', 'Failed to read image file.');
          reader.readAsDataURL(file);
        };

        const handleSaveEdit = (e: React.FormEvent) => {
          e.preventDefault();
          const targetStoreId = editStoreId || availableStores[0]?.id || '';
          if (!targetStoreId) {
            addToast('warning', 'Please select a store.');
            return;
          }
          if (!isSuperAdmin && !availableStoreIds.has(targetStoreId)) {
            addToast('error', 'You can only edit sale items for your own store.');
            return;
          }
          if (!editName.trim()) {
            addToast('warning', 'Please enter a product name.');
            return;
          }
          if (editNewPrice.trim() === '' || Number.isNaN(parsedEditNew) || parsedEditNew <= 0) {
            addToast('warning', 'Please enter a valid sale price.');
            return;
          }
          if (editOldPrice.trim() !== '') {
            if (Number.isNaN(parsedEditOld) || parsedEditOld < 0) {
              addToast('warning', 'Please enter a valid old price.');
              return;
            }
            if (parsedEditOld > 0 && parsedEditNew >= parsedEditOld) {
              addToast('warning', 'Sale price must be less than the old price.');
              return;
            }
          }
          if (editEndsAt) {
            const endsMs = new Date(editEndsAt).getTime();
            if (!Number.isNaN(endsMs) && endsMs <= Date.now()) {
              addToast('warning', 'Sale end date and time must be in the future.');
              return;
            }
          }

          const selectedStore = storeById.get(targetStoreId);
          const resolvedMerchantId = isSuperAdmin
            ? selectedStore?.merchantId || editingItem.merchantId
            : activeMerchant?.id || editingItem.merchantId;

          updateSaleItem(editingItem.id, {
            storeId: targetStoreId,
            merchantId: resolvedMerchantId,
            name: editName.trim(),
            oldPrice: parsedEditOld > 0 ? parsedEditOld : 0,
            newPrice: parsedEditNew,
            kind: editKind,
            endsAt: editEndsAt,
            imageUrl: editImageUrl
          });
          setEditingItem(null);
        };

        return (
          <Modal
            isOpen={!!editingItem}
            onClose={() => setEditingItem(null)}
            title="Edit Sale Item"
            subtitle={`Update details for "${editingItem.name}"`}
            maxWidth="md"
          >
            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Store */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-800 mb-1">
                    Store <span className="text-red-500">*</span>
                  </label>
                  {!isSuperAdmin && availableStores.length === 1 ? (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-800 flex items-center gap-2">
                      <StoreIcon className="w-4 h-4 text-[#0D4F8B] shrink-0" />
                      <span className="truncate">{availableStores[0].name}</span>
                    </div>
                  ) : (
                    <select
                      id="select-edit-sale-item-store"
                      required
                      value={editStoreId}
                      onChange={e => setEditStoreId(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
                    >
                      {availableStores.map(s => {
                        const owner = merchantById.get(s.merchantId);
                        return (
                          <option key={s.id} value={s.id}>
                            {s.name}
                            {isSuperAdmin && owner ? ` (${owner.businessName})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="input-edit-sale-item-name" className="block font-bold text-slate-800 mb-1">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="input-edit-sale-item-name"
                    type="text"
                    required
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B]"
                  />
                </div>

                {/* Old Price */}
                <div>
                  <label htmlFor="input-edit-sale-item-old-price" className="block font-bold text-slate-800 mb-1">
                    Old Price (QAR)
                  </label>
                  <input
                    id="input-edit-sale-item-old-price"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={editOldPrice}
                    onChange={e => setEditOldPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B]"
                  />
                </div>

                {/* Sale Price */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="input-edit-sale-item-new-price" className="font-bold text-slate-800">
                      Sale Price (QAR) <span className="text-red-500">*</span>
                    </label>
                    {editLiveDiscount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black">
                        -{editLiveDiscount}%
                      </span>
                    )}
                  </div>
                  <input
                    id="input-edit-sale-item-new-price"
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    inputMode="decimal"
                    value={editNewPrice}
                    onChange={e => setEditNewPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
                  />
                </div>

                {/* Sale Type */}
                <div>
                  <label htmlFor="select-edit-sale-item-kind" className="block font-bold text-slate-800 mb-1">
                    Sale Type
                  </label>
                  <select
                    id="select-edit-sale-item-kind"
                    value={editKind}
                    onChange={e => setEditKind(e.target.value as 'flash' | 'clearance')}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
                  >
                    <option value="flash">Flash Sale</option>
                    <option value="clearance">Clearance</option>
                  </select>
                </div>

                {/* Sale Ends At */}
                <div>
                  <label htmlFor="input-edit-sale-item-ends-at" className="block font-bold text-slate-800 mb-1">
                    Sale Ends At
                  </label>
                  <input
                    id="input-edit-sale-item-ends-at"
                    type="datetime-local"
                    value={editEndsAt}
                    onChange={e => setEditEndsAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D4F8B]/30 focus:border-[#0D4F8B] bg-white"
                  />
                </div>
              </div>

              {/* Product Image */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">Product Image</label>
                <input
                  ref={editFileInputRef}
                  id="input-edit-sale-item-file"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) handleEditImageUpload(file);
                  }}
                  className="hidden"
                />
                {!editImageUrl ? (
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-300 hover:border-[#0D4F8B] bg-slate-50 rounded-2xl p-4 text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <UploadCloud className="w-7 h-7 text-[#0D4F8B]" />
                    <span className="font-bold text-slate-700">Tap to upload image (PNG, JPG, WebP)</span>
                  </button>
                ) : (
                  <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                      <img src={editImageUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 truncate">{editImageFileName || 'Product Image'}</p>
                      {editImageFileSize && (
                        <p className="text-[10px] text-slate-500 font-medium">{editImageFileSize}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => editFileInputRef.current?.click()}
                        className="px-2.5 py-1.5 bg-[#0D4F8B] hover:bg-[#0A3E6E] text-white text-[11px] font-bold rounded-lg cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditImageUrl('');
                          setEditImageFileName('');
                          setEditImageFileSize('');
                          if (editFileInputRef.current) editFileInputRef.current.value = '';
                        }}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-600 text-[11px] font-bold rounded-lg cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="sticky -bottom-4 sm:-bottom-6 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xs border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 z-10">
                <button
                  type="button"
                  id="btn-cancel-edit-sale-item"
                  onClick={() => setEditingItem(null)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-edit-sale-item"
                  className="w-full sm:w-auto justify-center px-5 py-2.5 bg-[#0D4F8B] hover:bg-[#0A3E6E] text-white font-bold rounded-xl shadow-sm cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </div>
            </form>
          </Modal>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <Modal
          isOpen={!!itemToDelete}
          onClose={() => setItemToDelete(null)}
          title="Delete Sale Item"
          subtitle={`Are you sure you want to permanently delete "${itemToDelete.name}"?`}
          maxWidth="sm"
        >
          <div className="space-y-4">
            {itemToDelete.imageUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
                <img
                  src={itemToDelete.imageUrl}
                  alt={itemToDelete.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <p className="text-xs text-slate-600 font-medium">
              This will immediately remove this product from the mobile app Sale tab and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                id="btn-cancel-delete-sale-item"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-sale-item"
                onClick={handleConfirmDelete}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Sale Item
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Flyer } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { CategorySelect } from '../common/CategorySelect';
import { FlyerPreviewModal } from '../common/FlyerPreviewModal';
import { getFlyerExpiryTimestamp, getFlyerAutoDeleteTimestamp, isPdfFlyerAsset } from '../../utils/flyerUtils';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  Power,
  Eye,
  Calendar,
  Clock,
  Tag,
  Ticket,
  MapPin,
  AlertTriangle,
  Sparkles,
  Search,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Store,
  Percent,
  Building2,
  Layers,
  Save,
  CheckSquare,
  X,
  Share2,
  TrendingUp,
  Upload
} from 'lucide-react';

export const FlyersManager: React.FC = () => {
  const {
    activeMerchant,
    stores,
    branches,
    categories,
    flyers,
    coupons,
    plans,
    addFlyer,
    updateFlyer,
    deleteFlyer,
    toggleFlyerStatus,
    addCategory,
    addToast
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFlyer, setEditingFlyer] = useState<Flyer | null>(null);
  const [previewFlyer, setPreviewFlyer] = useState<Flyer | null>(null);
  const [imageFileName, setImageFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [statusTab, setStatusTab] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  if (!activeMerchant) return null;

  const myStores = stores.filter(s => s.merchantId === activeMerchant.id);
  const myBranches = branches.filter(b => b.merchantId === activeMerchant.id);
  const myCategories = categories.filter(
    c => c.merchantId === 'global' || c.merchantId === activeMerchant.id
  );
  const availableCategories = myCategories.length > 0 ? myCategories : categories;
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const myFlyers = flyers.filter(f => f.merchantId === activeMerchant.id);
  const myCoupons = coupons.filter(c => c.merchantId === activeMerchant.id);

  const currentPlan = plans.find(p => p.name === activeMerchant.subscriptionPlan);
  const maxFlyersAllowed = currentPlan?.maxFlyers || 10;
  const isPlanLimitReached = myFlyers.length >= maxFlyersAllowed;
  const isExpiredOrOverdue = activeMerchant.paymentStatus === 'Overdue';

  // Form states
  const [title, setTitle] = useState('');
  const [uploadedAssets, setUploadedAssets] = useState<Array<{ src: string; name: string }>>([
    {
      src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
      name: 'Preset Flyer 1'
    }
  ]);
  const image = uploadedAssets[0]?.src || '';
  const [storeId, setStoreId] = useState(myStores[0]?.id || '');
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState(availableCategories[0]?.id || '');
  const [offerDetails, setOfferDetails] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState<number>(20);
  const [couponCode, setCouponCode] = useState('');
  const [startDate, setStartDate] = useState('2026-08-15');
  const [expiryDate, setExpiryDate] = useState('2026-09-15');

  const flyerPresets = [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80'
  ];

  const selectedStoreObj = myStores.find(s => s.id === storeId) || null;
  const storeBranches = myBranches.filter(
    b => b.storeId === storeId && (b.status !== 'rejected' || selectedBranchIds.includes(b.id))
  );
  const allStoreTargetIds = selectedStoreObj
    ? [selectedStoreObj.id, ...storeBranches.map(b => b.id)]
    : [];

  const handleOpenAdd = () => {
    if (isExpiredOrOverdue) {
      addToast('error', 'Your subscription is overdue. Please clear dues to upload new flyers.');
      return;
    }
    if (isPlanLimitReached) {
      addToast('warning', `You have reached your limit of ${maxFlyersAllowed} flyers for ${activeMerchant.subscriptionPlan} plan.`);
      return;
    }

    const defaultStoreId = myStores[0]?.id || '';
    setEditingFlyer(null);
    setTitle('');
    setUploadedAssets([
      {
        src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
        name: 'Preset Flyer 1'
      }
    ]);
    setImageFileName('');
    setStoreId(defaultStoreId);
    setSelectedBranchIds(defaultStoreId ? [defaultStoreId] : []);
    setCategoryId(availableCategories[0]?.id || '');
    setOfferDetails('');
    setDiscountPercentage(0);
    setCouponCode('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setExpiryDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Flyer) => {
    setEditingFlyer(f);
    setTitle(f.title);
    const existingList =
      f.images && f.images.length > 0 ? f.images : f.image ? [f.image] : [];
    setUploadedAssets(
      existingList.map((src, idx) => ({
        src,
        name: isPdfFlyerAsset(src) ? `PDF Flyer ${idx + 1}` : `Flyer Page ${idx + 1}`
      }))
    );
    setImageFileName('');
    const resolvedStoreId = f.storeId || myStores[0]?.id || '';
    setStoreId(resolvedStoreId);
    const targetBranches = myBranches.filter(
      b => b.storeId === resolvedStoreId && b.status !== 'rejected'
    );
    const rawIds = Array.isArray(f.branchIds) ? f.branchIds : [];
    if (rawIds.length === 0 || rawIds.includes('all')) {
      setSelectedBranchIds(
        resolvedStoreId ? [resolvedStoreId, ...targetBranches.map(b => b.id)] : []
      );
    } else {
      const validIds = rawIds.filter(
        id => id === resolvedStoreId || myBranches.some(b => b.id === id && b.storeId === resolvedStoreId)
      );
      setSelectedBranchIds(validIds.length > 0 ? validIds : resolvedStoreId ? [resolvedStoreId] : []);
    }
    setCategoryId(f.categoryId || availableCategories[0]?.id || '');
    setOfferDetails(f.offerDetails);
    setDiscountPercentage(f.discountPercentage);
    setCouponCode(f.couponCode || '');
    setStartDate(f.startDate);
    setExpiryDate(f.expiryDate);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleFlyerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files: File[] = Array.from(fileList) as File[];
    const validFiles: File[] = [];
    let skippedInvalid = 0;
    let skippedOversize = 0;

    files.forEach(file => {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const isImage = file.type.startsWith('image/');
      if (!isImage && !isPdf) {
        skippedInvalid += 1;
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        skippedOversize += 1;
        return;
      }
      validFiles.push(file);
    });

    if (skippedInvalid > 0) {
      addToast('error', `${skippedInvalid} file(s) skipped. Only PNG, JPG, WebP, or PDF are supported.`);
    }
    if (skippedOversize > 0) {
      addToast('error', `${skippedOversize} file(s) skipped because each file must be under 5 MB.`);
    }

    if (validFiles.length === 0) {
      e.target.value = '';
      return;
    }

    Promise.all(
      validFiles.map(
        file =>
          new Promise<{ src: string; name: string }>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              if (typeof reader.result === 'string') {
                resolve({ src: reader.result, name: file.name });
              } else {
                reject(new Error('Failed to read file'));
              }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
          })
      )
    )
      .then(newAssets => {
        setUploadedAssets(prev => [...prev, ...newAssets]);
        setImageFileName(newAssets[newAssets.length - 1]?.name || '');
        if (newAssets.length > 1) {
          addToast('success', `${newAssets.length} flyers added.`);
        }
      })
      .catch(() => {
        addToast('error', 'Could not read one or more selected files.');
      })
      .finally(() => {
        e.target.value = '';
      });
  };

  const handleRemoveFlyerAssetAt = (index: number) => {
    setUploadedAssets(prev => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearAllFlyerAssets = () => {
    setUploadedAssets([]);
    setImageFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleStoreChange = (newStoreId: string) => {
    setStoreId(newStoreId);
    setSelectedBranchIds(newStoreId ? [newStoreId] : []);
  };

  const handleAssignDropdownChange = (val: string) => {
    if (!val || val === '__MULTIPLE__') return;
    if (val === '__ALL__') {
      setSelectedBranchIds(allStoreTargetIds);
      return;
    }
    setSelectedBranchIds([val]);
  };

  const handleToggleBranchSelect = (targetId: string) => {
    if (selectedBranchIds.includes(targetId)) {
      setSelectedBranchIds(prev => prev.filter(id => id !== targetId));
    } else {
      setSelectedBranchIds(prev => [...prev, targetId]);
    }
  };

  const handleSelectAllBranches = () => {
    setSelectedBranchIds(allStoreTargetIds);
  };

  const handleClearBranches = () => {
    setSelectedBranchIds([]);
  };

  const validSelectedIds = selectedBranchIds.filter(id => allStoreTargetIds.includes(id));
  const isAllTargetsSelected =
    storeBranches.length > 0 &&
    allStoreTargetIds.length > 0 &&
    allStoreTargetIds.every(id => validSelectedIds.includes(id));
  const assignDropdownValue = isAllTargetsSelected
    ? '__ALL__'
    : validSelectedIds.length === 1
      ? validSelectedIds[0]
      : validSelectedIds.length > 1
        ? '__MULTIPLE__'
        : '';

  const getAssignedSummary = (targetStoreId: string, branchIds: string[]) => {
    const storeObj = myStores.find(s => s.id === targetStoreId);
    const rawIds = Array.isArray(branchIds) ? branchIds : [];
    if (rawIds.length === 0 || rawIds.includes('all')) {
      return 'All Store Branches';
    }
    const labels: string[] = [];
    if (rawIds.includes(targetStoreId)) {
      labels.push(`Main Store${storeObj ? ` (${storeObj.name})` : ''}`);
    }
    myBranches
      .filter(b => b.storeId === targetStoreId && rawIds.includes(b.id))
      .forEach(b => labels.push(b.name));
    return labels.length > 0 ? labels.join(', ') : 'All Store Branches';
  };

  const calculateDurationInDays = (start: string, expiry: string) => {
    if (!start || !expiry) return null;
    const [y1, m1, d1] = start.split('-').map(Number);
    const [y2, m2, d2] = expiry.split('-').map(Number);
    if (!y1 || !y2) return null;
    const date1 = new Date(y1, (m1 || 1) - 1, d1 || 1);
    const date2 = new Date(y2, (m2 || 1) - 1, d2 || 1);
    const diffDays = Math.round((date2.getTime() - date1.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !storeId) return;
    if (uploadedAssets.length === 0) {
      addToast('error', 'Please upload at least one flyer image/PDF or select a preset.');
      return;
    }
    if (validSelectedIds.length === 0) {
      addToast('error', 'Please assign this flyer to the Main Store or at least one branch.');
      return;
    }

    const allImages = uploadedAssets.map(a => a.src);
    const resolvedCategoryId = categoryId || availableCategories[0]?.id || 'cat_general';
    const finalBranchIds = validSelectedIds;

    if (editingFlyer) {
      updateFlyer(editingFlyer.id, {
        storeId,
        branchIds: finalBranchIds,
        title,
        image: allImages[0],
        images: allImages,
        categoryId: resolvedCategoryId,
        offerDetails,
        discountPercentage: Number(discountPercentage),
        couponCode: couponCode || undefined,
        startDate,
        expiryDate
      });
    } else {
      addFlyer({
        merchantId: activeMerchant.id,
        storeId,
        branchIds: finalBranchIds,
        title,
        image: allImages[0],
        images: allImages,
        categoryId: resolvedCategoryId,
        offerDetails,
        discountPercentage: Number(discountPercentage),
        couponCode: couponCode || undefined,
        startDate,
        expiryDate,
        status: 'published'
      });
    }

    setIsModalOpen(false);
  };

  const generate7DayViewSparkline = (viewsCount: number, flyerId: string) => {
    const seed = (flyerId || 'f1').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseAvg = Math.max(12, Math.round((viewsCount || 100) / 7));

    return days.map((day, idx) => {
      const factor = 0.6 + (((seed * (idx + 1) * 17) % 80) / 100);
      const views = Math.max(5, Math.round(baseAvg * factor));
      return { day, views };
    });
  };

  const getExpiryInfo = (expiryDateStr: string) => {
    if (!expiryDateStr) {
      return {
        formattedDate: 'N/A',
        daysText: 'No date',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        pillClass: 'bg-slate-800 text-white',
        isExpired: false
      };
    }

    const expiryMs = getFlyerExpiryTimestamp(expiryDateStr);
    const deleteMs = getFlyerAutoDeleteTimestamp(expiryDateStr);
    const now = Date.now();

    const expiryDateObj = new Date(expiryMs);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = `${monthNames[expiryDateObj.getMonth()]} ${expiryDateObj.getDate()}, ${expiryDateObj.getFullYear()}`;
    const formattedTime = (expiryDateStr.includes('T') || expiryDateStr.includes(' '))
      ? expiryDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';
    const displayDateStr = formattedTime ? `${formattedDate} ${formattedTime}` : formattedDate;

    if (now >= deleteMs) {
      return {
        formattedDate: displayDateStr,
        daysText: 'Auto-deleted',
        badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
        pillClass: 'bg-rose-700 text-white font-bold',
        isExpired: true
      };
    }

    if (now >= expiryMs) {
      const diffMs = deleteMs - now;
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return {
        formattedDate: displayDateStr,
        daysText: `Auto-deletes in ${hours}h ${mins}m`,
        badgeClass: 'bg-rose-50 text-rose-900 border-rose-300 font-extrabold',
        pillClass: 'bg-rose-600 text-white font-black animate-pulse',
        isExpired: true
      };
    }

    const diffDays = Math.ceil((expiryMs - now) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0 || diffDays === 1) {
      const diffHours = Math.ceil((expiryMs - now) / (1000 * 60 * 60));
      return {
        formattedDate: displayDateStr,
        daysText: diffHours <= 1 ? 'Expires in < 1 hour' : `Expires in ${diffHours}h`,
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 font-bold',
        pillClass: 'bg-amber-500 text-slate-900 font-extrabold animate-pulse',
        isExpired: false,
        diffDays
      };
    } else if (diffDays <= 7) {
      return {
        formattedDate: displayDateStr,
        daysText: `${diffDays} days left`,
        badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
        pillClass: 'bg-amber-500 text-slate-900 font-bold',
        isExpired: false,
        diffDays
      };
    } else {
      return {
        formattedDate: displayDateStr,
        daysText: `${diffDays} days left`,
        badgeClass: 'bg-blue-50 text-[#4285F4] border-blue-200',
        pillClass: 'bg-[#3367D6] text-white font-bold',
        isExpired: false,
        diffDays
      };
    }
  };

  const filteredFlyers = myFlyers.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchTerm.toLowerCase()) || f.offerDetails.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = statusTab === 'all' || f.status === statusTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-[#4285F4] shrink-0" />
            <span>Flyers & Promotional Catalogs</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Upload, publish, edit, deactivate, and assign promotional flyers to your store branches.
          </p>
        </div>
        <button
          id="btn-add-flyer-trigger"
          onClick={handleOpenAdd}
          disabled={isPlanLimitReached || isExpiredOrOverdue}
          className={`w-full sm:w-auto justify-center shrink-0 px-4 py-2.5 sm:py-2 text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 ${
            isPlanLimitReached || isExpiredOrOverdue
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
              : 'bg-[#4285F4] hover:bg-[#3367D6] text-white'
          }`}
        >
          <Plus className="w-4 h-4" />
          Upload New Flyer
        </button>
      </div>

      {/* Subscription Limit Warning Banner */}
      {(isPlanLimitReached || isExpiredOrOverdue) && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div className="text-xs">
            {isExpiredOrOverdue ? (
              <span>Your subscription is overdue. New flyer uploads are restricted until payment is resolved.</span>
            ) : (
              <span>
                Plan Limit Reached: You have uploaded {myFlyers.length} / {maxFlyersAllowed} flyers allowed on the {activeMerchant.subscriptionPlan} Plan. Upgrade subscription to upload more.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Auto-Deletion Policy Notice Banner */}
      <div className="p-3 px-4 bg-blue-50/70 rounded-2xl border border-blue-200/80 text-blue-900 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#4285F4] flex-shrink-0" />
          <span className="font-medium">
            <strong className="font-extrabold text-[#4285F4]">Automated Flyer Cleanup:</strong> Every flyer is automatically removed <strong>5 hours</strong> after reaching its exact expiry date and time.
          </span>
        </div>
        <span className="px-2 py-0.5 bg-blue-100 text-[#4285F4] text-[10px] font-black rounded-md flex-shrink-0">
          5h Auto-Delete
        </span>
      </div>

      {/* Filters & Tabs */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full">
          {['all', 'published', 'draft', 'deactivated', 'expired'].map(tab => (
            <button
              key={tab}
              id={`tab-flyer-${tab}`}
              onClick={() => setStatusTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                statusTab === tab
                  ? 'bg-[#4285F4] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Flyers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredFlyers.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-slate-200">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No Flyers Found</h4>
            <p className="text-xs text-slate-500 mt-1">Upload a flyer or change search filters.</p>
          </div>
        ) : (
          filteredFlyers.map(f => {
            const linkedStore = myStores.find(s => s.id === f.storeId);
            const assignedLabel = getAssignedSummary(f.storeId, f.branchIds);
            const expiryInfo = getExpiryInfo(f.expiryDate);
            const sparklineData = generate7DayViewSparkline(f.viewsCount, f.id);

            return (
              <div
                key={f.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Flyer Image / PDF Banner with Badges */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden group">
                    {isPdfFlyerAsset(f.image) ? (
                      <div className="w-full h-full bg-gradient-to-br from-rose-50 via-white to-blue-50 flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center shadow-xs mb-2">
                          <FileText className="w-7 h-7" />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tracking-wide uppercase">
                          PDF Flyer
                        </span>
                        <span className="text-[11px] text-slate-500 mt-1 font-medium line-clamp-1">
                          {f.title}
                        </span>
                      </div>
                    ) : (
                      <img src={f.image} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                    {f.images && f.images.length > 1 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 bg-slate-900/80 backdrop-blur-xs text-white font-bold text-[10px] rounded-full inline-flex items-center gap-1 shadow-md">
                        <Layers className="w-3 h-3 text-blue-200" />
                        {f.images.length} Pages
                      </span>
                    )}
                    {f.discountPercentage > 0 && (
                      <span className="absolute top-2 right-2 px-2.5 py-0.5 bg-[#4285F4] text-white font-extrabold text-[11px] rounded-full shadow-md">
                        {f.discountPercentage}% OFF
                      </span>
                    )}
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1">
                      <span className="px-2 py-0.5 bg-slate-900/85 text-white text-[9px] rounded-md backdrop-blur-xs flex items-center gap-1 font-medium shadow-2xs">
                        <Calendar className="w-3 h-3 text-blue-200" />
                        Valid: {f.startDate}
                      </span>
                      <span className={`px-2 py-0.5 text-[9px] rounded-md backdrop-blur-xs flex items-center gap-1 shadow-2xs ${expiryInfo.pillClass}`}>
                        <Clock className="w-3 h-3" />
                        Expires: {f.expiryDate}
                      </span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-[#4285F4] bg-blue-50 px-2 py-0.5 rounded-md">
                        {linkedStore?.name || 'Store'}
                      </span>
                      <StatusBadge status={f.status} size="sm" />
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-tight">{f.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{f.offerDetails}</p>

                    {/* Engagement Numbers & 7-Day Recharts Sparkline */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <Eye className="w-3 h-3 text-[#4285F4]" /> Views
                          </span>
                          <span className="font-extrabold text-slate-900">{f.viewsCount.toLocaleString()}</span>
                        </div>

                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <Share2 className="w-3 h-3 text-emerald-500" /> Shares
                          </span>
                          <span className="font-extrabold text-slate-900">{f.sharesCount.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Recharts Mini Sparkline Chart */}
                      <div className="p-2.5 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-extrabold uppercase">
                          <span className="flex items-center gap-1 text-slate-700">
                            <TrendingUp className="w-3.5 h-3.5 text-[#4285F4]" />
                            7-Day Views Engagement
                          </span>
                          <span className="font-mono text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-bold">
                            +14.8%
                          </span>
                        </div>

                        <div className="h-11 w-full pt-1 relative">
                          <ResponsiveContainer width="100%" height="100%" minHeight={40}>
                            <AreaChart data={sparklineData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                              <defs>
                                <linearGradient id={`sparkGrad_${f.id}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#4285F4" stopOpacity={0.4}/>
                                  <stop offset="95%" stopColor="#4285F4" stopOpacity={0.0}/>
                                </linearGradient>
                              </defs>
                              <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '6px', padding: '2px 6px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                itemStyle={{ color: '#ffffff', fontSize: '10px', fontWeight: 'bold' }}
                                labelStyle={{ display: 'none' }}
                                formatter={(val: any) => [`${val} views`, '']}
                              />
                              <Area
                                type="monotone"
                                dataKey="views"
                                stroke="#4285F4"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill={`url(#sparkGrad_${f.id})`}
                                isAnimationActive={false}
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Prominent Expiry Date Display Box */}
                    <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${expiryInfo.badgeClass}`}>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-white/90 border border-slate-200/60 shadow-2xs flex items-center justify-center">
                          <Clock className="w-4 h-4 text-rose-600 shrink-0" />
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider block text-slate-500">
                            Expiry Date
                          </span>
                          <span className="font-extrabold text-slate-900">
                            {expiryInfo.formattedDate} <span className="font-mono text-[10px] text-slate-500">({f.expiryDate})</span>
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] rounded-md shadow-2xs ${expiryInfo.pillClass}`}>
                        {expiryInfo.daysText}
                      </span>
                    </div>

                    {/* Assigned Store / Branches */}
                    <div
                      className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500"
                      title={assignedLabel}
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#4285F4] flex-shrink-0" />
                      <span className="truncate">
                        {assignedLabel === 'All Store Branches'
                          ? assignedLabel
                          : `Assigned: ${assignedLabel}`}
                      </span>
                    </div>


                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-1">
                  <button
                    id={`btn-preview-flyer-${f.id}`}
                    onClick={() => setPreviewFlyer(f)}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#4285F4] text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      id={`btn-toggle-pub-${f.id}`}
                      onClick={() => toggleFlyerStatus(f.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        f.status === 'published'
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title={f.status === 'published' ? 'Deactivate Flyer' : 'Publish Flyer'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-edit-flyer-${f.id}`}
                      onClick={() => handleOpenEdit(f)}
                      className="p-1.5 text-slate-600 hover:text-[#4285F4] hover:bg-blue-50 rounded-lg"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-flyer-${f.id}`}
                      onClick={() => {
                        if (window.confirm(`Delete flyer "${f.title}"?`)) {
                          deleteFlyer(f.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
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

      {/* Upload / Edit Flyer Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingFlyer ? 'Edit Flyer Catalog' : 'Upload New Flyer'}
          subtitle={
            editingFlyer
              ? 'Configure promotional details, branch assignments, campaign dates, and discount codes'
              : 'Configure promotional details, branch assignments, category, and campaign dates'
          }
          maxWidth="2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {/* Live Interactive Preview Card */}
            <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-white shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 text-[#4285F4]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Live Card Preview
                </span>
                <div className="flex items-center gap-1.5">
                  {uploadedAssets.length > 1 && (
                    <span className="px-2 py-0.5 bg-white/15 text-blue-100 font-bold rounded-full inline-flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {uploadedAssets.length} Pages
                    </span>
                  )}
                  {discountPercentage > 0 && (
                    <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#4285F4] to-indigo-600 text-white font-extrabold rounded-full shadow-2xs">
                      {discountPercentage}% OFF
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-3.5 items-center">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/10 relative shadow-inner">
                  {isPdfFlyerAsset(image) ? (
                    <div className="w-full h-full bg-gradient-to-br from-rose-500/25 to-slate-800 flex flex-col items-center justify-center text-rose-200 gap-1">
                      <FileText className="w-7 h-7" />
                      <span className="text-[9px] font-black uppercase tracking-wider">PDF</span>
                    </div>
                  ) : (
                    <img
                      src={image || flyerPresets[0]}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.target as HTMLImageElement).src = flyerPresets[0];
                      }}
                    />
                  )}
                  {discountPercentage > 0 && (
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 bg-[#4285F4] text-[9px] font-black rounded-md text-white">
                      -{discountPercentage}%
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-blue-200 font-extrabold uppercase tracking-wider truncate">
                      {selectedStoreObj?.name || 'Select Store'}
                    </span>
                    {validSelectedIds.length > 0 && (
                      <span className="text-[9px] text-blue-100 bg-white/10 px-1.5 py-0.5 rounded truncate max-w-[55%]">
                        {getAssignedSummary(storeId, validSelectedIds)}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-white truncate">
                    {title || 'Enter flyer catalog title...'}
                  </h4>
                  <p className="text-[11px] text-slate-300 line-clamp-1 leading-snug">
                    {offerDetails || 'Offer details and promo highlights will appear here...'}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="px-2 py-0.5 bg-white/10 rounded-md flex items-center gap-1 text-slate-200">
                      <Calendar className="w-3 h-3 text-blue-200" />
                      Valid: {startDate || 'YYYY-MM-DD'}
                    </span>
                    <span className="px-2 py-0.5 bg-rose-600/90 text-white font-bold rounded-md flex items-center gap-1">
                      <Clock className="w-3 h-3 text-rose-200" />
                      Expires: {expiryDate || 'YYYY-MM-DD'}
                    </span>
                    {couponCode && (
                      <span className="px-2 py-0.5 bg-amber-400 text-slate-900 font-mono font-bold rounded-md flex items-center gap-1">
                        <Ticket className="w-3 h-3" />
                        {couponCode}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 1: Catalog Basics */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 border-b border-slate-100 pb-1.5">
                <FileText className="w-4 h-4 text-[#4285F4]" />
                <span>Catalog Basics</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                    Flyer Title <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="input-flyer-title"
                      type="text"
                      required
                      placeholder="e.g. Mega Weekend Super Sale"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="w-full pl-3 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] transition-all font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                    Select Store <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="select-flyer-store"
                      value={storeId}
                      onChange={e => handleStoreChange(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] transition-all bg-white"
                    >
                      {myStores.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Upload Unlimited Flyer Images / PDFs & Presets */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <ImageIcon className="w-4 h-4 text-[#4285F4]" />
                  Upload Flyers
                  <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] rounded-full text-[10px] font-semibold">
                    {uploadedAssets.length} selected · Unlimited
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium text-right">PNG, JPG, WebP, PDF (multiple allowed)</span>
              </div>

              <input
                ref={fileInputRef}
                id="input-flyer-image"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/*,application/pdf,.pdf"
                onChange={handleFlyerImageChange}
                className="hidden"
              />

              <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      id="btn-upload-flyer-image"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadedAssets.length > 0 ? 'Add More Files' : 'Upload Images / PDFs'}
                    </button>
                    {uploadedAssets.length > 0 && (
                      <button
                        type="button"
                        id="btn-remove-flyer-image"
                        onClick={handleClearAllFlyerAssets}
                        className="px-2.5 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Clear All
                      </button>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {imageFileName
                      ? `Last added: ${imageFileName}`
                      : 'Max 5 MB per file · Add as many as you want'}
                  </span>
                </div>

                {uploadedAssets.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-400">
                    No files selected yet. Tap <strong className="text-slate-600">Upload Images / PDFs</strong> or choose from presets below.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {uploadedAssets.map((asset, idx) => {
                      const isPdf = isPdfFlyerAsset(asset.src);
                      return (
                        <div
                          key={`${idx}-${asset.name}`}
                          className="relative group rounded-xl overflow-hidden bg-white border border-slate-200 aspect-square shadow-2xs"
                        >
                          {isPdf ? (
                            <div className="w-full h-full bg-rose-50 flex flex-col items-center justify-center p-1.5 text-center text-rose-600 gap-0.5">
                              <FileText className="w-6 h-6 shrink-0" />
                              <span className="text-[9px] font-black uppercase tracking-wide">PDF</span>
                              <span className="text-[9px] text-rose-800 line-clamp-1 w-full px-1">
                                {asset.name}
                              </span>
                            </div>
                          ) : (
                            <img
                              src={asset.src}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-slate-900/75 text-white text-[9px] font-bold rounded">
                            #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFlyerAssetAt(idx)}
                            title="Remove file"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Presets Gallery */}
              <div className="p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-1.5 text-[10px] font-bold text-slate-500">
                  <span>Quick Presets Gallery:</span>
                  <span>Tap to add / remove</span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {flyerPresets.map((preset, idx) => {
                    const isSelected = uploadedAssets.some(a => a.src === preset);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setUploadedAssets(prev =>
                            prev.some(a => a.src === preset)
                              ? prev.filter(a => a.src !== preset)
                              : [...prev, { src: preset, name: `Preset Flyer ${idx + 1}` }]
                          );
                        }}
                        className={`relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-[#4285F4] border-[#4285F4] scale-105 shadow-xs'
                            : 'border-slate-200 hover:border-blue-300 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-blue-900/30 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white drop-shadow-md" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3: Assign Store & Branches */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Building2 className="w-4 h-4 text-[#4285F4]" />
                  Assign Store & Branches <span className="text-rose-500">*</span>
                </span>
                {selectedStoreObj && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={handleSelectAllBranches}
                      className="text-[#4285F4] font-bold hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={handleClearBranches}
                      className="text-slate-500 font-medium hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {!selectedStoreObj ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-400 italic text-xs">
                  No store available. Please create a store first.
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div>
                    <select
                      id="select-assign-store-branch"
                      value={assignDropdownValue}
                      onChange={e => handleAssignDropdownChange(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] transition-all bg-white"
                    >
                      <option value="">-- Choose Main Store or Branch --</option>
                      {validSelectedIds.length > 1 && !isAllTargetsSelected && (
                        <option value="__MULTIPLE__">
                          Multiple Selected ({validSelectedIds.length} locations)
                        </option>
                      )}
                      {storeBranches.length > 0 && (
                        <option value="__ALL__">
                          All — Main Store & All Branches ({allStoreTargetIds.length})
                        </option>
                      )}
                      <optgroup label="Main Store">
                        <option value={selectedStoreObj.id}>
                          Main Store: {selectedStoreObj.name} ({selectedStoreObj.category})
                        </option>
                      </optgroup>
                      {storeBranches.length > 0 && (
                        <optgroup label={`Branches (${storeBranches.length})`}>
                          {storeBranches.map(b => (
                            <option key={b.id} value={b.id}>
                              {b.name} ({b.city})
                              {b.status === 'pending_approval'
                                ? ' — Pending'
                                : b.status === 'inactive'
                                  ? ' — Inactive'
                                  : ''}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200/80 max-h-36 overflow-y-auto">
                    {/* Main Store Toggle Chip */}
                    <button
                      type="button"
                      id={`btn-toggle-main-store-${selectedStoreObj.id}`}
                      onClick={() => handleToggleBranchSelect(selectedStoreObj.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        selectedBranchIds.includes(selectedStoreObj.id)
                          ? 'bg-[#4285F4] text-white shadow-xs font-bold'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {selectedBranchIds.includes(selectedStoreObj.id) ? (
                        <CheckSquare className="w-3.5 h-3.5" />
                      ) : (
                        <Store className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>{selectedStoreObj.name}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          selectedBranchIds.includes(selectedStoreObj.id)
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-50 text-[#4285F4]'
                        }`}
                      >
                        Main Store
                      </span>
                    </button>

                    {/* Branch Toggle Chips for Selected Store */}
                    {storeBranches.map(b => {
                      const isSelected = selectedBranchIds.includes(b.id);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => handleToggleBranchSelect(b.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#4285F4] text-white shadow-xs font-bold'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-3.5 h-3.5" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>{b.name}</span>
                          <span
                            className={`text-[10px] font-normal ${
                              isSelected ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            ({b.city})
                          </span>
                        </button>
                      );
                    })}

                    {storeBranches.length === 0 && (
                      <p className="w-full text-[11px] text-slate-500 pt-1">
                        No branches added for this store yet. The flyer will be published directly to the Main Store.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Category (Discount & Coupon kept only on Edit modal, cards, previews & Coupons page) */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 border-b border-slate-100 pb-1.5">
                <Tag className="w-4 h-4 text-[#4285F4]" />
                <span>{editingFlyer ? 'Classification & Discounts' : 'Classification'}</span>
              </div>

              <div className={editingFlyer ? 'grid grid-cols-1 md:grid-cols-3 gap-3' : 'grid grid-cols-1 gap-3'}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block font-bold text-slate-700">Category</label>
                    <button
                      type="button"
                      id="btn-toggle-inline-category"
                      onClick={() => setShowNewCategoryInput(prev => !prev)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {showNewCategoryInput ? 'Close' : 'Add New Category'}
                    </button>
                  </div>
                  <CategorySelect
                    id="select-flyer-cat"
                    categories={availableCategories}
                    value={categoryId || availableCategories[0]?.id || ''}
                    onChange={id => setCategoryId(id)}
                    onCreateCategory={name => {
                      const existing = categories.find(
                        c => c.name.trim().toLowerCase() === name.trim().toLowerCase()
                      );
                      if (existing) {
                        setCategoryId(existing.id);
                        addToast('info', `"${existing.name}" already exists and has been selected.`);
                        return;
                      }
                      const created = addCategory({
                        merchantId: activeMerchant.id,
                        name: name.trim(),
                        icon: 'Tag',
                        color: 'blue',
                        description: `Custom category created by ${activeMerchant.businessName}`
                      });
                      setCategoryId(created.id);
                    }}
                  />

                  {showNewCategoryInput && (
                    <div className="mt-2 p-3 bg-blue-50/60 border border-blue-200 rounded-xl space-y-2">
                      <p className="text-[11px] font-medium text-slate-600">
                        Create a custom category — it will also be added to the Admin categories list automatically.
                      </p>
                      <div className="flex items-center gap-2">
                        <input
                          id="input-inline-category-name"
                          type="text"
                          value={newCategoryName}
                          onChange={e => setNewCategoryName(e.target.value)}
                          placeholder="Enter new category name..."
                          className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                        />
                        <button
                          type="button"
                          id="btn-save-inline-category"
                          onClick={() => {
                            const trimmed = newCategoryName.trim();
                            if (!trimmed) {
                              addToast('error', 'Please enter a category name.');
                              return;
                            }
                            const existing = categories.find(
                              c => c.name.trim().toLowerCase() === trimmed.toLowerCase()
                            );
                            if (existing) {
                              setCategoryId(existing.id);
                              setNewCategoryName('');
                              setShowNewCategoryInput(false);
                              addToast('info', `"${existing.name}" already exists and has been selected.`);
                              return;
                            }
                            const created = addCategory({
                              merchantId: activeMerchant.id,
                              name: trimmed,
                              icon: 'Tag',
                              color: 'blue',
                              description: `Custom category created by ${activeMerchant.businessName}`
                            });
                            setCategoryId(created.id);
                            setNewCategoryName('');
                            setShowNewCategoryInput(false);
                          }}
                          className="px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {editingFlyer && (
                  <>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Discount (%)</label>
                      <div className="relative">
                        <input
                          id="input-flyer-discount"
                          type="number"
                          min={0}
                          max={100}
                          value={discountPercentage}
                          onChange={e => setDiscountPercentage(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] font-bold text-[#4285F4]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Coupon Code (Optional)</label>
                      <input
                        id="input-flyer-coupon"
                        type="text"
                        placeholder="e.g. MEGA50"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold uppercase focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] text-slate-900"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Section 5: Campaign Validity Dates */}
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Calendar className="w-4 h-4 text-[#4285F4]" />
                  Campaign Validity Schedule <span className="text-rose-500">*</span>
                </span>
                {(() => {
                  const duration = calculateDurationInDays(startDate, expiryDate);
                  if (duration !== null) {
                    if (duration < 0) {
                      return (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Expiry date must be after start date
                        </span>
                      );
                    }
                    return (
                      <span className="text-[10px] font-extrabold text-[#4285F4] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                        ⚡ Duration: {duration} {duration === 1 ? 'day' : 'days'}
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Date *</label>
                  <input
                    id="input-flyer-start"
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-rose-700 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-rose-600" />
                    Expiry Date & Time *
                  </label>
                  <input
                    id="input-flyer-expiry"
                    type="datetime-local"
                    required
                    value={expiryDate.includes('T') ? expiryDate.slice(0, 16) : `${expiryDate}T23:59`}
                    onChange={e => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border border-rose-200 focus:border-rose-500 bg-rose-50/20 rounded-xl focus:ring-2 focus:ring-rose-500 font-bold text-slate-900 text-xs"
                  />
                  <p className="text-[10px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-rose-500 shrink-0" />
                    Auto-deleted 5 hours after expiry date & time
                  </p>
                </div>
              </div>
            </div>

            {/* Section 6: Offer Details */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 mb-1">Offer Details & Highlights</label>
              <textarea
                id="textarea-flyer-details"
                rows={3}
                placeholder="Buy 1 Get 1 free on selected groceries, electronics, or fashion items..."
                value={offerDetails}
                onChange={e => setOfferDetails(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4] text-slate-800 leading-relaxed"
              />
            </div>

            {/* Action Buttons */}
            <div className="sticky -bottom-4 sm:-bottom-6 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xs border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 z-10">
              <button
                type="button"
                id="btn-cancel-flyer-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-flyer-modal"
                className="w-full sm:w-auto justify-center px-6 py-2.5 bg-gradient-to-r from-[#4285F4] to-indigo-600 hover:from-[#3367D6] hover:to-indigo-700 text-white rounded-xl font-black shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {editingFlyer ? 'Save Flyer Changes' : 'Publish Flyer Catalog'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Mobile Preview Modal */}
      {previewFlyer && (
        <FlyerPreviewModal
          flyer={previewFlyer}
          isOpen={!!previewFlyer}
          onClose={() => setPreviewFlyer(null)}
        />
      )}
    </div>
  );
};

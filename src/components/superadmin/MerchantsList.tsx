import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Merchant, Branch, SubscriptionPlanTier, PaymentStatus, PaymentRecord } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { CurrencySelect } from '../common/CurrencySelect';
import { StoreLocationField, getSafeMapUrl } from '../common/StoreLocationField';
import { formatMoney } from '../../utils/geoCurrency';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Eye,
  Power,
  ShieldCheck,
  CreditCard,
  Store,
  GitBranch,
  FileText,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Building2,
  MapPin,
  Check,
  X,
  Edit3,
  Upload,
  Save,
  Crown,
  Receipt
} from 'lucide-react';

export const MerchantsList: React.FC = () => {
  const {
    merchants,
    stores,
    branches,
    flyers,
    plans,
    settings,
    tourOperators,
    updateMerchant,
    toggleMerchantStatus,
    setActiveNav,
    setActiveMerchantId,
    setRole,
    approveBranch,
    rejectBranch,
    approveStore,
    rejectStore,
    addToast
  } = useApp();

  const [viewTab, setViewTab] = useState<'merchants' | 'branches' | 'pending'>('merchants');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);

  // Edit Merchant Modal state
  const [editingMerchant, setEditingMerchant] = useState<Merchant | null>(null);
  const [editForm, setEditForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    secondaryPhone: '',
    country: '',
    currency: 'USD',
    licenseNumber: '',
    licenseDocument: '',
    logo: '',
    status: 'active' as Merchant['status'],
    subscriptionPlan: 'Starter' as SubscriptionPlanTier,
    subscriptionStart: '',
    subscriptionEnd: '',
    paidAmount: 0,
    dueAmount: 0,
    paymentStatus: 'Paid' as PaymentStatus,
    paymentMethod: 'Cash' as PaymentRecord['paymentMethod'],
    username: '',
    password: '',
    locationUrl: ''
  });
  const editLogoInputRef = useRef<HTMLInputElement>(null);
  const editLicenseInputRef = useRef<HTMLInputElement>(null);

  // Rejection modal state
  const [rejectModalBranch, setRejectModalBranch] = useState<Branch | null>(null);
  const [rejectModalStoreId, setRejectModalStoreId] = useState<string | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [receiptPreviewStoreId, setReceiptPreviewStoreId] = useState<string | null>(null);

  // Pending store & branch requests
  const pendingStores = stores.filter(s => s.status === 'pending_approval' || s.approvalStatus === 'pending');
  const pendingBranches = branches.filter(b => b.status === 'pending_approval' || b.approvalStatus === 'pending');
  const totalPendingApprovals = pendingStores.length + pendingBranches.length;
  // Active approved branches
  const activeBranches = branches.filter(b => b.status === 'active' || b.approvalStatus === 'approved');

  const filteredMerchants = merchants.filter(m => {
    const matchesSearch =
      m.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && m.status === 'active') ||
      (statusFilter === 'due' && m.paymentStatus === 'Due') ||
      (statusFilter === 'overdue' && m.paymentStatus === 'Overdue') ||
      (statusFilter === 'inactive' && m.status === 'inactive');

    return matchesSearch && matchesStatus;
  });

  const filteredBranches = activeBranches.filter(b => {
    const merchant = merchants.find(m => m.id === b.merchantId);
    const store = stores.find(s => s.id === b.storeId);
    const search = searchTerm.toLowerCase();

    return (
      b.name.toLowerCase().includes(search) ||
      b.city.toLowerCase().includes(search) ||
      (merchant && merchant.businessName.toLowerCase().includes(search)) ||
      (store && store.name.toLowerCase().includes(search))
    );
  });

  const handleConfirmReject = () => {
    if (!rejectModalBranch) return;
    rejectBranch(rejectModalBranch.id, rejectionReasonInput || 'Rejected by Super Admin review');
    setRejectModalBranch(null);
    setRejectionReasonInput('');
  };

  const handleConfirmRejectStore = () => {
    if (!rejectModalStoreId) return;
    rejectStore(rejectModalStoreId, rejectionReasonInput || 'Rejected by Super Admin review');
    setRejectModalStoreId(null);
    setRejectionReasonInput('');
  };

  const handleOpenEditMerchant = (m: Merchant) => {
    setSelectedMerchant(null);
    setEditingMerchant(m);
    setEditForm({
      businessName: m.businessName || '',
      ownerName: m.ownerName || '',
      email: m.email || '',
      phone: m.phone || '',
      secondaryPhone: m.secondaryPhone || '',
      country: m.country || '',
      currency: m.currency || settings.currencyCode || 'USD',
      licenseNumber: m.licenseNumber || '',
      licenseDocument: m.licenseDocument || '',
      logo: m.logo || '',
      status: m.status || 'active',
      subscriptionPlan: m.subscriptionPlan || 'Starter',
      subscriptionStart: m.subscriptionStart || '',
      subscriptionEnd: m.subscriptionEnd || '',
      paidAmount: Number.isFinite(Number(m.paidAmount)) ? Number(m.paidAmount) : 0,
      dueAmount: Number.isFinite(Number(m.dueAmount)) ? Number(m.dueAmount) : 0,
      paymentStatus: m.paymentStatus || 'Paid',
      paymentMethod: m.paymentMethod || 'Cash',
      username: m.username || (m.email || '').split('@')[0] || '',
      password: m.password || 'merchant123',
      locationUrl: m.locationUrl || ''
    });
    if (editLogoInputRef.current) editLogoInputRef.current.value = '';
    if (editLicenseInputRef.current) editLicenseInputRef.current.value = '';
  };

  const handleEditLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('error', 'Please upload a valid image file (PNG, JPG, WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Logo image must be less than 5 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setEditForm(prev => ({ ...prev, logo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEditLicenseChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isAllowed =
      file.type === 'application/pdf' ||
      file.type.startsWith('image/') ||
      /\.(pdf|png|jpe?g|webp)$/i.test(file.name);
    if (!isAllowed) {
      addToast('error', 'Please upload a valid PDF or image file (PNG, JPG, WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'License document must be less than 5 MB.');
      e.target.value = '';
      return;
    }
    setEditForm(prev => ({ ...prev, licenseDocument: file.name }));
  };

  const handleSaveEditMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMerchant) return;
    if (!editForm.businessName.trim() || !editForm.ownerName.trim() || !editForm.email.trim()) {
      addToast('error', 'Business name, owner name, and email are required.');
      return;
    }

    updateMerchant(editingMerchant.id, {
      businessName: editForm.businessName.trim(),
      ownerName: editForm.ownerName.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
      secondaryPhone: editForm.secondaryPhone.trim() || undefined,
      country: editForm.country.trim() || undefined,
      currency: editForm.currency.trim() || 'USD',
      licenseNumber: editForm.licenseNumber.trim() || undefined,
      licenseDocument: editForm.licenseDocument.trim() || undefined,
      logo: editForm.logo || editingMerchant.logo,
      status: editForm.status,
      subscriptionPlan: editForm.subscriptionPlan,
      subscriptionStart: editForm.subscriptionStart,
      subscriptionEnd: editForm.subscriptionEnd,
      paidAmount: Number(editForm.paidAmount) || 0,
      dueAmount: Number(editForm.dueAmount) || 0,
      paymentStatus: editForm.paymentStatus,
      paymentMethod: editForm.paymentMethod,
      username: editForm.username.trim() || undefined,
      password: editForm.password || undefined,
      locationUrl: editForm.locationUrl.trim() || undefined
    });

    setEditingMerchant(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#4285F4]" />
            Merchant Directory & Branch Approvals
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin Portal: Manage registered merchant accounts, review new branch requests, and inspect active locations.
          </p>
        </div>
        <button
          id="btn-add-merchant-directory"
          onClick={() => setActiveNav('add-merchant')}
          className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Merchant
        </button>
      </div>

      {/* Directory Tab Navigation */}
      <div className="overflow-x-auto max-w-full">
        <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 whitespace-nowrap">
          <button
            onClick={() => setViewTab('merchants')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              viewTab === 'merchants'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            Supermarkets ({merchants.length})
          </button>

          <button
            onClick={() => setViewTab('branches')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              viewTab === 'branches'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch className="w-4 h-4 shrink-0" />
            Active Branches ({activeBranches.length})
          </button>

          <button
            onClick={() => setViewTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              viewTab === 'pending'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            Pending Approvals
            {totalPendingApprovals > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                viewTab === 'pending' ? 'bg-white text-amber-600' : 'bg-amber-500 text-white'
              }`}>
                {totalPendingApprovals}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="input-search-merchants"
            type="text"
            placeholder={
              viewTab === 'merchants'
                ? "Search business, owner, or email..."
                : "Search branch name, supermarket name, or city..."
            }
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
          />
        </div>

        {viewTab === 'merchants' && (
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {['all', 'active', 'due', 'overdue', 'inactive'].map(filter => (
              <button
                key={filter}
                id={`filter-merchant-${filter}`}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-[#4285F4] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* VIEW TAB 1: SUPERMARKET BUSINESSES TABLE */}
      {viewTab === 'merchants' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="p-3.5">Merchant</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">Plan & Validity</th>
                  <th className="p-3.5 text-center">Stores</th>
                  <th className="p-3.5 text-center">Branches</th>
                  <th className="p-3.5 text-center">Flyers</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMerchants.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No merchants found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredMerchants.map(m => {
                    const mStores = stores.filter(s => s.merchantId === m.id);
                    const mBranches = branches.filter(b => b.merchantId === m.id);
                    const mFlyers = flyers.filter(f => f.merchantId === m.id);

                    return (
                      <tr key={m.id} className="hover:bg-blue-50/20 transition-colors">
                        <td className="p-3.5 font-semibold text-slate-900 flex items-center gap-3">
                          <img
                            src={m.logo}
                            alt={m.businessName}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{m.businessName}</div>
                            <div className="text-[10px] text-slate-400">ID: {m.id}</div>
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-600 space-y-0.5">
                          <div className="font-medium text-slate-800 flex items-center justify-between gap-1">
                            <span>{m.ownerName}</span>
                            {m.country && (
                              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded">
                                🌍 {m.country}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-[#4285F4]" />
                            {m.email}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#4285F4] font-bold text-[11px]">
                            {m.subscriptionPlan}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">Expires: {m.subscriptionEnd}</div>
                        </td>
                        <td className="p-3.5 text-center font-extrabold text-slate-800">{mStores.length}</td>
                        <td className="p-3.5 text-center font-extrabold text-slate-800">{mBranches.length}</td>
                        <td className="p-3.5 text-center font-extrabold text-[#4285F4]">{mFlyers.length}</td>
                        <td className="p-3.5">
                          <StatusBadge status={m.status === 'inactive' ? 'inactive' : m.paymentStatus} size="sm" />
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              id={`btn-edit-merchant-${m.id}`}
                              onClick={() => handleOpenEditMerchant(m)}
                              className="p-1.5 text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Merchant"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              id={`btn-view-merchant-${m.id}`}
                              onClick={() => setSelectedMerchant(m)}
                              className="p-1.5 text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              id={`btn-toggle-status-${m.id}`}
                              onClick={() => toggleMerchantStatus(m.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                m.status === 'active'
                                  ? 'text-emerald-600 hover:bg-emerald-50'
                                  : 'text-rose-600 hover:bg-rose-50'
                              }`}
                              title={m.status === 'active' ? 'Deactivate Merchant' : 'Activate Merchant'}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              id={`btn-login-merchant-${m.id}`}
                              onClick={() => {
                                setActiveMerchantId(m.id);
                                setRole('merchant');
                                setActiveNav('dashboard');
                              }}
                              className="px-3 py-1.5 bg-[#2563EB] text-white rounded-lg text-xs font-semibold hover:bg-[#1D4ED8] transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                            >
                              Login as Store
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW TAB 2: ACTIVE MERCHANT BRANCHES DIRECTORY */}
      {viewTab === 'branches' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Active Approved Branches Directory</h3>
              <p className="text-xs text-slate-500">Every active branch location mapped clearly to its Main Supermarket Name.</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-[#4285F4] rounded-full">
              {filteredBranches.length} Approved Locations
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="p-3.5">Branch Name</th>
                  <th className="p-3.5">Main Supermarket / Merchant Name</th>
                  <th className="p-3.5">Linked Store</th>
                  <th className="p-3.5">City & Address</th>
                  <th className="p-3.5">Manager & Phone</th>
                  <th className="p-3.5">Hours</th>
                  <th className="p-3.5">Approval Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredBranches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                      No active approved branches match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredBranches.map(b => {
                    const merchant = merchants.find(m => m.id === b.merchantId);
                    const store = stores.find(s => s.id === b.storeId);

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#4285F4] shrink-0" />
                          <div>
                            <span className="font-extrabold text-slate-900 block">{b.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {b.id}</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            {merchant?.logo && (
                              <img src={merchant.logo} alt="" className="w-6 h-6 rounded-lg object-cover border border-slate-200" />
                            )}
                            <div>
                              <span className="font-bold text-slate-900 block">{merchant?.businessName || 'Unknown Supermarket'}</span>
                              <span className="text-[10px] text-slate-400 font-normal">{merchant?.ownerName}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-[#4285F4]">
                          {store?.name || 'Store'}
                        </td>
                        <td className="p-3.5 text-slate-600">
                          <div className="font-medium text-slate-800">{b.address}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{b.city}</div>
                        </td>
                        <td className="p-3.5 text-slate-700">
                          <div className="font-semibold text-slate-800">{b.managerName}</div>
                          <div className="text-[10px] text-slate-400">{b.phone}</div>
                        </td>
                        <td className="p-3.5 text-slate-600 font-medium">{b.operatingHours}</td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Approved
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW TAB 3: PENDING STORE & BRANCH APPROVAL REQUESTS */}
      {viewTab === 'pending' && (
        <div className="space-y-5">
          {tourOperators.some(op => op.approvalStatus === 'pending') && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-amber-950">
                    {tourOperators.filter(op => op.approvalStatus === 'pending').length} Tour Operator Request(s) Pending
                  </h4>
                  <p className="text-xs text-amber-800 truncate">
                    Tour Operators are managed separately under Tour Packages.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('tour-packages')}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
              >
                Review Tour Operators
              </button>
            </div>
          )}

          {/* Pending Store Requests */}
          <div className="bg-white rounded-2xl border border-purple-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-purple-50/60 border-b border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-purple-100 text-purple-800 rounded-xl shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-purple-950">Pending Store Requests</h3>
                  <p className="text-xs text-purple-800 font-medium">Review new store details, selected subscription plan, and payment information before approving.</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-purple-600 text-white text-xs font-extrabold rounded-full shadow-xs whitespace-nowrap shrink-0 self-start sm:self-center">
                {pendingStores.length} Store {pendingStores.length === 1 ? 'Request' : 'Requests'}
              </span>
            </div>

            {pendingStores.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="font-bold text-slate-700 text-xs">All Store Requests Clear!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">No new store approval requests are currently waiting.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingStores.map(s => {
                  const merchant = merchants.find(m => m.id === s.merchantId);
                  return (
                    <div key={s.id} className="p-4 hover:bg-purple-50/20 transition-colors space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <img
                            src={s.logo}
                            alt={s.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0 bg-white"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-black text-slate-900">{s.name}</h4>
                              <StatusBadge status="pending_approval" size="sm" />
                            </div>
                            <p className="text-[11px] text-slate-600 font-semibold">
                              {s.category}{s.country ? ` • ${s.country}` : ''}
                            </p>
                            {s.description && (
                              <p className="text-xs text-slate-500 leading-relaxed">{s.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-0.5">
                              <span>
                                Merchant: <strong className="text-slate-800">{merchant?.businessName || 'Unknown'}</strong>
                                {merchant?.ownerName ? ` (${merchant.ownerName})` : ''}
                              </span>
                              {merchant?.phone && <span>Phone: <strong className="text-slate-700">{merchant.phone}</strong></span>}
                              {s.requestedAt && <span>Submitted: <strong className="text-slate-700">{s.requestedAt}</strong></span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-start">
                          <button
                            id={`btn-approve-store-${s.id}`}
                            onClick={() => approveStore(s.id)}
                            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve Store
                          </button>
                          <button
                            id={`btn-reject-store-${s.id}`}
                            onClick={() => {
                              setRejectModalStoreId(s.id);
                              setRejectionReasonInput('');
                            }}
                            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      </div>

                      {/* Subscription Plan & Payment Breakdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <Crown className="w-3 h-3 text-purple-600" /> Subscription Plan
                          </span>
                          <span className="font-black text-slate-900 block mt-0.5">
                            {s.subscriptionPlan || '—'}
                            {typeof s.planPrice === 'number' && s.planPrice > 0
                              ? ` • ${formatMoney(s.planPrice, settings.currencySymbol)}/mo`
                              : ''}
                          </span>
                          {(s.subscriptionStart || s.subscriptionEnd) && (
                            <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                              {s.subscriptionStart || '—'} → {s.subscriptionEnd || '—'}
                            </span>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-emerald-600" /> Payment Method
                          </span>
                          <span className="font-black text-slate-900 block mt-0.5">
                            {s.paymentMethod || 'Not specified'}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400">Reference / Slip #</span>
                          <span className="font-bold text-slate-800 block mt-0.5 font-mono text-[11px] truncate">
                            {s.paymentReference || '—'}
                          </span>
                          {s.paymentNotes && (
                            <span className="text-[10px] text-slate-500 block mt-0.5 truncate" title={s.paymentNotes}>
                              Note: {s.paymentNotes}
                            </span>
                          )}
                          {getSafeMapUrl(s.locationUrl) && (
                            <a
                              href={getSafeMapUrl(s.locationUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-[#1E62EC] hover:underline"
                            >
                              <MapPin className="w-3 h-3" />
                              View Store Location
                            </a>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <Receipt className="w-3 h-3 text-blue-600" /> Payment Receipt
                          </span>
                          {s.paymentReceipt ? (
                            <button
                              type="button"
                              onClick={() => setReceiptPreviewStoreId(s.id)}
                              className="mt-1 px-2.5 py-1 bg-white border border-blue-200 text-[#1E62EC] hover:bg-blue-50 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              View Receipt
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium block mt-0.5">No file attached</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Branch Requests */}
          <div className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-amber-50/60 border-b border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl shrink-0">
                  <Clock className="w-5 h-5 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-amber-950">Pending Branch Review Queue</h3>
                  <p className="text-xs text-amber-800 font-medium">Review and take action on new branch requests submitted by merchant accounts.</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-amber-500 text-white text-xs font-extrabold rounded-full shadow-xs whitespace-nowrap shrink-0 self-start sm:self-center">
                {pendingBranches.length} Requests Awaiting Action
              </span>
            </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-amber-100 bg-amber-50/30 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                  <th className="p-3.5">Requested Branch Name</th>
                  <th className="p-3.5">Main Supermarket Name</th>
                  <th className="p-3.5">Store Category</th>
                  <th className="p-3.5">City & Address</th>
                  <th className="p-3.5">Manager & Contact</th>
                  <th className="p-3.5">Submission Date</th>
                  <th className="p-3.5 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {pendingBranches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                      <p className="font-bold text-slate-700">All Branch Requests Clear!</p>
                      <p className="text-xs text-slate-400">There are currently no new branch review requests pending Super Admin approval.</p>
                    </td>
                  </tr>
                ) : (
                  pendingBranches.map(b => {
                    const merchant = merchants.find(m => m.id === b.merchantId);
                    const store = stores.find(s => s.id === b.storeId);

                    return (
                      <tr key={b.id} className="hover:bg-amber-50/20 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                          <div>
                            <span className="font-extrabold text-slate-900 block">{b.name}</span>
                            <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                              Pending Review
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            {merchant?.logo && (
                              <img src={merchant.logo} alt="" className="w-7 h-7 rounded-lg object-cover border border-slate-200" />
                            )}
                            <div>
                              <span className="font-extrabold text-slate-900 block">{merchant?.businessName || 'Unknown Supermarket'}</span>
                              <span className="text-[10px] text-slate-400 font-normal">Owner: {merchant?.ownerName}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-[#4285F4]">
                          {store?.name || 'Store'}
                        </td>
                        <td className="p-3.5 text-slate-600">
                          <div className="font-medium text-slate-800">{b.address}</div>
                          <div className="text-[10px] text-slate-500 font-bold">{b.city}</div>
                        </td>
                        <td className="p-3.5 text-slate-700">
                          <div className="font-semibold text-slate-800">{b.managerName}</div>
                          <div className="text-[10px] text-slate-400">{b.phone}</div>
                        </td>
                        <td className="p-3.5 text-slate-500 font-medium">
                          {b.requestedAt || 'Recently'}
                        </td>
                        <td className="p-3.5 text-right space-x-2">
                          <button
                            onClick={() => approveBranch(b.id)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>

                          <button
                            onClick={() => {
                              setRejectModalBranch(b);
                              setRejectionReasonInput('');
                            }}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      )}

      {/* Reject Store Reason Modal */}
      {rejectModalStoreId && (() => {
        const targetStore = stores.find(s => s.id === rejectModalStoreId);
        return (
          <Modal
            isOpen={!!rejectModalStoreId}
            onClose={() => setRejectModalStoreId(null)}
            title="Reject Store Request"
            subtitle={`Store: "${targetStore?.name || ''}" • Merchant: ${merchants.find(m => m.id === targetStore?.merchantId)?.businessName || ''}`}
            maxWidth="sm"
          >
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>Rejecting this store request will notify the merchant along with your reason.</p>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason for Rejection (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Payment receipt not verified, incomplete details..."
                  value={rejectionReasonInput}
                  onChange={e => setRejectionReasonInput(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setRejectModalStoreId(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmRejectStore}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Payment Receipt Preview Modal */}
      {receiptPreviewStoreId && (() => {
        const targetStore = stores.find(s => s.id === receiptPreviewStoreId);
        if (!targetStore?.paymentReceipt) return null;
        const isPdf = targetStore.paymentReceipt.startsWith('data:application/pdf');
        return (
          <Modal
            isOpen={!!receiptPreviewStoreId}
            onClose={() => setReceiptPreviewStoreId(null)}
            title="Payment Receipt"
            subtitle={`${targetStore.name} • ${targetStore.paymentMethod || 'Payment'}${targetStore.paymentReference ? ` • Ref: ${targetStore.paymentReference}` : ''}`}
            maxWidth="lg"
          >
            <div className="space-y-4">
              {isPdf ? (
                <iframe
                  src={targetStore.paymentReceipt}
                  title="Payment Receipt PDF"
                  className="w-full h-[60dvh] rounded-xl border border-slate-200 bg-slate-50"
                />
              ) : (
                <img
                  src={targetStore.paymentReceipt}
                  alt={targetStore.paymentReceiptName || 'Payment Receipt'}
                  className="w-full max-h-[60dvh] object-contain rounded-xl border border-slate-200 bg-slate-50"
                />
              )}
              <div className="flex justify-end gap-2">
                <a
                  href={targetStore.paymentReceipt}
                  download={targetStore.paymentReceiptName || 'payment-receipt'}
                  className="px-4 py-2 bg-[#1E62EC] hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                >
                  Download Receipt
                </a>
                <button
                  type="button"
                  onClick={() => setReceiptPreviewStoreId(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Reject Branch Reason Modal */}
      {rejectModalBranch && (
        <Modal
          isOpen={!!rejectModalBranch}
          onClose={() => setRejectModalBranch(null)}
          title={`Reject Branch Request`}
          subtitle={`Branch: "${rejectModalBranch.name}" • Supermarket: ${merchants.find(m => m.id === rejectModalBranch.merchantId)?.businessName}`}
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p>Rejecting this branch request will notify the store owner and prevent it from appearing in the active directory.</p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Reason for Rejection (Optional)</label>
              <textarea
                rows={3}
                placeholder="e.g. Incomplete address verification, duplicate listing, or unverified commercial license..."
                value={rejectionReasonInput}
                onChange={e => setRejectionReasonInput(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalBranch(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Detail Merchant Modal */}
      {selectedMerchant && (
        <Modal
          isOpen={!!selectedMerchant}
          onClose={() => setSelectedMerchant(null)}
          title={selectedMerchant.businessName}
          subtitle={`Merchant Profile & Subscription Overview`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
              <img
                src={selectedMerchant.logo}
                alt={selectedMerchant.businessName}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-xs"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{selectedMerchant.businessName}</h3>
                  <div className="flex items-center gap-1.5">
                    {selectedMerchant.country && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                        🌍 {selectedMerchant.country}
                      </span>
                    )}
                    {selectedMerchant.currency && (
                      <span className="px-2 py-0.5 bg-blue-100 text-[#4285F4] text-[10px] font-bold rounded-md">
                        Currency: {selectedMerchant.currency}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600">Owner: {selectedMerchant.ownerName}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#4285F4]" /> {selectedMerchant.email}</span>
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> Primary: {selectedMerchant.phone}</span>
                  {selectedMerchant.secondaryPhone && (
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> Secondary: {selectedMerchant.secondaryPhone}</span>
                  )}
                  {getSafeMapUrl(selectedMerchant.locationUrl) && (
                    <a
                      href={getSafeMapUrl(selectedMerchant.locationUrl)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-[#1E62EC] border border-blue-200 font-bold hover:bg-blue-100 transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      Store Location
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Commercial License & Legal Info */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Trade License Number:</span>
                <span className="font-mono font-bold text-slate-800">{selectedMerchant.licenseNumber || 'Not Provided'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">License Document:</span>
                {selectedMerchant.licenseDocument ? (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md flex items-center gap-1">
                    <FileText className="w-3 h-3" /> {selectedMerchant.licenseDocument}
                  </span>
                ) : (
                  <span className="text-slate-400 italic text-[11px]">No File Attached</span>
                )}
              </div>
            </div>

            {/* Store Access Credentials (For Login) */}
            <div className="p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-2.5 text-xs">
              <h4 className="font-bold text-purple-950 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                <ShieldCheck className="w-4 h-4 text-purple-600" /> Supermarket Login Credentials
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Username</span>
                  <span className="font-mono font-bold text-slate-800 bg-white border border-purple-100/30 rounded-lg px-2.5 py-1 block mt-0.5 select-all">
                    {selectedMerchant.username || selectedMerchant.email.split('@')[0]}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Password</span>
                  <span className="font-mono font-bold text-slate-800 bg-white border border-purple-100/30 rounded-lg px-2.5 py-1 block mt-0.5 select-all">
                    {selectedMerchant.password || 'merchant123'}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Provide these credentials to the supermarket owner to access their Merchant Portal.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <Store className="w-4 h-4 text-[#4285F4] mx-auto mb-1" />
                <span className="text-[10px] text-slate-500">Stores</span>
                <div className="text-base font-bold text-slate-900">
                  {stores.filter(s => s.merchantId === selectedMerchant.id).length}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <GitBranch className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                <span className="text-[10px] text-slate-500 font-medium">Approved Branches</span>
                <div className="text-base font-bold text-slate-900">
                  {branches.filter(b => b.merchantId === selectedMerchant.id && (b.status === 'active' || b.approvalStatus === 'approved')).length}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <FileText className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <span className="text-[10px] text-slate-500">Flyers Uploaded</span>
                <div className="text-base font-bold text-[#4285F4]">
                  {flyers.filter(f => f.merchantId === selectedMerchant.id).length}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Subscription Plan:</span>
                <span className="font-bold text-[#4285F4]">{selectedMerchant.subscriptionPlan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Plan Period:</span>
                <span className="font-semibold text-slate-800">{selectedMerchant.subscriptionStart} to {selectedMerchant.subscriptionEnd}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid:</span>
                <span className="font-bold text-emerald-600">{formatMoney(selectedMerchant.paidAmount, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Outstanding Due:</span>
                <span className="font-bold text-amber-600">{formatMoney(selectedMerchant.dueAmount, settings.currencySymbol)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                id="btn-edit-from-view-modal"
                type="button"
                onClick={() => handleOpenEditMerchant(selectedMerchant)}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Merchant
              </button>
              <button
                id="btn-close-merchant-modal"
                onClick={() => setSelectedMerchant(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Merchant Modal */}
      {editingMerchant && (
        <Modal
          isOpen={!!editingMerchant}
          onClose={() => setEditingMerchant(null)}
          title="Edit Merchant Information"
          subtitle={`Update account profile, contact details, subscription, and login credentials for ${editingMerchant.businessName}`}
          maxWidth="2xl"
        >
          <form onSubmit={handleSaveEditMerchant} className="space-y-5 text-sm">
            {/* Logo Upload */}
            <div className="flex items-center gap-4 p-3.5 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                {editForm.logo ? (
                  <img src={editForm.logo} alt="Merchant Logo" className="w-full h-full object-cover" />
                ) : (
                  <Store className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <input
                  ref={editLogoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/*"
                  onChange={handleEditLogoChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => editLogoInputRef.current?.click()}
                    className="px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Change Logo
                  </button>
                  <span className="text-xs text-slate-500">PNG, JPG, WebP (max 5 MB)</span>
                </div>
              </div>
            </div>

            {/* Business & Owner Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.businessName}
                  onChange={e => setEditForm(prev => ({ ...prev, businessName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.ownerName}
                  onChange={e => setEditForm(prev => ({ ...prev, ownerName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={e => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Phone *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                  placeholder="e.g. 5550192831"
                  value={editForm.phone}
                  onChange={e => setEditForm(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '') }))}
                  onKeyDown={e => {
                    if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                    }
                  }}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Phone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={editForm.secondaryPhone}
                  onChange={e => setEditForm(prev => ({ ...prev, secondaryPhone: e.target.value.replace(/\D/g, '') }))}
                  onKeyDown={e => {
                    if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                    }
                  }}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trade License Number</label>
                <input
                  type="text"
                  value={editForm.licenseNumber}
                  onChange={e => setEditForm(prev => ({ ...prev, licenseNumber: e.target.value }))}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                <input
                  type="text"
                  value={editForm.country}
                  onChange={e => setEditForm(prev => ({ ...prev, country: e.target.value }))}
                  placeholder="e.g. UAE"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
                <CurrencySelect
                  id="select-edit-merchant-currency"
                  value={editForm.currency}
                  onChange={code => setEditForm(prev => ({ ...prev, currency: code }))}
                />
              </div>
              <div className="sm:col-span-2">
                <StoreLocationField
                  id="input-edit-merchant-location"
                  value={editForm.locationUrl}
                  onChange={val => setEditForm(prev => ({ ...prev, locationUrl: val }))}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trade License Document</label>
                <div className="flex flex-wrap items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <input
                    ref={editLicenseInputRef}
                    type="file"
                    accept="application/pdf,image/png,image/jpeg,image/webp,.pdf"
                    onChange={handleEditLicenseChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => editLicenseInputRef.current?.click()}
                    className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {editForm.licenseDocument ? 'Replace File' : 'Upload License (PDF/Image)'}
                  </button>
                  {editForm.licenseDocument ? (
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{editForm.licenseDocument}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditForm(prev => ({ ...prev, licenseDocument: '' }));
                          if (editLicenseInputRef.current) editLicenseInputRef.current.value = '';
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remove License Document"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">PDF, PNG, JPG, or WebP (max 5 MB)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Subscription Package & Billing */}
            {(() => {
              const merchantStoresCount = stores.filter(s => s.merchantId === editingMerchant.id).length;
              const merchantBranchesCount = branches.filter(b => b.merchantId === editingMerchant.id).length;
              const merchantFlyersCount = flyers.filter(f => f.merchantId === editingMerchant.id).length;
              const selectedPlan = plans.find(p => p.name === editForm.subscriptionPlan);
              const planChanged = editForm.subscriptionPlan !== editingMerchant.subscriptionPlan;

              const usageMetrics = selectedPlan
                ? [
                    { label: 'Stores', used: merchantStoresCount, limit: selectedPlan.maxStores },
                    { label: 'Branches', used: merchantBranchesCount, limit: selectedPlan.maxBranches },
                    { label: 'Flyers', used: merchantFlyersCount, limit: selectedPlan.maxFlyers }
                  ]
                : [];
              const hasLimitWarning = usageMetrics.some(item => item.used > item.limit);

              return (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-[#2563EB]" />
                        Subscription Package & Billing
                      </h4>
                      {planChanged && (
                        <p className="text-xs text-[#2563EB] font-semibold mt-0.5">
                          Package change: {editingMerchant.subscriptionPlan} &rarr; {editForm.subscriptionPlan}
                        </p>
                      )}
                    </div>
                    {selectedPlan && (
                      <button
                        type="button"
                        id="btn-apply-plan-price"
                        onClick={() =>
                          setEditForm(prev => ({
                            ...prev,
                            paidAmount: selectedPlan.pricePerMonth,
                            dueAmount: 0,
                            paymentStatus: 'Paid'
                          }))
                        }
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Apply {formatMoney(selectedPlan.pricePerMonth, settings.currencySymbol)}/mo to Paid
                      </button>
                    )}
                  </div>

                  {/* Visual Package Selector Cards */}
                  {plans.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {plans.map(plan => {
                        const isSelected = editForm.subscriptionPlan === plan.name;
                        const isCurrent = editingMerchant.subscriptionPlan === plan.name;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            id={`btn-select-plan-${plan.name.toLowerCase()}`}
                            onClick={() =>
                              setEditForm(prev => ({ ...prev, subscriptionPlan: plan.name }))
                            }
                            className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                              isSelected
                                ? 'border-[#2563EB] bg-blue-50/50 shadow-xs'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5 flex-wrap">
                                    {plan.name}
                                    {isCurrent && (
                                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold">
                                        Current
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-base font-bold text-[#2563EB] mt-0.5">
                                    {formatMoney(plan.pricePerMonth, settings.currencySymbol)}
                                    <span className="text-xs font-normal text-slate-500">/mo</span>
                                  </div>
                                </div>
                                {isSelected && (
                                  <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0" />
                                )}
                              </div>

                              <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                                <div className="flex justify-between">
                                  <span>Stores</span>
                                  <span className="font-semibold text-slate-900">Up to {plan.maxStores}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Branches</span>
                                  <span className="font-semibold text-slate-900">Up to {plan.maxBranches}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Flyers</span>
                                  <span className="font-semibold text-slate-900">Up to {plan.maxFlyers}</span>
                                </div>
                              </div>
                            </div>

                            {plan.features.length > 0 && (
                              <ul className="space-y-1 pt-2 border-t border-slate-100 text-xs text-slate-500">
                                {plan.features.slice(0, 2).map((feat, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span className="leading-snug">{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Plan</label>
                      <select
                        value={editForm.subscriptionPlan}
                        onChange={e => setEditForm(prev => ({ ...prev, subscriptionPlan: e.target.value as SubscriptionPlanTier }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      >
                        {(['Starter', 'Professional', 'Enterprise'] as SubscriptionPlanTier[]).map(name => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Current Usage vs Selected Package Limits */}
                  {selectedPlan && (
                    <div
                      className={`p-3 rounded-xl border ${
                        hasLimitWarning
                          ? 'bg-amber-50 border-amber-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold text-slate-700">
                          Current usage vs {selectedPlan.name} limits
                        </span>
                        {hasLimitWarning && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Exceeds selected package limit
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        {usageMetrics.map(item => {
                          const overLimit = item.used > item.limit;
                          return (
                            <div
                              key={item.label}
                              className={`p-2 rounded-lg border text-center ${
                                overLimit
                                  ? 'bg-white border-amber-300 text-amber-900'
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}
                            >
                              <div className="text-slate-500 font-medium">{item.label}</div>
                              <div className="font-bold mt-0.5">
                                <span className={overLimit ? 'text-amber-700' : 'text-slate-900'}>
                                  {item.used}
                                </span>
                                <span className="text-slate-400 font-normal"> / {item.limit}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Status, Dates & Billing Amounts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Account Status</label>
                      <select
                        value={editForm.status}
                        onChange={e => setEditForm(prev => ({ ...prev, status: e.target.value as Merchant['status'] }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Status</label>
                      <select
                        value={editForm.paymentStatus}
                        onChange={e => setEditForm(prev => ({ ...prev, paymentStatus: e.target.value as PaymentStatus }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="Paid">Paid</option>
                        <option value="Due">Due</option>
                        <option value="Overdue">Overdue</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Start Date</label>
                      <input
                        type="date"
                        value={editForm.subscriptionStart}
                        onChange={e => setEditForm(prev => ({ ...prev, subscriptionStart: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Plan End Date</label>
                      <input
                        type="date"
                        value={editForm.subscriptionEnd}
                        onChange={e => setEditForm(prev => ({ ...prev, subscriptionEnd: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Paid ({settings.currencySymbol})</label>
                      <input
                        type="number"
                        min={0}
                        value={editForm.paidAmount}
                        onChange={e => setEditForm(prev => ({ ...prev, paidAmount: Number(e.target.value) }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Due ({settings.currencySymbol})</label>
                      <input
                        type="number"
                        min={0}
                        value={editForm.dueAmount}
                        onChange={e => setEditForm(prev => ({ ...prev, dueAmount: Number(e.target.value) }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                      <select
                        value={editForm.paymentMethod}
                        onChange={e => setEditForm(prev => ({ ...prev, paymentMethod: e.target.value as PaymentRecord['paymentMethod'] }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none bg-white font-medium text-slate-800"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Stripe">Stripe</option>
                        <option value="PayPal">PayPal</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Login Credentials */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Login Credentials</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={e => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="text"
                    value={editForm.password}
                    onChange={e => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="sticky -bottom-4 sm:-bottom-6 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xs border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 z-10">
              <button
                type="button"
                onClick={() => setEditingMerchant(null)}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-edit-merchant"
                className="w-full sm:w-auto justify-center px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

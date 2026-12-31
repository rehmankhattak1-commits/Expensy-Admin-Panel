import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentRecord, PaymentStatus, TourItinerary, TourOperator, TourOperatorPlanTier, TourPackage } from '../../types';
import { CURRENCIES } from '../../data/currencies';
import { TOUR_OPERATOR_PLANS, getTourPlanByTier, addMonthsToDate } from '../../data/tourPlans';
import { Modal } from '../common/Modal';
import {
  TourItineraryEditor,
  createEmptyItinerary,
  normalizeItineraryForSave,
} from './TourItineraryEditor';
import {
  Compass,
  Plus,
  Search,
  MapPin,
  Clock,
  Users,
  Edit3,
  Trash2,
  Power,
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Building2,
  Mail,
  Phone,
  Image as ImageIcon,
  ShieldCheck,
  Ban,
  RefreshCw,
  Route,
  Crown,
  Calendar,
  Check,
} from 'lucide-react';

interface TourPackagesManagerProps {
  mode: 'super_admin' | 'tour_operator';
}

interface PackageFormState {
  operatorId: string;
  operatorName: string;
  title: string;
  city: string;
  duration: string;
  image: string;
  pricePerPerson: string;
  currency: string;
  seatsTotal: string;
  status: 'active' | 'inactive';
  itinerary: TourItinerary;
}

const DEFAULT_TOUR_IMAGE =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80';

export const TourPackagesManager: React.FC<TourPackagesManagerProps> = ({ mode }) => {
  const {
    tourPackages,
    tourOperators,
    activeTourOperator,
    settings,
    addTourPackage,
    updateTourPackage,
    deleteTourPackage,
    approveTourOperator,
    rejectTourOperator,
    updateTourOperator,
    refreshTourOperators,
    addToast,
  } = useApp();

  const isSuperAdmin = mode === 'super_admin';
  const isApprovedOperator =
    isSuperAdmin || (activeTourOperator?.approvalStatus === 'approved' && activeTourOperator?.status !== 'rejected');

  const pendingOperatorsCount = useMemo(
    () => tourOperators.filter(op => op.approvalStatus === 'pending').length,
    [tourOperators]
  );

  const [activeTab, setActiveTab] = useState<'packages' | 'operators'>(() =>
    isSuperAdmin && tourOperators.some(op => op.approvalStatus === 'pending') ? 'operators' : 'packages'
  );
  const autoOpenedOperatorsRef = useRef(
    isSuperAdmin && tourOperators.some(op => op.approvalStatus === 'pending')
  );
  const [isSyncingOperators, setIsSyncingOperators] = useState(false);

  useEffect(() => {
    if (isSuperAdmin && pendingOperatorsCount > 0 && !autoOpenedOperatorsRef.current) {
      autoOpenedOperatorsRef.current = true;
      setActiveTab('operators');
    }
  }, [isSuperAdmin, pendingOperatorsCount]);

  const handleSyncOperators = async () => {
    setIsSyncingOperators(true);
    try {
      await refreshTourOperators(true);
    } finally {
      setIsSyncingOperators(false);
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [operatorFilter, setOperatorFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Add / Edit Package Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<TourPackage | null>(null);
  const [formState, setFormState] = useState<PackageFormState>({
    operatorId: '',
    operatorName: '',
    title: '',
    city: '',
    duration: '',
    image: '',
    pricePerPerson: '',
    currency: settings.currencyCode || 'USD',
    seatsTotal: '20',
    status: 'active',
    itinerary: createEmptyItinerary(),
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete Package Confirmation Modal
  const [deletingPkg, setDeletingPkg] = useState<TourPackage | null>(null);

  // Reject Operator Modal
  const [rejectingOperator, setRejectingOperator] = useState<TourOperator | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Edit Operator Package Modal (Super Admin — 6-Month & 1-Year only)
  const [pkgEditingOperator, setPkgEditingOperator] = useState<TourOperator | null>(null);
  const [opPkgPlan, setOpPkgPlan] = useState<TourOperatorPlanTier>('1-Year Package');
  const [opPkgStart, setOpPkgStart] = useState<string>('');
  const [opPkgEnd, setOpPkgEnd] = useState<string>('');
  const [opPkgPaid, setOpPkgPaid] = useState<number>(0);
  const [opPkgDue, setOpPkgDue] = useState<number>(0);
  const [opPkgPaymentStatus, setOpPkgPaymentStatus] = useState<PaymentStatus>('Paid');
  const [opPkgPaymentMethod, setOpPkgPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Cash');

  const openOperatorPackageModal = (op: TourOperator) => {
    const today = new Date().toISOString().split('T')[0];
    const plan = getTourPlanByTier(op.subscriptionPlan);
    const start = op.subscriptionStart || op.createdAt || today;
    const end = op.subscriptionEnd || addMonthsToDate(start, plan.durationMonths);
    setPkgEditingOperator(op);
    setOpPkgPlan(plan.name);
    setOpPkgStart(start);
    setOpPkgEnd(end);
    setOpPkgPaid(Number.isFinite(Number(op.paidAmount)) ? Number(op.paidAmount) : plan.price);
    setOpPkgDue(Number.isFinite(Number(op.dueAmount)) ? Number(op.dueAmount) : 0);
    setOpPkgPaymentStatus(op.paymentStatus || ((Number(op.dueAmount) || 0) > 0 ? 'Due' : 'Paid'));
    setOpPkgPaymentMethod(op.paymentMethod || 'Cash');
  };

  const handleSaveOperatorPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgEditingOperator) return;
    updateTourOperator(pkgEditingOperator.id, {
      subscriptionPlan: opPkgPlan,
      subscriptionStart: opPkgStart,
      subscriptionEnd: opPkgEnd,
      paidAmount: Number.isFinite(opPkgPaid) ? opPkgPaid : 0,
      dueAmount: Number.isFinite(opPkgDue) ? opPkgDue : 0,
      paymentStatus: opPkgPaymentStatus,
      paymentMethod: opPkgPaymentMethod,
    });
    setPkgEditingOperator(null);
  };

  // Filter packages visible for the active role
  const scopedPackages = useMemo(() => {
    if (isSuperAdmin) return tourPackages;
    if (!activeTourOperator) return [];
    const opNameLower = activeTourOperator.operatorName.trim().toLowerCase();
    return tourPackages.filter(
      pkg =>
        pkg.operatorId === activeTourOperator.id ||
        (!pkg.operatorId && pkg.operatorName.trim().toLowerCase() === opNameLower)
    );
  }, [isSuperAdmin, tourPackages, activeTourOperator]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedPackages.filter(pkg => {
      const matchesStatus = statusFilter === 'all' || pkg.status === statusFilter;
      const matchesQuery =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.operatorName.toLowerCase().includes(q) ||
        pkg.city.toLowerCase().includes(q) ||
        pkg.duration.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [scopedPackages, searchQuery, statusFilter]);

  const filteredOperators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tourOperators.filter(op => {
      const matchesStatus = operatorFilter === 'all' || op.approvalStatus === operatorFilter;
      const matchesQuery =
        !q ||
        op.operatorName.toLowerCase().includes(q) ||
        op.contactName.toLowerCase().includes(q) ||
        op.email.toLowerCase().includes(q) ||
        (op.city || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [tourOperators, operatorFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = scopedPackages.length;
    const active = scopedPackages.filter(p => p.status === 'active').length;
    const totalSeats = scopedPackages.reduce((sum, p) => sum + (Number(p.seatsTotal) || 0), 0);
    return { total, active, inactive: total - active, totalSeats };
  }, [scopedPackages]);

  const getCurrencySymbol = (code: string) => {
    const found = CURRENCIES.find(c => c.code === code);
    return found?.symbol || code;
  };

  const openAddModal = () => {
    if (!isApprovedOperator) {
      addToast('warning', 'Your Tour Operator account must be approved by Super Admin before listing tour packages.');
      return;
    }
    setEditingPkg(null);
    setFormState({
      operatorId: isSuperAdmin ? '' : activeTourOperator?.id || '',
      operatorName: isSuperAdmin ? '' : activeTourOperator?.operatorName || '',
      title: '',
      city: isSuperAdmin ? '' : activeTourOperator?.city || '',
      duration: '3 Days / 2 Nights',
      image: '',
      pricePerPerson: '',
      currency: settings.currencyCode || 'USD',
      seatsTotal: '20',
      status: 'active',
      itinerary: createEmptyItinerary(),
    });
    setIsFormOpen(true);
  };

  const openEditModal = (pkg: TourPackage) => {
    setEditingPkg(pkg);
    setFormState({
      operatorId: pkg.operatorId || '',
      operatorName: pkg.operatorName || '',
      title: pkg.title || '',
      city: pkg.city || '',
      duration: pkg.duration || '',
      image: pkg.image || '',
      pricePerPerson: String(pkg.pricePerPerson ?? ''),
      currency: pkg.currency || settings.currencyCode || 'USD',
      seatsTotal: String(pkg.seatsTotal ?? ''),
      status: pkg.status || 'active',
      itinerary: pkg.itinerary
        ? {
            tour_title: pkg.itinerary.tour_title || '',
            total_duration: pkg.itinerary.total_duration || '',
            starting_point: pkg.itinerary.starting_point || '',
            itinerary_stops: (pkg.itinerary.itinerary_stops || []).map((s, idx) => ({
              ...s,
              stop_number: idx + 1,
              location_name: s.location_name || '',
              duration: s.duration || '',
              description: s.description || '',
              admission: s.admission || '',
              meal: s.meal || '',
              type: s.type || 'Stop',
            })),
            return_point: pkg.itinerary.return_point || '',
            included: [...(pkg.itinerary.included || [])],
            not_included: [...(pkg.itinerary.not_included || [])],
          }
        : createEmptyItinerary(),
    });
    setIsFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('error', 'Please select a valid image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      addToast('error', 'Image must be smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState(prev => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApprovedOperator) {
      addToast('warning', 'Approval required before saving tour packages.');
      return;
    }
    const operatorName = formState.operatorName.trim();
    const title = formState.title.trim();
    const city = formState.city.trim();
    const duration = formState.duration.trim();
    const price = Number(formState.pricePerPerson);
    const seats = Number(formState.seatsTotal);

    if (!operatorName || !title || !city || !duration) {
      addToast('error', 'Please fill in operator name, title, city, and duration.');
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      addToast('error', 'Please enter a valid price per person.');
      return;
    }
    if (!Number.isInteger(seats) || seats < 1) {
      addToast('error', 'Total seats must be a whole number greater than 0.');
      return;
    }

    const matchedOp =
      isSuperAdmin && formState.operatorId
        ? tourOperators.find(o => o.id === formState.operatorId)
        : undefined;

    const normalizedItinerary = normalizeItineraryForSave(formState.itinerary, title, duration);

    const payload = {
      operatorId: isSuperAdmin
        ? matchedOp?.id || formState.operatorId || undefined
        : activeTourOperator?.id || undefined,
      operatorName,
      title,
      city,
      duration,
      image: formState.image.trim() || DEFAULT_TOUR_IMAGE,
      pricePerPerson: price,
      currency: formState.currency || 'USD',
      seatsTotal: seats,
      status: formState.status,
      itinerary: normalizedItinerary,
    };

    if (editingPkg) {
      updateTourPackage(editingPkg.id, payload);
    } else {
      addTourPackage(payload);
    }
    setIsFormOpen(false);
    setEditingPkg(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingPkg) return;
    deleteTourPackage(deletingPkg.id);
    setDeletingPkg(null);
  };

  const handleToggleStatus = (pkg: TourPackage) => {
    const nextStatus: TourPackage['status'] = pkg.status === 'active' ? 'inactive' : 'active';
    updateTourPackage(pkg.id, { status: nextStatus });
  };

  const handleConfirmRejectOperator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingOperator) return;
    rejectTourOperator(rejectingOperator.id, rejectionReason);
    setRejectingOperator(null);
    setRejectionReason('');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                Tour Packages
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 truncate">
                {isSuperAdmin
                  ? 'Manage all tour packages and approve Tour Operator accounts'
                  : `Manage tour packages for ${activeTourOperator?.operatorName || 'your operator account'}`}
              </p>
            </div>
          </div>
        </div>

        <button
          id="btn-add-tour-package"
          type="button"
          onClick={openAddModal}
          disabled={!isApprovedOperator}
          className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all shrink-0 ${
            isApprovedOperator
              ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer active:scale-[0.98]'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" />
          Add Tour Package
        </button>
      </div>

      {/* Tour Operator Approval Gate Banner */}
      {!isSuperAdmin && activeTourOperator?.approvalStatus === 'pending' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <h3 className="text-sm font-bold text-amber-900">Pending Super Admin Approval</h3>
              <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                Your Tour Operator account (<span className="font-semibold">{activeTourOperator.operatorName}</span>) is currently awaiting review by the Super Admin. Once approved, you will be able to add and publish tour packages.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncOperators}
            disabled={isSyncingOperators}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOperators ? 'animate-spin' : ''}`} />
            Check Status
          </button>
        </div>
      )}

      {!isSuperAdmin && activeTourOperator?.approvalStatus === 'rejected' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-bold text-rose-900">Account Rejected</h3>
            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
              Your Tour Operator application was rejected.
              {activeTourOperator.rejectionReason ? ` Reason: ${activeTourOperator.rejectionReason}` : ''}
            </p>
          </div>
        </div>
      )}

      {/* Tour Operator Active Package Summary (6-Month / 1-Year only) */}
      {!isSuperAdmin && activeTourOperator && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 shrink-0">
              <Crown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-slate-900">
                  {activeTourOperator.subscriptionPlan || '6-Month Package'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                    activeTourOperator.paymentStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-700'
                      : activeTourOperator.paymentStatus === 'Due' || activeTourOperator.paymentStatus === 'Overdue'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {activeTourOperator.paymentStatus || 'Pending'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {activeTourOperator.subscriptionStart || activeTourOperator.createdAt}
                <span>→</span>
                <span className="font-semibold text-slate-700">
                  {activeTourOperator.subscriptionEnd ||
                    addMonthsToDate(
                      activeTourOperator.subscriptionStart || activeTourOperator.createdAt,
                      getTourPlanByTier(activeTourOperator.subscriptionPlan).durationMonths
                    )}
                </span>
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-500 sm:text-right shrink-0">
            Available plans: <span className="font-semibold text-slate-700">6 Months &amp; 1 Year</span>
          </div>
        </div>
      )}

      {/* Super Admin Tabs */}
      {isSuperAdmin && (
        <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center gap-1 border border-slate-200/80 w-full sm:w-auto">
          <button
            id="tab-tour-packages"
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'packages'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            Tour Packages ({tourPackages.length})
          </button>
          <button
            id="tab-tour-operators"
            type="button"
            onClick={() => setActiveTab('operators')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'operators'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Tour Operators
            {pendingOperatorsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                {pendingOperatorsCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Packages Tab */}
      {activeTab === 'packages' && (
        <>
          {isSuperAdmin && pendingOperatorsCount > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-amber-950">
                    {pendingOperatorsCount} Tour Operator{pendingOperatorsCount === 1 ? '' : 's'} Pending Approval
                  </h3>
                  <p className="text-xs text-amber-800 truncate">
                    {tourOperators
                      .filter(op => op.approvalStatus === 'pending')
                      .map(op => op.operatorName)
                      .join(', ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOperatorFilter('pending');
                  setActiveTab('operators');
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
              >
                Review Approvals
              </button>
            </div>
          )}

          {/* Stats Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Total Packages</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Active</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.active}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Inactive</p>
              <p className="text-2xl font-bold text-slate-500 mt-1">{stats.inactive}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Total Seats</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{stats.totalSeats}</p>
            </div>
          </div>

          {/* Search & Status Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-2xs">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="input-search-tour-packages"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by title, operator, city, or duration..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
              {(['all', 'active', 'inactive'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Packages Grid */}
          {filteredPackages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">No tour packages found</h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {isApprovedOperator
                    ? 'Add your first tour package to make it available in the app.'
                    : 'Once Super Admin approves your account, your packages will appear here.'}
                </p>
              </div>
              {isApprovedOperator && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Tour Package
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPackages.map(pkg => (
                <article
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={pkg.image || DEFAULT_TOUR_IMAGE}
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_TOUR_IMAGE;
                      }}
                    />
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide shadow-xs ${
                        pkg.status === 'active'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800/85 text-slate-100'
                      }`}
                    >
                      {pkg.status}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide truncate">
                        {pkg.operatorName}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5 line-clamp-2">
                        {pkg.title}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{pkg.city}</span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{pkg.duration}</span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{pkg.seatsTotal} seats</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 min-w-0">
                        <span className="truncate">
                          {getCurrencySymbol(pkg.currency)} {Number(pkg.pricePerPerson).toLocaleString()}
                          <span className="text-[11px] font-normal text-slate-500"> / person</span>
                        </span>
                      </div>
                    </div>

                    {pkg.itinerary && (pkg.itinerary.itinerary_stops?.length > 0 || pkg.itinerary.starting_point) && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50/80 border border-blue-100 text-[11px] font-medium text-blue-800 min-w-0">
                        <Route className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">
                          {pkg.itinerary.itinerary_stops?.length || 0} stop{(pkg.itinerary.itinerary_stops?.length || 0) === 1 ? '' : 's'}
                          {pkg.itinerary.total_duration ? ` • ${pkg.itinerary.total_duration}` : ''}
                          {pkg.itinerary.starting_point ? ` • ${pkg.itinerary.starting_point}` : ''}
                        </span>
                      </div>
                    )}

                    <div className="pt-3 mt-auto border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(pkg)}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(pkg)}
                        title={pkg.status === 'active' ? 'Deactivate' : 'Activate'}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          pkg.status === 'active'
                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPkg(pkg)}
                        title="Delete tour package"
                        className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Super Admin: Tour Operators Approval Queue */}
      {isSuperAdmin && activeTab === 'operators' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-2xs">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search tour operators by name, contact, email, or city..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto shrink-0">
              {(['all', 'pending', 'approved', 'rejected'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOperatorFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                    operatorFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              id="btn-sync-tour-operators"
              type="button"
              onClick={handleSyncOperators}
              disabled={isSyncingOperators}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOperators ? 'animate-spin' : ''}`} />
              Sync
            </button>
          </div>

          {filteredOperators.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-2">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No tour operators yet</h3>
              <p className="text-xs text-slate-500">
                When users sign up with the Tour Operator account type, they will appear here for approval.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOperators.map(op => {
                const pkgCount = tourPackages.filter(
                  p => p.operatorId === op.id || p.operatorName.trim().toLowerCase() === op.operatorName.trim().toLowerCase()
                ).length;
                return (
                  <div
                    key={op.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                          {op.operatorName}
                        </h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          Contact: {op.contactName} • {pkgCount} package{pkgCount === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase shrink-0 ${
                          op.approvalStatus === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : op.approvalStatus === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {op.approvalStatus}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{op.email}</span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{op.phone}</span>
                      </div>
                      {op.city && (
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{op.city}</span>
                        </div>
                      )}
                    </div>

                    {/* Subscription Package Info (6-Month / 1-Year only) */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <Crown className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate">
                            {op.subscriptionPlan || 'Not Assigned'}
                          </div>
                          {op.subscriptionEnd && (
                            <div className="text-[11px] text-slate-500 truncate">
                              Valid till {op.subscriptionEnd}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                          op.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : op.paymentStatus === 'Due' || op.paymentStatus === 'Overdue'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {op.paymentStatus || 'Pending'}
                      </span>
                    </div>

                    {op.approvalStatus === 'rejected' && op.rejectionReason && (
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-700">
                        Reason: {op.rejectionReason}
                      </div>
                    )}

                    <div className="pt-3 mt-auto border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openOperatorPackageModal(op)}
                        className="py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        Package
                      </button>
                      {op.approvalStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => approveTourOperator(op.id)}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Operator
                        </button>
                      )}
                      {op.approvalStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingOperator(op);
                            setRejectionReason(op.rejectionReason || '');
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Tour Package Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingPkg ? 'Edit Tour Package' : 'Add Tour Package'}
        subtitle="Package details sync to admin_tour_packages and panel state"
        maxWidth="lg"
      >
        <form key={editingPkg?.id || 'new-tour'} onSubmit={handleFormSubmit} className="space-y-4">
          {isSuperAdmin && tourOperators.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assign Tour Operator (Optional)
              </label>
              <select
                value={formState.operatorId}
                onChange={e => {
                  const id = e.target.value;
                  const found = tourOperators.find(op => op.id === id);
                  setFormState(prev => ({
                    ...prev,
                    operatorId: id,
                    operatorName: found ? found.operatorName : prev.operatorName,
                  }));
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              >
                <option value="">Custom / Manual Operator Name</option>
                {tourOperators.map(op => (
                  <option key={op.id} value={op.id}>
                    {op.operatorName} ({op.approvalStatus})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Operator Name *
              </label>
              <input
                id="input-tour-operator-name"
                type="text"
                required
                value={formState.operatorName}
                onChange={e => setFormState(prev => ({ ...prev, operatorName: e.target.value }))}
                placeholder="e.g. Skyline Adventures"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Package Title *
              </label>
              <input
                id="input-tour-title"
                type="text"
                required
                value={formState.title}
                onChange={e => setFormState(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Desert Safari & Dinner"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City *
              </label>
              <input
                id="input-tour-city"
                type="text"
                required
                value={formState.city}
                onChange={e => setFormState(prev => ({ ...prev, city: e.target.value }))}
                placeholder="e.g. Dubai"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration *
              </label>
              <input
                id="input-tour-duration"
                type="text"
                required
                value={formState.duration}
                onChange={e => setFormState(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g. 3 Days / 2 Nights"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price Per Person *
              </label>
              <input
                id="input-tour-price"
                type="number"
                required
                min="0"
                step="0.01"
                value={formState.pricePerPerson}
                onChange={e => setFormState(prev => ({ ...prev, pricePerPerson: e.target.value }))}
                placeholder="e.g. 149"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Currency *
              </label>
              <select
                id="select-tour-currency"
                value={formState.currency}
                onChange={e => setFormState(prev => ({ ...prev, currency: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.flag ? `${c.flag} ` : ''}{c.code} — {c.symbol} ({c.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Seats *
              </label>
              <input
                id="input-tour-seats"
                type="number"
                required
                min="1"
                step="1"
                value={formState.seatsTotal}
                onChange={e => setFormState(prev => ({ ...prev, seatsTotal: e.target.value }))}
                placeholder="e.g. 20"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status *
              </label>
              <select
                id="select-tour-status"
                value={formState.status}
                onChange={e => setFormState(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Image Upload & URL */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Package Image (Upload or URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="input-tour-image-url"
                  type="text"
                  value={formState.image}
                  onChange={e => setFormState(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://... or upload image"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload
              </button>
            </div>
            {formState.image && (
              <div className="relative h-36 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={formState.image}
                  alt="Tour preview"
                  className="w-full h-full object-cover"
                  onError={e => {
                    (e.currentTarget as HTMLImageElement).src = DEFAULT_TOUR_IMAGE;
                  }}
                />
                <button
                  type="button"
                  onClick={() => setFormState(prev => ({ ...prev, image: '' }))}
                  className="absolute top-2 right-2 px-2.5 py-1 bg-slate-900/75 text-white text-[11px] font-semibold rounded-lg cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Tour Itinerary Section */}
          <TourItineraryEditor
            value={formState.itinerary}
            onChange={itinerary => setFormState(prev => ({ ...prev, itinerary }))}
            fallbackTitle={formState.title}
            fallbackDuration={formState.duration}
          />

          <div className="sticky -bottom-4 sm:-bottom-6 z-10 bg-white pt-3 pb-3 sm:pb-2 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-save-tour-package"
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-xs cursor-pointer"
            >
              {editingPkg ? 'Save Changes' : 'Create Tour Package'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Tour Package Confirmation Modal */}
      <Modal
        isOpen={!!deletingPkg}
        onClose={() => setDeletingPkg(null)}
        title="Delete Tour Package"
        subtitle="This will also remove the package from admin_tour_packages"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <span className="font-bold text-slate-900">{deletingPkg?.title}</span>? This action cannot be undone.
          </p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDeletingPkg(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-delete-tour"
              type="button"
              onClick={handleConfirmDelete}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Delete Package
            </button>
          </div>
        </div>
      </Modal>

      {/* Reject Tour Operator Modal */}
      <Modal
        isOpen={!!rejectingOperator}
        onClose={() => setRejectingOperator(null)}
        title="Reject Tour Operator"
        subtitle={rejectingOperator?.operatorName || ''}
        maxWidth="sm"
      >
        <form onSubmit={handleConfirmRejectOperator} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rejection Reason (Optional)
            </label>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="Explain why the operator application was rejected..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-rose-500/25 focus:border-rose-500"
            />
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setRejectingOperator(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Tour Operator Package Modal (Only 6-Month & 1-Year) */}
      <Modal
        isOpen={!!pkgEditingOperator}
        onClose={() => setPkgEditingOperator(null)}
        title="Tour Operator Package"
        subtitle={pkgEditingOperator?.operatorName || ''}
        maxWidth="md"
      >
        <form key={pkgEditingOperator?.id || 'op-pkg'} onSubmit={handleSaveOperatorPackage} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TOUR_OPERATOR_PLANS.map(plan => {
              const selected = opPkgPlan === plan.name;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => {
                    setOpPkgPlan(plan.name);
                    setOpPkgPaid(plan.price);
                    setOpPkgDue(0);
                    setOpPkgPaymentStatus('Paid');
                    if (opPkgStart) {
                      setOpPkgEnd(addMonthsToDate(opPkgStart, plan.durationMonths));
                    }
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#2563EB] bg-blue-50/70 ring-2 ring-[#2563EB]/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{plan.name}</span>
                    {selected && <Check className="w-4 h-4 text-[#2563EB] shrink-0" />}
                  </div>
                  <div className="text-lg font-black text-slate-950 mt-1">
                    {getCurrencySymbol(pkgEditingOperator?.currency || settings.currencyCode || 'USD')}{plan.price}
                    <span className="text-[11px] font-medium text-slate-500"> / {plan.durationLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={opPkgStart}
                onChange={e => {
                  const next = e.target.value;
                  setOpPkgStart(next);
                  if (next) {
                    setOpPkgEnd(addMonthsToDate(next, getTourPlanByTier(opPkgPlan).durationMonths));
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date</label>
              <input
                type="date"
                value={opPkgEnd}
                onChange={e => setOpPkgEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Paid Amount</label>
              <input
                type="number"
                min="0"
                value={Number.isFinite(opPkgPaid) ? opPkgPaid : 0}
                onChange={e => setOpPkgPaid(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Amount</label>
              <input
                type="number"
                min="0"
                value={Number.isFinite(opPkgDue) ? opPkgDue : 0}
                onChange={e => setOpPkgDue(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Status</label>
              <select
                value={opPkgPaymentStatus}
                onChange={e => setOpPkgPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Due">Due</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
              <select
                value={opPkgPaymentMethod}
                onChange={e => setOpPkgPaymentMethod(e.target.value as PaymentRecord['paymentMethod'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Stripe">Stripe</option>
                <option value="PayPal">PayPal</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setPkgEditingOperator(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-operator-package"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              Save Package
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

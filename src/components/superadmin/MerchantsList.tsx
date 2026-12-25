import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Merchant, Branch } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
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
  X
} from 'lucide-react';

export const MerchantsList: React.FC = () => {
  const {
    merchants,
    stores,
    branches,
    flyers,
    toggleMerchantStatus,
    setActiveNav,
    setActiveMerchantId,
    setRole,
    approveBranch,
    rejectBranch
  } = useApp();

  const [viewTab, setViewTab] = useState<'merchants' | 'branches' | 'pending'>('merchants');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);

  // Rejection modal state
  const [rejectModalBranch, setRejectModalBranch] = useState<Branch | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Pending branch requests
  const pendingBranches = branches.filter(b => b.status === 'pending_approval' || b.approvalStatus === 'pending');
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
      <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit border border-slate-200">
        <button
          onClick={() => setViewTab('merchants')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            viewTab === 'merchants'
              ? 'bg-white text-[#4285F4] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Supermarkets ({merchants.length})
        </button>

        <button
          onClick={() => setViewTab('branches')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            viewTab === 'branches'
              ? 'bg-white text-[#4285F4] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          Active Branches Directory ({activeBranches.length})
        </button>

        <button
          onClick={() => setViewTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            viewTab === 'pending'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Branch Approvals
          {pendingBranches.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              viewTab === 'pending' ? 'bg-white text-amber-600' : 'bg-amber-500 text-white'
            }`}>
              {pendingBranches.length}
            </span>
          )}
        </button>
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
                        <td className="p-3.5 text-right space-x-1">
                          <button
                            id={`btn-view-merchant-${m.id}`}
                            onClick={() => setSelectedMerchant(m)}
                            className="p-1.5 text-slate-500 hover:text-[#4285F4] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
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
                            className="px-2.5 py-1 bg-[#4285F4] text-white rounded-lg text-xs font-semibold hover:bg-[#3367D6] transition-colors shadow-xs cursor-pointer"
                          >
                            Login as Store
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

      {/* VIEW TAB 3: PENDING BRANCH APPROVAL REQUESTS */}
      {viewTab === 'pending' && (
        <div className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-amber-50/60 border-b border-amber-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
                <Clock className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-black text-amber-950">Pending Branch Review Queue</h3>
                <p className="text-xs text-amber-800 font-medium">Review and take action on new branch requests submitted by merchant accounts.</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-amber-500 text-white text-xs font-extrabold rounded-full shadow-xs">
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
      )}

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

            <div className="grid grid-cols-3 gap-3 text-center">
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
                <span className="font-bold text-emerald-600">${selectedMerchant.paidAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Outstanding Due:</span>
                <span className="font-bold text-amber-600">${selectedMerchant.dueAmount}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                id="btn-close-merchant-modal"
                onClick={() => setSelectedMerchant(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

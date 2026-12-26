import React, { useState, useRef } from 'react';
import { formatMoney } from '../../utils/geoCurrency';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { 
  CreditCard, 
  CheckCircle2, 
  Send,
  Shield,
  Sparkles,
  GitBranch,
  FileText,
  Activity,
  Store,
  HardDrive,
  CheckSquare,
  X
} from 'lucide-react';

export const MerchantSubscriptionView: React.FC = () => {
  const { activeMerchant, stores, plans, flyers, branches, settings, addToast } = useApp();
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const branchesSectionRef = useRef<HTMLDivElement>(null);

  if (!activeMerchant) return null;

  const currentPlan = plans.find(p => p.name === activeMerchant.subscriptionPlan);
  const myStores = stores.filter(s => s.merchantId === activeMerchant.id);
  const myBranches = branches.filter(b => b.merchantId === activeMerchant.id);
  const selectedStore = selectedStoreId ? myStores.find(s => s.id === selectedStoreId) || null : null;
  const displayedBranches = selectedStore
    ? myBranches.filter(b => b.storeId === selectedStore.id)
    : myBranches;
  const myFlyersCount = flyers.filter(f => f.merchantId === activeMerchant.id).length;
  const myBranchesCount = myBranches.length;

  const handleSelectStore = (storeId: string) => {
    setSelectedStoreId(prev => {
      const next = prev === storeId ? null : storeId;
      if (next) {
        setTimeout(() => {
          branchesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 50);
      }
      return next;
    });
  };

  const today = new Date();
  const endDate = new Date(activeMerchant.subscriptionEnd);
  const isPlanActive = activeMerchant.status === 'active' && endDate >= today && activeMerchant.paymentStatus !== 'Overdue';

  const handleRequestUpgrade = () => {
    addToast('success', 'Upgrade request submitted to Super Admin! We will review your account quota extension and email you shortly.');
  };

  // Select beautiful background gradient based on plan tier
  const getCardThemeClasses = () => {
    switch (activeMerchant.subscriptionPlan) {
      case 'Enterprise':
        return 'from-indigo-600 via-purple-600 to-pink-600 text-white';
      case 'Professional':
        return 'from-blue-600 via-blue-500 to-indigo-600 text-white';
      default:
        return 'from-slate-800 via-slate-700 to-slate-900 text-white';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      
      {/* Title & Description Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#1E62EC]" />
            Store Subscription Hub
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Review active stores, storage allocations, feature quotations, and digital subscription passes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400">Payment Status:</span>
          <StatusBadge status={activeMerchant.paymentStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Main Content Area: Tables for Main Stores and Branches */}
        <div className="lg:col-span-7 space-y-6">

          {/* TABLE 1: Main Stores Overview */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-0">
            <div className="p-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-blue-100 text-[#1E62EC] rounded-lg shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900">Main Stores Overview</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Tap a main store to view its branches below</p>
                </div>
              </div>
              <span className="text-xs font-black text-[#1E62EC] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 whitespace-nowrap shrink-0">
                {myStores.length} {myStores.length === 1 ? 'Store' : 'Stores'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-300 text-[10px] font-black uppercase tracking-wider border-b border-slate-800">
                    <th className="p-3 pl-4">Main Store Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3 text-center">Flyers Count</th>
                    <th className="p-3 text-center">Branches Count</th>
                    <th className="p-3 pr-4 text-right">Position Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium">
                  {myStores.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 font-medium">No main stores linked to this account.</td>
                    </tr>
                  ) : (
                    myStores.map(s => {
                      const stBranches = branches.filter(b => b.storeId === s.id).length;
                      const stFlyers = flyers.filter(f => f.storeId === s.id).length;
                      const isSelected = selectedStore?.id === s.id;
                      return (
                        <tr
                          key={s.id}
                          id={`store-row-${s.id}`}
                          onClick={() => handleSelectStore(s.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectStore(s.id);
                            }
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-blue-50/90 hover:bg-blue-50'
                              : 'hover:bg-blue-50/30'
                          }`}
                        >
                          <td className={`p-3 pl-4 font-black text-slate-900 flex items-center gap-2 border-l-4 ${
                            isSelected ? 'border-[#1E62EC]' : 'border-transparent'
                          }`}>
                            <img src={s.logo} alt="" className={`w-7 h-7 rounded-lg object-cover border shrink-0 bg-slate-50 ${
                              isSelected ? 'border-[#1E62EC]' : 'border-slate-200'
                            }`} />
                            <div className="min-w-0">
                              <span className="truncate max-w-[140px] block">{s.name}</span>
                              {isSelected && (
                                <span className="text-[9px] font-bold text-[#1E62EC] uppercase tracking-wider block">
                                  Showing branches
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-extrabold rounded-md text-[10px]">
                              {s.category}
                            </span>
                          </td>
                          <td className="p-3 text-center font-bold text-emerald-600">{stFlyers}</td>
                          <td className="p-3 text-center font-bold text-indigo-600">{stBranches}</td>
                          <td className="p-3 pr-4 text-right">
                            <StatusBadge status={s.status} size="sm" />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* TABLE 2: Branches Table */}
          <div ref={branchesSectionRef} className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-0">
            <div className="p-4 border-b border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-cyan-100 text-cyan-600 rounded-lg shrink-0">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900">Branch Outlets Table</h3>
                  <p className="text-[10px] text-slate-400 font-medium truncate">
                    {selectedStore
                      ? `Branches under ${selectedStore.name}`
                      : 'Branch name, category, location, flyer metrics, and plan status'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {selectedStore && (
                  <button
                    type="button"
                    id="btn-clear-store-filter"
                    onClick={() => setSelectedStoreId(null)}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-3 h-3" />
                    Show All
                  </button>
                )}
                <span className="text-xs font-black text-cyan-800 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-100 whitespace-nowrap">
                  {displayedBranches.length} {displayedBranches.length === 1 ? 'Branch' : 'Branches'}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-300 text-[10px] font-black uppercase tracking-wider border-b border-slate-800">
                    <th className="p-3 pl-4">Branch Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Location Name</th>
                    <th className="p-3 text-center">Flyers Uploaded</th>
                    <th className="p-3 text-center">Active Flyers</th>
                    <th className="p-3 pr-4 text-right">Store Plan Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium">
                  {displayedBranches.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400 font-medium">
                        {selectedStore
                          ? `No branches found for "${selectedStore.name}".`
                          : 'No branch outlets registered yet.'}
                      </td>
                    </tr>
                  ) : (
                    displayedBranches.map(b => {
                      const parentStore = stores.find(s => s.id === b.storeId);
                      const totalBranchFlyers = flyers.filter(f => f.storeId === b.storeId && (f.branchIds?.includes(b.id) || f.branchIds?.includes('all') || !f.branchIds || f.branchIds.length === 0)).length;
                      const activeBranchFlyers = flyers.filter(f => f.storeId === b.storeId && (f.branchIds?.includes(b.id) || f.branchIds?.includes('all') || !f.branchIds || f.branchIds.length === 0) && f.status === 'published').length;

                      return (
                        <tr key={b.id} className="hover:bg-cyan-50/20 transition-colors">
                          <td className="p-3 pl-4 font-black text-slate-900">
                            <div className="flex flex-col">
                              <span>{b.name}</span>
                              <span className="text-[10px] font-medium text-slate-400">Store: {parentStore?.name || 'Main Store'}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-extrabold rounded-md text-[10px]">
                              {b.category || parentStore?.category || 'General'}
                            </span>
                          </td>
                          <td className="p-3 text-slate-700 font-medium max-w-[130px] truncate">
                            {b.city ? `${b.city} (${b.address})` : b.address}
                          </td>
                          <td className="p-3 text-center font-bold text-slate-900">{totalBranchFlyers}</td>
                          <td className="p-3 text-center font-bold text-emerald-600">{activeBranchFlyers}</td>
                          <td className="p-3 pr-4 text-right">
                            {isPlanActive ? (
                              <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-black text-[10px] inline-flex items-center gap-1">
                                ● Active
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-black text-[10px] inline-flex items-center gap-1">
                                ● Expired
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick security trust stamp footer */}
          <div className="p-4 bg-blue-50/40 border border-blue-100/50 rounded-2xl flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#1E62EC] shrink-0" />
            <p className="text-[11px] text-slate-600 font-medium leading-tight">
              Your subscription and payments are secured via modern AES encryption standards. If you have inquiries regarding outstanding payments, contact the super admin at support@xamate.com.
            </p>
          </div>

        </div>

        {/* Right Column: Digital Plan Pass Card and Billing Status (Preserved as requested) */}
        <div className="lg:col-span-5 space-y-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Digital Plan Pass Card
          </span>

          {/* Standalone Physical Card Visualizer */}
          <div className={`w-full aspect-[1.586/1] rounded-3xl bg-gradient-to-tr ${getCardThemeClasses()} p-6 shadow-md relative overflow-hidden flex flex-col justify-between transition-transform hover:scale-[1.01]`}>
            {/* Glossy decorative overlays */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
            
            {/* Card Header */}
            <div className="flex items-start justify-between relative z-10">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black tracking-widest opacity-75">Xamate Store Pass</span>
                <h3 className="text-lg font-black tracking-tight">{activeMerchant.subscriptionPlan} Tier</h3>
              </div>
              <div className="p-2 bg-white/15 backdrop-blur-md rounded-xl border border-white/20">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Smart EMV Chip Vector Graphic */}
            <div className="w-10 h-7 rounded-md bg-gradient-to-r from-amber-200 to-amber-300 relative overflow-hidden flex flex-col justify-between p-1 border border-amber-400/30 shadow-inner my-2">
              <div className="flex justify-between h-full">
                <div className="w-0.5 bg-black/20 h-full"></div>
                <div className="w-0.5 bg-black/20 h-full"></div>
                <div className="w-0.5 bg-black/20 h-full"></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4 h-4 rounded-full border border-black/10"></div>
              </div>
            </div>

            {/* Expiry and Card Holder Name Footer */}
            <div className="flex items-end justify-between relative z-10 pt-2">
              <div className="space-y-0.5">
                <span className="text-[9px] uppercase font-bold tracking-wider opacity-60 block">Authorized Store Operator</span>
                <span className="text-xs font-black truncate max-w-[150px] block">{activeMerchant.ownerName}</span>
              </div>

              <div className="text-right space-y-0.5">
                <span className="text-[9px] uppercase font-bold tracking-wider opacity-60 block">Valid Thru</span>
                <span className="text-xs font-mono font-black">{activeMerchant.subscriptionEnd}</span>
              </div>
            </div>
          </div>

          {/* Quick Payment and settlement details widget */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#1E62EC]" /> Billing Financial Status
            </h4>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Paid Amount</span>
                <span className="text-sm font-black text-emerald-600 mt-1 block">{formatMoney(activeMerchant.paidAmount, settings.currencySymbol)}</span>
              </div>
              <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-2xl">
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Outstanding Due</span>
                <span className="text-sm font-black text-amber-600 mt-1 block">{formatMoney(activeMerchant.dueAmount, settings.currencySymbol)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


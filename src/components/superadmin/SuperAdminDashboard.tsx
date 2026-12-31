import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  Users,
  Store,
  GitBranch,
  FileText,
  AlertCircle,
  CreditCard,
  Clock,
  TrendingUp,
  Search,
  Eye,
  Calendar,
  Database,
  User,
  ChevronRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const SuperAdminDashboard: React.FC = () => {
  const {
    merchants,
    stores,
    branches,
    flyers,
    payments,
    tourOperators,
    setActiveNav,
    setActiveMerchantId,
    setRole,
    addToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Live clock for screenshot fidelity
  const [currentTime, setCurrentTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Metrics Calculations
  const totalMerchants = merchants.length;
  const totalStores = stores.length;
  const totalBranches = branches.length;
  const totalFlyers = flyers.length;

  const activeSubs = merchants.filter(m => m.status === 'active' && m.paymentStatus !== 'Overdue').length;
  const expiredSubs = merchants.filter(m => m.paymentStatus === 'Overdue' || m.status === 'inactive').length;

  const totalPaymentsCollected = payments.reduce((acc, curr) => acc + curr.amount, 0);
  const totalOutstandingDues = merchants.reduce((acc, curr) => acc + curr.dueAmount, 0);

  // Chart Data mapping
  const chartPaymentData = merchants.map(m => ({
    name: m.businessName.split(' ')[0],
    Paid: m.paidAmount,
    Due: m.dueAmount
  }));

  // Match colors perfectly from screenshot: Blue, Green, Orange, Red
  const PIE_COLORS = ['#1E62EC', '#10B981', '#F59E0B', '#EF4444'];
  const flyersByCategoryData = [
    { name: 'Hypermarket & Grocery', value: flyers.filter(f => f.categoryId === 'cat_1').length || 1, percentage: '25%' },
    { name: 'Fashion & Apparel', value: flyers.filter(f => f.categoryId === 'cat_4').length || 1, percentage: '25%' },
    { name: 'Electronics & Gadgets', value: flyers.filter(f => f.categoryId === 'cat_3').length || 1, percentage: '25%' },
    { name: 'Organic Foods', value: flyers.filter(f => f.categoryId === 'cat_5').length || 1, percentage: '25%' }
  ];

  // Filtered Merchants
  const filteredMerchants = merchants.filter(m => {
    const matchesSearch =
      m.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'all') return matchesSearch;
    if (statusFilter === 'active') return matchesSearch && m.paymentStatus === 'Paid';
    if (statusFilter === 'due') return matchesSearch && (m.paymentStatus === 'Overdue' || m.paymentStatus === 'Pending');
    return matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Pending Store, Branch & Tour Operator Approval Alert Banner */}
      {(() => {
        const pendingStoreCount = stores.filter(s => s.status === 'pending_approval' || s.approvalStatus === 'pending').length;
        const pendingBranchCount = branches.filter(b => b.status === 'pending_approval' || b.approvalStatus === 'pending').length;
        const pendingOperators = (tourOperators || []).filter(op => op.approvalStatus === 'pending');
        const pendingOperatorCount = pendingOperators.length;
        if (pendingStoreCount === 0 && pendingBranchCount === 0 && pendingOperatorCount === 0) return null;
        return (
          <div className="bg-amber-500 text-white p-3.5 sm:p-4 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="p-2 bg-amber-600 rounded-xl shrink-0">
                <Clock className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div className="min-w-0">
                <h4 className="font-extrabold text-sm leading-snug">New Approval Requests Pending Review</h4>
                <p className="text-xs text-amber-100 leading-relaxed mt-0.5">
                  {[
                    pendingStoreCount > 0 ? `${pendingStoreCount} new store request(s)` : '',
                    pendingBranchCount > 0 ? `${pendingBranchCount} new branch request(s)` : '',
                    pendingOperatorCount > 0
                      ? `${pendingOperatorCount} Tour Operator request(s) (${pendingOperators.map(o => o.operatorName).join(', ')})`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(', ')}{' '}
                  awaiting Super Admin approval.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {pendingOperatorCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveNav('tour-packages')}
                  className="w-full sm:w-auto justify-center px-4 py-2 bg-white text-amber-950 hover:bg-amber-50 font-black text-xs rounded-xl transition-colors shrink-0 shadow-xs cursor-pointer flex items-center gap-1"
                >
                  Review Tour Operators <ChevronRight className="w-4 h-4" />
                </button>
              )}
              {(pendingStoreCount > 0 || pendingBranchCount > 0) && (
                <button
                  type="button"
                  onClick={() => setActiveNav('merchants')}
                  className="w-full sm:w-auto justify-center px-4 py-2 bg-white text-amber-950 hover:bg-amber-50 font-black text-xs rounded-xl transition-colors shrink-0 shadow-xs cursor-pointer flex items-center gap-1"
                >
                  Review Store Requests <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Row 1 & 2: High Density Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* TOTAL MERCHANTS */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between gap-3 group">
          <div className="w-1.5 h-full bg-blue-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-md shadow-blue-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-slate-400 text-[10px] sm:text-[11px] font-black uppercase tracking-wider block truncate">Total Merchants</span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-none tracking-tight">{totalMerchants}</span>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-emerald-800 text-[10px] font-extrabold bg-emerald-50 border border-emerald-200 px-2 sm:px-2.5 py-1 rounded-full flex items-center gap-1 shadow-2xs whitespace-nowrap">
              ↗ 12% MoM
            </span>
          </div>
        </div>

        {/* TOTAL STORES */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between gap-3 group">
          <div className="w-1.5 h-full bg-purple-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-2xl shadow-md shadow-purple-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-slate-400 text-[10px] sm:text-[11px] font-black uppercase tracking-wider block truncate">Total Stores</span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-none tracking-tight">{totalStores}</span>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-purple-800 text-[10px] font-extrabold bg-purple-50 border border-purple-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs whitespace-nowrap">
              2.6 / Merchant
            </span>
          </div>
        </div>

        {/* TOTAL FLYERS */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between gap-3 group">
          <div className="w-1.5 h-full bg-emerald-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md shadow-emerald-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-slate-400 text-[10px] sm:text-[11px] font-black uppercase tracking-wider block truncate">Total Flyers</span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-none tracking-tight">{totalFlyers}</span>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-emerald-800 text-[10px] font-extrabold bg-emerald-50 border border-emerald-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs whitespace-nowrap">
              Active Catalogs
            </span>
          </div>
        </div>

        {/* OUTSTANDING DUES */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between gap-3 group">
          <div className="w-1.5 h-full bg-rose-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-rose-500 to-red-600 text-white rounded-2xl shadow-md shadow-rose-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-slate-400 text-[10px] sm:text-[11px] font-black uppercase tracking-wider block truncate">Outstanding Dues</span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-black text-rose-600 leading-none tracking-tight">${totalOutstandingDues.toLocaleString()}</span>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-rose-800 text-[10px] font-extrabold bg-rose-50 border border-rose-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs whitespace-nowrap">
              {expiredSubs} Overdue
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* TOTAL BRANCHES */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3 group relative overflow-hidden">
          <div className="w-1.5 h-full bg-cyan-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-2xl shadow-md shadow-cyan-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <GitBranch className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Total Branches</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 leading-none tracking-tight">{totalBranches}</span>
            </div>
          </div>
          <span className="text-cyan-800 text-[10px] font-extrabold bg-cyan-50 border border-cyan-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs shrink-0 whitespace-nowrap">
            Locations
          </span>
        </div>

        {/* ACTIVE SUBSCRIPTIONS */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3 group relative overflow-hidden">
          <div className="w-1.5 h-full bg-violet-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-2xl shadow-md shadow-violet-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Active Subscriptions</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 leading-none tracking-tight">{activeSubs}</span>
            </div>
          </div>
          <span className="text-violet-800 text-[10px] font-extrabold bg-violet-50 border border-violet-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs shrink-0 whitespace-nowrap">
            Compliant
          </span>
        </div>

        {/* OVERDUE / SUSPENDED */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3 group relative overflow-hidden">
          <div className="w-1.5 h-full bg-amber-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl shadow-md shadow-amber-500/20 shrink-0 group-hover:scale-105 transition-transform">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Overdue / Suspended</span>
              <span className="text-xl sm:text-2xl font-black text-amber-600 leading-none tracking-tight">{expiredSubs}</span>
            </div>
          </div>
          <span className="text-amber-800 text-[10px] font-extrabold bg-amber-50 border border-amber-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs shrink-0 whitespace-nowrap">
            Review
          </span>
        </div>

        {/* TOTAL REVENUE SETTLED */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3 group relative overflow-hidden">
          <div className="w-1.5 h-full bg-emerald-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center gap-3 sm:gap-4 pl-1 min-w-0 flex-1">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl shadow-md shadow-emerald-600/20 shrink-0 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Total Revenue Settled</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-600 leading-none tracking-tight">${totalPaymentsCollected.toLocaleString()}</span>
            </div>
          </div>
          <span className="text-emerald-800 text-[10px] font-extrabold bg-emerald-50 border border-emerald-200 px-2 sm:px-2.5 py-1 rounded-full shadow-2xs shrink-0 whitespace-nowrap">
            Settled
          </span>
        </div>
      </div>

      {/* Row 3: Financial Chart & Category Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Merchant Financial Breakdown Chart */}
        <div className="lg:col-span-2 p-4 sm:p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-base font-black text-slate-900">Merchant Financial Ledger</h3>
              <p className="text-xs text-slate-400 font-medium">Paid amount vs outstanding dues per merchant account</p>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-500 tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1E62EC] inline-block"></span> Paid
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-500 tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block"></span> Due
                </span>
              </div>
              <div className="relative">
                <select className="bg-slate-50 text-slate-700 py-1 px-2.5 rounded-lg text-[10px] font-bold border border-slate-200 focus:outline-none cursor-pointer">
                  <option>This Month</option>
                  <option>Last Month</option>
                </select>
              </div>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartPaymentData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} fontWeight="bold" tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                />
                <Bar dataKey="Paid" fill="#1E62EC" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="Due" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Pie Chart with centered total label */}
        <div className="p-4 sm:p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-base font-black text-slate-900">Flyers Category Spread</h3>
              <p className="text-xs text-slate-400 font-medium">Distribution of promotional catalogs across industries</p>
            </div>
            <select className="self-start sm:self-auto bg-slate-50 text-slate-700 py-1 px-2.5 rounded-lg text-[10px] font-bold border border-slate-200 focus:outline-none cursor-pointer shrink-0">
              <option>This Month</option>
              <option>Last Month</option>
            </select>
          </div>

          <div className="h-44 relative flex items-center justify-center">
            {/* Absolute Centered Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-4xl font-black text-slate-900 leading-none">4</span>
              <span className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-widest text-center">Total<br />Categories</span>
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={flyersByCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {flyersByCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '10px', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* 2x2 Grid Legend */}
          <div className="grid grid-cols-2 gap-3 text-[11px] pt-3 border-t border-slate-100 font-bold">
            {flyersByCategoryData.map((cat, i) => (
              <div key={i} className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}></span>
                  <span className="text-slate-600 truncate">{cat.name}</span>
                </div>
                <span className="text-slate-400 text-[10px]">{cat.percentage} ({cat.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Merchant Registry Table Section */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md flex flex-col overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                <Store className="w-5 h-5" />
              </div>
              <h2 className="font-black text-slate-900 text-base">Merchant Activity Registry</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">Real-time overview of merchant accounts, active stores, branches, flyers, and compliance status</p>
          </div>

          {/* Table Search & Status Filter */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="input-registry-search"
                type="text"
                placeholder="Search merchant, owner or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full md:w-56 font-bold shadow-2xs"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-2xs">
              <button
                id="tab-reg-all"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-wider cursor-pointer ${
                  statusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                id="tab-reg-active"
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-wider cursor-pointer ${
                  statusFilter === 'active' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Paid
              </button>
              <button
                id="tab-reg-due"
                onClick={() => setStatusFilter('due')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-wider cursor-pointer ${
                  statusFilter === 'due' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Overdue
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="p-4 pl-6 text-[10px] font-black uppercase tracking-wider">Merchant Account</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-wider">Stores & Branches</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-wider">Flyers Published</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-wider">Subscription Tier</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-wider text-right">Payment Status</th>
                <th className="p-4 pr-6 text-[10px] font-black uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMerchants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400 font-extrabold text-xs">
                    No merchants found matching the search filter.
                  </td>
                </tr>
              ) : (
                filteredMerchants.map(m => {
                  const merchantStores = stores.filter(s => s.merchantId === m.id);
                  const merchantBranches = branches.filter(b => b.merchantId === m.id);
                  const merchantFlyers = flyers.filter(f => f.merchantId === m.id);

                  return (
                    <tr key={m.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <img src={m.logo} alt={m.businessName} className="w-10 h-10 rounded-2xl object-cover border border-slate-200/90 shadow-2xs shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900">{m.businessName}</div>
                            <div className="text-[10px] text-slate-400 font-bold truncate">{m.ownerName} • <span className="font-mono text-slate-500">{m.email}</span></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-[11px] font-black flex items-center gap-1 shadow-2xs">
                            <Store className="w-3 h-3 text-blue-600" /> {merchantStores.length} Stores
                          </span>
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold flex items-center gap-1">
                            <GitBranch className="w-3 h-3 text-slate-500" /> {merchantBranches.length} Branches
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-black inline-flex items-center gap-1.5 shadow-2xs">
                          <FileText className="w-3 h-3 text-emerald-600" /> {merchantFlyers.length} Active Catalogs
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-900 border border-indigo-200/80 rounded-xl text-[11px] font-black uppercase shadow-2xs">
                          {m.subscriptionPlan}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <StatusBadge status={m.paymentStatus} size="sm" />
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <button
                          id={`btn-inspect-merchant-${m.id}`}
                          onClick={() => {
                            setActiveMerchantId(m.id);
                            setRole('merchant');
                            setActiveNav('dashboard');
                          }}
                          className="px-3.5 py-1.5 bg-[#1E62EC] hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-2xs hover:shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect Store
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 text-xs text-slate-500 font-bold">
          <span>Showing <strong className="text-slate-900 font-black">{filteredMerchants.length}</strong> of <strong className="text-slate-900 font-black">{merchants.length}</strong> registered merchants</span>
          <button
            onClick={() => setActiveNav('merchants')}
            className="text-[#1E62EC] hover:text-blue-800 font-black hover:underline transition-all flex items-center gap-1 cursor-pointer"
          >
            Manage All Merchants →
          </button>
        </div>
      </div>

      {/* Row 5: Screenshot Layout Footer Status Bar (Fully implemented & live!) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-2">
        {/* Calendar Card */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-blue-50 text-blue-600 rounded-2xl flex-shrink-0">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Today</div>
            <div className="text-xs font-black text-slate-900 truncate">{currentDate}</div>
          </div>
        </div>

        {/* Current Time Card */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-blue-50 text-blue-600 rounded-2xl flex-shrink-0">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Current Time</div>
            <div className="text-xs font-black text-slate-900 truncate">{currentTime}</div>
          </div>
        </div>

        {/* System Status Card */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-blue-50 text-blue-600 rounded-2xl flex-shrink-0">
            <Database className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">System Status</div>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase rounded-md tracking-wider max-w-full truncate">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0"></span>
              <span className="truncate">Operational</span>
            </span>
          </div>
        </div>

        {/* Logged in as Card */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-blue-50 text-blue-600 rounded-2xl flex-shrink-0">
            <User className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Logged In As</div>
            <div className="text-xs font-black text-slate-900 truncate">Super Administrator</div>
          </div>
        </div>
      </div>

    </div>
  );
};

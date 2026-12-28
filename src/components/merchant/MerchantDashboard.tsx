import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { FlyerPreviewModal } from '../common/FlyerPreviewModal';
import { Flyer } from '../../types';
import { downloadEngagementPdfReport, EngagementReportRow } from '../../utils/pdfReport';
import { isPdfFlyerAsset } from '../../utils/flyerUtils';
import { formatMoney } from '../../utils/geoCurrency';
import {
  Store,
  GitBranch,
  FileText,
  ImageIcon,
  Ticket,
  Plus,
  AlertTriangle,
  Eye,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  Search,
  Sparkles,
  Zap,
  BarChart2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Users,
  MousePointerClick,
  Download
} from 'lucide-react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const MerchantDashboard: React.FC = () => {
  const {
    activeMerchant,
    stores,
    branches,
    flyers,
    offerBanners,
    coupons,
    settings,
    setActiveNav,
    addToast
  } = useApp();

  const formatDateInput = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getOffsetDate = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return formatDateInput(d);
  };

  const [previewFlyer, setPreviewFlyer] = useState<Flyer | null>(null);
  const [flyerSearch, setFlyerSearch] = useState('');
  const [flyerStatusTab, setFlyerStatusTab] = useState<'all' | 'published' | 'draft'>('all');
  const [dateFrom, setDateFrom] = useState<string>(() => getOffsetDate(6));
  const [dateTo, setDateTo] = useState<string>(() => getOffsetDate(0));
  const [activeRangePreset, setActiveRangePreset] = useState<number | null>(7);

  // Filter merchant-specific data
  const myStores = activeMerchant ? stores.filter(s => s.merchantId === activeMerchant.id) : [];
  const myBranches = activeMerchant ? branches.filter(b => b.merchantId === activeMerchant.id) : [];
  const myFlyers = activeMerchant ? flyers.filter(f => f.merchantId === activeMerchant.id) : [];
  const myOffers = activeMerchant ? offerBanners.filter(o => o.merchantId === activeMerchant.id) : [];
  const myCoupons = activeMerchant ? coupons.filter(c => c.merchantId === activeMerchant.id) : [];

  const activeFlyers = myFlyers.filter(f => f.status === 'published');
  const totalViews = myFlyers.reduce((acc, curr) => acc + (curr.viewsCount || 0), 0);

  // Deterministic engagement dataset scoped by From / To dates
  const engagementRows: EngagementReportRow[] = useMemo(() => {
    const merchantId = activeMerchant?.id || 'default';
    const merchantSeed = merchantId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const baseDailyViews = Math.max(160, Math.round((totalViews || 1400) / 7));

    const start = new Date(`${dateFrom}T00:00:00`);
    const end = new Date(`${dateTo}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
      return [];
    }

    const rows: EngagementReportRow[] = [];
    const cursor = new Date(start);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let safetyCounter = 0;

    while (cursor <= end && safetyCounter < 62) {
      const iso = formatDateInput(cursor);
      const dayIdx = cursor.getDay();
      const daySeed = (cursor.getFullYear() * 372 + cursor.getMonth() * 31 + cursor.getDate() + merchantSeed);
      const weekendBoost = dayIdx === 6 ? 1.48 : dayIdx === 5 ? 1.28 : dayIdx === 0 ? 1.18 : 1.0;
      const variance = 0.72 + ((daySeed * 29) % 52) / 100;
      const views = Math.max(45, Math.round(baseDailyViews * weekendBoost * variance));

      rows.push({
        date: iso,
        label: `${monthNames[cursor.getMonth()]} ${cursor.getDate()}`,
        dayName: dayNames[dayIdx],
        Views: views
      });

      cursor.setDate(cursor.getDate() + 1);
      safetyCounter += 1;
    }

    return rows;
  }, [activeMerchant?.id, totalViews, dateFrom, dateTo]);

  const engagementTotals = useMemo(() => {
    const sumViews = engagementRows.reduce((acc, r) => acc + r.Views, 0);
    const avgViews = engagementRows.length > 0 ? Math.round(sumViews / engagementRows.length) : 0;
    const peakViews =
      engagementRows.length > 0
        ? Math.max(...engagementRows.map(r => r.Views))
        : 0;
    const peakRows =
      peakViews > 0
        ? engagementRows.filter(r => r.Views === peakViews)
        : [];
    const peakDates = new Set(peakRows.map(r => r.date));
    const peakLabel =
      peakRows.length > 0
        ? peakRows.map(r => `${r.dayName}, ${r.label}`).join(', ')
        : 'N/A';

    return {
      sumViews,
      avgViews,
      peakRows,
      peakDates,
      peakCount: peakRows.length,
      peakLabel,
      peakViews
    };
  }, [engagementRows]);

  if (!activeMerchant) {
    return <div className="p-8 text-center text-slate-400">No active merchant selected.</div>;
  }

  // Calculate days remaining on subscription
  const today = new Date();
  const endDate = new Date(activeMerchant.subscriptionEnd);
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 3600 * 24)));

  const handleApplyPreset = (days: number) => {
    setActiveRangePreset(days);
    setDateFrom(getOffsetDate(days - 1));
    setDateTo(getOffsetDate(0));
  };

  const handleDateFromChange = (val: string) => {
    setActiveRangePreset(null);
    setDateFrom(val);
    if (val && dateTo && val > dateTo) {
      setDateTo(val);
    }
  };

  const handleDateToChange = (val: string) => {
    setActiveRangePreset(null);
    setDateTo(val);
    if (val && dateFrom && val < dateFrom) {
      setDateFrom(val);
    }
  };

  const handleDownloadPdf = () => {
    if (engagementRows.length === 0) {
      addToast('error', 'Please select a valid date range before exporting the PDF report.');
      return;
    }
    try {
      downloadEngagementPdfReport({
        businessName: activeMerchant.businessName,
        ownerName: activeMerchant.ownerName,
        planName: activeMerchant.subscriptionPlan,
        fromDate: dateFrom,
        toDate: dateTo,
        rows: engagementRows,
        totalViews: engagementTotals.sumViews,
        avgViews: engagementTotals.avgViews,
        peakLabel: engagementTotals.peakLabel,
        peakViews: engagementTotals.peakViews,
        peakCount: engagementTotals.peakCount
      });
      addToast('success', 'PDF engagement report downloaded.');
    } catch {
      addToast('error', 'Could not generate PDF report. Please try again.');
    }
  };

  // Filtered Flyers List
  const filteredFlyers = myFlyers.filter(f => {
    const matchesSearch =
      f.title.toLowerCase().includes(flyerSearch.toLowerCase()) ||
      f.offerDetails.toLowerCase().includes(flyerSearch.toLowerCase());
    if (flyerStatusTab === 'all') return matchesSearch;
    return matchesSearch && f.status === flyerStatusTab;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* High Density Top Welcome Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-blue-800/40">
        <div className="flex items-center gap-4">
          <img
            src={activeMerchant.logo}
            alt={activeMerchant.businessName}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-white/20 shadow-md flex-shrink-0 bg-white"
          />
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-black tracking-tight">{activeMerchant.businessName}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30 text-[10px] font-black uppercase tracking-wider">
                {activeMerchant.subscriptionPlan} Plan
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                ● Live Account
              </span>
            </div>
            <p className="text-blue-100 text-xs mt-1 opacity-90">
              Account Owner: <span className="font-bold text-white">{activeMerchant.ownerName}</span> • Outlets: {myStores.length} Stores ({myBranches.length} Branches) • Contact: {activeMerchant.phone}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-quick-upload-flyer"
            onClick={() => setActiveNav('flyers')}
            className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Upload Flyer
          </button>
          <button
            id="btn-quick-add-coupon"
            onClick={() => setActiveNav('coupons')}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all flex items-center gap-1.5"
          >
            <Ticket className="w-4 h-4" />
            New Coupon
          </button>
        </div>
      </div>

      {/* Subscription Alert Banner */}
      {activeMerchant.dueAmount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            </div>
            <div className="text-xs">
              <span className="font-bold block text-sm text-amber-950">Subscription Payment Due</span>
              Outstanding due of <span className="font-black text-amber-950">{formatMoney(activeMerchant.dueAmount, settings.currencySymbol)}</span>. Please settle dues to maintain active status.
            </div>
          </div>
          <button
            id="btn-dash-pay-due"
            onClick={() => setActiveNav('subscription')}
            className="px-4 py-2 bg-[#4285F4] text-white hover:bg-[#3367D6] font-bold text-xs rounded-xl transition-colors whitespace-nowrap shadow-xs"
          >
            Settle Dues Now
          </button>
        </div>
      )}

      {/* High Density Metric Cards - Ultra High Visibility UI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* STORES */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group">
          <div className="w-1.5 h-full bg-blue-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center justify-between mb-3 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Stores</span>
            <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="pl-1 space-y-1">
            <div className="text-2xl font-black text-slate-900 tracking-tight">{myStores.length}</div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-extrabold text-slate-500">Outlets</span>
              <span className="text-[9px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shadow-2xs">
                Primary
              </span>
            </div>
          </div>
        </div>

        {/* BRANCHES */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group">
          <div className="w-1.5 h-full bg-cyan-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center justify-between mb-3 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Branches</span>
            <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-2xl shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <GitBranch className="w-4 h-4" />
            </div>
          </div>
          <div className="pl-1 space-y-1">
            <div className="text-2xl font-black text-slate-900 tracking-tight">{myBranches.length}</div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-extrabold text-slate-500">Locations</span>
              <span className="text-[9px] font-extrabold text-cyan-800 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full shadow-2xs">
                Geo Locations
              </span>
            </div>
          </div>
        </div>

        {/* ACTIVE FLYERS */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group">
          <div className="w-1.5 h-full bg-emerald-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="flex items-center justify-between mb-3 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Active Flyers</span>
            <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="pl-1 space-y-1">
            <div className="text-2xl font-black text-emerald-600 tracking-tight">{activeFlyers.length}</div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-extrabold text-slate-500">Live Catalogs</span>
              <span className="text-[9px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shadow-2xs">
                ● In App
              </span>
            </div>
          </div>
        </div>

        {/* PLAN VALIDITY */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group">
          <div className={`w-1.5 h-full absolute left-0 top-0 bottom-0 rounded-l-3xl ${daysRemaining <= 7 ? 'bg-rose-600' : 'bg-violet-600'}`}></div>
          <div className="flex items-center justify-between mb-3 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Plan Validity</span>
            <div className={`p-2.5 text-white rounded-2xl shadow-md group-hover:scale-105 transition-transform ${
              daysRemaining <= 7 
                ? 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/20' 
                : 'bg-gradient-to-br from-violet-500 to-indigo-600 shadow-violet-500/20'
            }`}>
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="pl-1 space-y-1">
            <div className={`text-2xl font-black tracking-tight ${daysRemaining <= 7 ? 'text-rose-600' : 'text-violet-700'}`}>
              {daysRemaining} Days
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-extrabold text-slate-500">Remaining</span>
              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-2xs border ${
                daysRemaining <= 7 
                  ? 'text-rose-800 bg-rose-50 border-rose-200' 
                  : 'text-violet-800 bg-violet-50 border-violet-200'
              }`}>
                {daysRemaining <= 7 ? '⚠️ Renew Soon' : '● Active'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section: Engagement Analytics Chart & Quick Management Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shopper Engagement & Catalog Impressions Chart */}
        <div className="lg:col-span-2 p-4 sm:p-5 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-4 min-w-0">
          {/* Card Header + PDF Export */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="p-2 bg-blue-50 text-[#1E62EC] rounded-xl border border-blue-100 shrink-0 mt-0.5">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                  Shopper Engagement & Catalog Impressions
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Daily flyer views across app users ({engagementRows.length} {engagementRows.length === 1 ? 'day' : 'days'})
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-download-engagement-pdf"
              onClick={handleDownloadPdf}
              className="w-full sm:w-auto justify-center px-3.5 py-2 bg-[#1E62EC] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              PDF Report
            </button>
          </div>

          {/* Date Filter Bar: Quick Presets + From / To */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">Range:</span>
              {[7, 14, 30].map(days => (
                <button
                  key={days}
                  type="button"
                  id={`btn-range-${days}d`}
                  onClick={() => handleApplyPreset(days)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeRangePreset === days
                      ? 'bg-[#1E62EC] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 w-full md:w-auto">
              <div>
                <label htmlFor="engagement-date-from" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  From
                </label>
                <input
                  id="engagement-date-from"
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={e => handleDateFromChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#1E62EC]"
                />
              </div>
              <div>
                <label htmlFor="engagement-date-to" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  To
                </label>
                <input
                  id="engagement-date-to"
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={e => handleDateToChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#1E62EC]"
                />
              </div>
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block whitespace-nowrap">Total Views</span>
              <span className="text-base sm:text-lg font-black text-slate-900 leading-tight block mt-0.5 tabular-nums">
                {engagementTotals.sumViews.toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block whitespace-nowrap">Daily Avg</span>
              <span className="text-base sm:text-lg font-black text-slate-900 leading-tight block mt-0.5 tabular-nums">
                {engagementTotals.avgViews.toLocaleString()}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 whitespace-nowrap">
                  {engagementTotals.peakCount > 1
                    ? `Peak Days (${engagementTotals.peakCount})`
                    : 'Peak Day'}
                </span>
                {engagementTotals.peakViews > 0 && (
                  <span className="text-[10px] font-bold text-amber-600 tabular-nums whitespace-nowrap">
                    {engagementTotals.peakViews.toLocaleString()} views{engagementTotals.peakCount > 1 ? ' ea' : ''}
                  </span>
                )}
              </div>
              {engagementTotals.peakCount <= 1 ? (
                <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight block mt-1">
                  {engagementTotals.peakLabel}
                </span>
              ) : (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {engagementTotals.peakRows.map(pr => (
                    <span
                      key={pr.date}
                      className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-white border border-amber-200 text-[11px] font-black text-amber-900 whitespace-nowrap"
                    >
                      {pr.dayName}, {pr.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Flyer Views Bar Chart */}
          <div className="h-64 sm:h-72 w-full min-w-0 pt-1">
            {engagementRows.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-2xl">
                Select a valid From / To date range to view analytics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementRows} margin={{ top: 10, right: 8, left: -12, bottom: 2 }}>
                  <defs>
                    <linearGradient id="viewsBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1E62EC" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#60A5FA" stopOpacity={0.55} />
                    </linearGradient>
                    <linearGradient id="peakBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.98} />
                      <stop offset="100%" stopColor="#FBBF24" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    stroke="#64748B"
                    fontSize={10}
                    fontWeight={600}
                    tickLine={false}
                    axisLine={{ stroke: '#CBD5E1' }}
                    minTickGap={16}
                  />
                  <YAxis
                    stroke="#1E62EC"
                    fontSize={10}
                    fontWeight={700}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <Tooltip
                    cursor={{ fill: '#EFF6FF', opacity: 0.7 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0]?.payload as EngagementReportRow | undefined;
                      if (!row) return null;
                      const isPeak = engagementTotals.peakDates.has(row.date);
                      return (
                        <div className="bg-slate-900 text-white rounded-xl p-3 shadow-xl border border-slate-700/80 text-xs space-y-1.5 min-w-[165px]">
                          <div className="font-black text-slate-100 border-b border-slate-700 pb-1 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              {row.dayName}, {row.label}
                              {isPeak && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[9px] font-bold whitespace-nowrap">
                                  Peak Day
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">{row.date}</span>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <span className={`flex items-center gap-1.5 font-semibold ${isPeak ? 'text-amber-300' : 'text-blue-300'}`}>
                              <span className={`w-2 h-2 rounded-sm inline-block ${isPeak ? 'bg-amber-400' : 'bg-[#3B82F6]'}`} />
                              Flyer Views
                            </span>
                            <span className="font-black font-mono text-white">{row.Views.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="Views"
                    name="Flyer Views"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  >
                    {engagementRows.map(entry => (
                      <Cell
                        key={entry.date}
                        fill={
                          engagementTotals.peakDates.has(entry.date)
                            ? 'url(#peakBarGradient)'
                            : 'url(#viewsBarGradient)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Clean Responsive Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-slate-100 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
              <span className="w-3 h-3 rounded-sm bg-[#1E62EC] inline-block shrink-0" />
              Flyer Views
            </span>
            <span className="flex items-center gap-1.5 text-amber-700 whitespace-nowrap">
              <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block shrink-0" />
              {engagementTotals.peakCount > 1
                ? `Peak Days (${engagementTotals.peakCount})`
                : 'Peak Day'}
            </span>
          </div>
        </div>

        {/* Quick Operations Hub */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-600" />
                Quick Operations
              </h3>
              <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md">Shortcuts</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setActiveNav('flyers')}
                className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 rounded-xl text-left transition-all group"
              >
                <div className="p-2 bg-blue-100 text-blue-700 rounded-lg w-fit mb-2 group-hover:scale-105 transition-transform">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900">Publish Flyer</div>
                <div className="text-[10px] text-slate-500">Upload discount catalog</div>
              </button>

              <button
                onClick={() => setActiveNav('branches')}
                className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 rounded-xl text-left transition-all group"
              >
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg w-fit mb-2 group-hover:scale-105 transition-transform">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900">Add Branch</div>
                <div className="text-[10px] text-slate-500">Add outlet location</div>
              </button>

              <button
                onClick={() => setActiveNav('coupons')}
                className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 rounded-xl text-left transition-all group"
              >
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Ticket className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900">Create Coupon</div>
                <div className="text-[10px] text-slate-500">Setup promo discount</div>
              </button>

              <button
                onClick={() => setActiveNav('offers')}
                className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 rounded-xl text-left transition-all group"
              >
                <div className="p-2 bg-amber-100 text-amber-700 rounded-lg w-fit mb-2 group-hover:scale-105 transition-transform">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900">Hero Banner</div>
                <div className="text-[10px] text-slate-500">Highlight top deals</div>
              </button>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50/80 rounded-xl border border-blue-100 text-xs flex items-center justify-between">
            <div>
              <span className="font-bold text-blue-900 block">Need Store Assistance?</span>
              <span className="text-[10px] text-blue-700">Contact platform admin</span>
            </div>
            <button
              onClick={() => setActiveNav('profile')}
              className="px-2.5 py-1 bg-[#4285F4] text-white rounded-lg text-[10px] font-bold hover:bg-[#3367D6]"
            >
              Profile
            </button>
          </div>
        </div>
      </div>

      {/* Stores & Outlets Overview */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-4 h-4 text-blue-600" />
              Store Outlets & Branch Locations
            </h3>
            <p className="text-[11px] text-slate-500">Physical stores linked to your merchant account</p>
          </div>
          <button
            onClick={() => setActiveNav('stores')}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            Manage Stores →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myStores.map(store => {
            const storeBranchCount = myBranches.filter(b => b.storeId === store.id).length;
            return (
              <div key={store.id} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-blue-50/30 transition-all flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img src={store.logo} alt={store.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{store.name}</h4>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" /> {store.address}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={store.status} size="sm" />
                </div>

                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/60">
                  <span className="text-slate-600 font-medium">{storeBranchCount} Branch Outlets</span>
                  <span className="font-mono text-blue-700 font-bold">{store.phone}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Flyers Catalog */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Your Published Flyers</h3>
            <p className="text-[11px] text-slate-500">Live catalogs currently available to shoppers</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="input-flyer-search"
                type="text"
                placeholder="Search flyer..."
                value={flyerSearch}
                onChange={e => setFlyerSearch(e.target.value)}
                className="pl-8 pr-3 py-1 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                id="tab-flyer-all"
                onClick={() => setFlyerStatusTab('all')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  flyerStatusTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                All
              </button>
              <button
                id="tab-flyer-published"
                onClick={() => setFlyerStatusTab('published')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  flyerStatusTab === 'published' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500'
                }`}
              >
                Published
              </button>
            </div>

            <button
              id="btn-manage-all-flyers"
              onClick={() => setActiveNav('flyers')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 ml-2"
            >
              Full Manager →
            </button>
          </div>
        </div>

        {filteredFlyers.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-slate-700">No Flyers Match Criteria</h4>
            <p className="text-[11px] text-slate-400 mt-1">Upload a new catalog or reset search filters</p>
            <button
              id="btn-empty-upload-flyer"
              onClick={() => setActiveNav('flyers')}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-xs"
            >
              Upload New Flyer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFlyers.map(f => (
              <div key={f.id} className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
                <div>
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    {isPdfFlyerAsset(f.image) ? (
                      <div className="w-full h-full bg-gradient-to-br from-rose-50 via-white to-blue-50 flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center mb-1.5">
                          <FileText className="w-6 h-6" />
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-extrabold uppercase tracking-wide">
                          PDF Flyer
                        </span>
                      </div>
                    ) : (
                      <img src={f.image} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                    <span className="absolute top-2 right-2 px-2.5 py-0.5 bg-blue-600 text-white text-[10px] font-black rounded-full shadow-xs">
                      {f.discountPercentage}% OFF
                    </span>
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[9px]">
                      <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur-xs text-white rounded-md font-medium">
                        Start: {f.startDate}
                      </span>
                      <span className="px-2 py-0.5 bg-rose-600/90 backdrop-blur-xs text-white rounded-md font-extrabold flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        Expires: {f.expiryDate}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={f.status} size="sm" />
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Eye className="w-3 h-3 text-slate-400" /> {f.viewsCount} views
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{f.title}</h4>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{f.offerDetails}</p>

                    <div className="p-1.5 bg-rose-50/70 border border-rose-100 rounded-lg flex items-center gap-1.5 text-[10px] font-bold text-rose-800">
                      <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Expiry Date: <strong className="text-slate-900 font-mono">{f.expiryDate}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 pt-0 border-t border-slate-100 flex items-center justify-between mt-2">
                  {f.couponCode ? (
                    <span className="font-mono text-[10px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold border border-blue-100">
                      Code: {f.couponCode}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">No Coupon Linked</span>
                  )}
                  <button
                    id={`btn-dash-preview-flyer-${f.id}`}
                    onClick={() => setPreviewFlyer(f)}
                    className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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


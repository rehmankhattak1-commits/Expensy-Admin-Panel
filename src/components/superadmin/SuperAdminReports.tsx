import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BarChart3,
  Eye,
  Calendar,
  TrendingUp,
  FileText,
  Filter,
  RotateCcw,
  Search,
  Award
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
import {
  EngagementReportRow,
  downloadEngagementPdfReport
} from '../../utils/pdfReport';

interface ViewsTooltipPayloadItem {
  value?: number;
  payload?: EngagementReportRow & { isPeak?: boolean };
}

interface ViewsTooltipProps {
  active?: boolean;
  payload?: ViewsTooltipPayloadItem[];
}

const ViewsChartTooltip: React.FC<ViewsTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl bg-slate-900/95 px-3.5 py-2.5 text-white shadow-xl border border-slate-700/70 backdrop-blur-xs">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[11px] font-bold text-slate-200">
          {row.dayName}, {row.label}
        </span>
        {row.isPeak && (
          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold whitespace-nowrap">
            Peak Day
          </span>
        )}
      </div>
      <div className="text-[11px] text-slate-400 mb-1.5">{row.date}</div>
      <div className="flex items-center justify-between gap-4 text-xs">
        <span className="text-slate-300 flex items-center gap-1.5">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: row.isPeak ? '#F59E0B' : '#3B82F6' }}
          />
          Flyer Views
        </span>
        <span className="font-extrabold text-white tabular-nums">
          {row.Views.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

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

const buildMerchantDateWiseRows = (
  merchantId: string,
  merchantTotalViews: number,
  dateFrom: string,
  dateTo: string
): EngagementReportRow[] => {
  const merchantSeed = merchantId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const baseDailyViews = Math.max(160, Math.round((merchantTotalViews || 1400) / 7));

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
    const daySeed =
      cursor.getFullYear() * 372 + cursor.getMonth() * 31 + cursor.getDate() + merchantSeed;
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
};

const summarizeRows = (rows: EngagementReportRow[]) => {
  const totalViews = rows.reduce((acc, r) => acc + r.Views, 0);
  const avgViews = rows.length > 0 ? Math.round(totalViews / rows.length) : 0;
  const peakViews = rows.length > 0 ? Math.max(...rows.map(r => r.Views)) : 0;
  const peakRows = peakViews > 0 ? rows.filter(r => r.Views === peakViews) : [];
  const peakDates = peakRows.map(r => r.date);
  return {
    totalViews,
    avgViews,
    peakRows,
    peakDates,
    peakCount: peakRows.length,
    peakDate: peakRows[0]?.date || '',
    peakLabel:
      peakRows.length > 0
        ? peakRows.map(r => `${r.dayName}, ${r.label}`).join(', ')
        : 'N/A',
    peakViews
  };
};

export const SuperAdminReports: React.FC = () => {
  const { merchants, flyers, addToast } = useApp();

  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState<string>(() => getOffsetDate(6));
  const [dateTo, setDateTo] = useState<string>(() => getOffsetDate(0));
  const [activeRangePreset, setActiveRangePreset] = useState<number | null>(7);

  // Per-merchant date-wise views datasets
  const merchantViewsData = useMemo(() => {
    return merchants.map(m => {
      const mFlyersViews = flyers
        .filter(f => f.merchantId === m.id)
        .reduce((sum, f) => sum + (f.viewsCount || 0), 0);
      const rows = buildMerchantDateWiseRows(m.id, mFlyersViews, dateFrom, dateTo);
      const summary = summarizeRows(rows);
      return {
        merchant: m,
        rows,
        summary
      };
    });
  }, [merchants, flyers, dateFrom, dateTo]);

  // Active scope rows (either selected merchant or exact sum across all merchants)
  const activeRows: EngagementReportRow[] = useMemo(() => {
    if (selectedMerchantId !== 'all') {
      const match = merchantViewsData.find(item => item.merchant.id === selectedMerchantId);
      return match ? match.rows : [];
    }

    if (merchantViewsData.length === 0) return [];
    const baseDates = merchantViewsData[0].rows;
    return baseDates.map((d, idx) => ({
      date: d.date,
      label: d.label,
      dayName: d.dayName,
      Views: merchantViewsData.reduce((sum, m) => sum + (m.rows[idx]?.Views || 0), 0)
    }));
  }, [selectedMerchantId, merchantViewsData]);

  const activeSummary = useMemo(() => summarizeRows(activeRows), [activeRows]);

  const chartData = useMemo(
    () =>
      activeRows.map(r => ({
        ...r,
        isPeak: activeSummary.peakViews > 0 && activeSummary.peakDates.includes(r.date)
      })),
    [activeRows, activeSummary.peakDates, activeSummary.peakViews]
  );

  // Filter Merchant-Wise table
  const filteredMerchantItems = useMemo(() => {
    const base =
      selectedMerchantId === 'all'
        ? merchantViewsData
        : merchantViewsData.filter(item => item.merchant.id === selectedMerchantId);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      item =>
        item.merchant.businessName.toLowerCase().includes(q) ||
        item.merchant.ownerName.toLowerCase().includes(q) ||
        item.merchant.email.toLowerCase().includes(q)
    );
  }, [merchantViewsData, selectedMerchantId, searchQuery]);

  const selectedMerchantObj = merchants.find(m => m.id === selectedMerchantId);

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

  const handleDownloadActivePdf = () => {
    if (activeRows.length === 0) {
      addToast('warning', 'Select a valid date range to download the PDF report.');
      return;
    }

    const businessName = selectedMerchantObj
      ? selectedMerchantObj.businessName
      : 'All Merchants';
    downloadEngagementPdfReport({
      businessName,
      ownerName: selectedMerchantObj ? selectedMerchantObj.ownerName : 'Super Admin',
      planName: selectedMerchantObj ? selectedMerchantObj.subscriptionPlan : 'Platform Summary',
      fromDate: dateFrom,
      toDate: dateTo,
      rows: activeRows,
      totalViews: activeSummary.totalViews,
      avgViews: activeSummary.avgViews,
      peakLabel: activeSummary.peakLabel,
      peakViews: activeSummary.peakViews,
      peakCount: activeSummary.peakCount
    });

    addToast('success', `Flyer Views PDF report downloaded for ${businessName}!`);
  };

  const handleDownloadMerchantPdf = (item: (typeof merchantViewsData)[number]) => {
    if (item.rows.length === 0) {
      addToast('warning', 'Select a valid date range to download the PDF report.');
      return;
    }

    downloadEngagementPdfReport({
      businessName: item.merchant.businessName,
      ownerName: item.merchant.ownerName,
      planName: item.merchant.subscriptionPlan,
      fromDate: dateFrom,
      toDate: dateTo,
      rows: item.rows,
      totalViews: item.summary.totalViews,
      avgViews: item.summary.avgViews,
      peakLabel: item.summary.peakLabel,
      peakViews: item.summary.peakViews,
      peakCount: item.summary.peakCount
    });

    addToast('success', `PDF report downloaded for ${item.merchant.businessName}!`);
  };

  const resetFilters = () => {
    setSelectedMerchantId('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-1.5 rounded-xl bg-blue-50 text-[#2563EB] shrink-0">
              <BarChart3 className="w-5 h-5" />
            </span>
            <span className="truncate">Flyer Views Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Date-wise flyer views, peak day insights, and downloadable per-merchant PDF reports.
          </p>
        </div>

        <button
          id="btn-export-pdf"
          type="button"
          onClick={handleDownloadActivePdf}
          className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileText className="w-4 h-4 shrink-0" />
          {selectedMerchantObj ? 'Download Merchant PDF' : 'Download PDF Report'}
        </button>
      </div>

      {/* Filters: Merchant + Date Range (From / To) + Presets */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Merchant Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 shrink-0">
              <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Merchant:</span>
            </div>
            <select
              id="select-merchant-report"
              value={selectedMerchantId}
              onChange={e => setSelectedMerchantId(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="all">All Merchants ({merchants.length})</option>
              {merchants.map(m => (
                <option key={m.id} value={m.id}>
                  {m.businessName}
                </option>
              ))}
            </select>

            {selectedMerchantId !== 'all' && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Show All
              </button>
            )}
          </div>

          {/* Quick Range Presets */}
          <div className="grid grid-cols-3 sm:inline-flex p-1 bg-slate-100 rounded-xl gap-1 shrink-0">
            {[7, 14, 30].map(days => (
              <button
                key={days}
                type="button"
                onClick={() => handleApplyPreset(days)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeRangePreset === days
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* From / To Inputs */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Date Range:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full sm:w-auto">
            <label className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide shrink-0">
                From
              </span>
              <input
                type="date"
                value={dateFrom}
                max={dateTo}
                onChange={e => handleDateFromChange(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide shrink-0">
                To
              </span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom}
                onChange={e => handleDateToChange(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </label>
          </div>
          <span className="text-[11px] text-slate-400 font-medium sm:ml-auto whitespace-nowrap">
            Showing {activeRows.length} {activeRows.length === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>

      {/* 3 Views KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 min-w-0">
          <div className="p-3 bg-blue-50 text-[#2563EB] rounded-xl shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="text-xs text-slate-500 font-medium block truncate">Total Flyer Views</span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              {activeSummary.totalViews.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-400 block truncate">
              {selectedMerchantObj ? selectedMerchantObj.businessName : `All ${merchants.length} merchants`}
            </span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 min-w-0">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="text-xs text-slate-500 font-medium block truncate">Daily Average Views</span>
            <div className="text-2xl font-extrabold text-indigo-700 tabular-nums mt-0.5">
              {activeSummary.avgViews.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-400 block truncate">
              Per day average ({activeRows.length}d)
            </span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-amber-200/70 shadow-xs flex items-start gap-4 min-w-0 bg-gradient-to-br from-white to-amber-50/40">
          <div className="p-3 bg-amber-100/80 text-amber-600 rounded-xl shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs text-slate-500 font-medium block truncate">
              {activeSummary.peakCount > 1
                ? `Peak Days (${activeSummary.peakCount})`
                : 'Peak Day'}
            </span>
            {activeSummary.peakCount <= 1 ? (
              <div className="text-xl sm:text-2xl font-extrabold text-amber-700 truncate mt-0.5">
                {activeSummary.peakLabel}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {activeSummary.peakRows.map(pr => (
                  <span
                    key={pr.date}
                    className="inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-100/80 border border-amber-200 text-xs font-extrabold text-amber-800 whitespace-nowrap"
                  >
                    {pr.dayName}, {pr.label}
                  </span>
                ))}
              </div>
            )}
            <span className="text-[11px] font-semibold text-amber-600 tabular-nums block mt-1">
              {activeSummary.peakViews.toLocaleString()} views on{' '}
              {activeSummary.peakCount > 1 ? 'each peak day' : 'peak day'}
            </span>
          </div>
        </div>
      </div>

      {/* Date-Wise Flyer Views Chart */}
      <div className="p-4 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Date-Wise Flyer Views
              {selectedMerchantObj ? ` — ${selectedMerchantObj.businessName}` : ''}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily views breakdown from {dateFrom} to {dateTo}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" />
              Flyer Views
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              Peak Day
            </span>
          </div>
        </div>

        {chartData.length > 0 ? (
          <div className="h-64 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: -12, bottom: 4 }}>
                <defs>
                  <linearGradient id="saViewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.82} />
                  </linearGradient>
                  <linearGradient id="saPeakGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={1} />
                    <stop offset="100%" stopColor="#D97706" stopOpacity={0.85} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={val =>
                    Number(val) >= 1000 ? `${(Number(val) / 1000).toFixed(1)}k` : String(val)
                  }
                />
                <Tooltip cursor={{ fill: '#F1F5F9', radius: 6 }} content={<ViewsChartTooltip />} />
                <Bar dataKey="Views" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {chartData.map(entry => (
                    <Cell
                      key={entry.date}
                      fill={entry.isPeak ? 'url(#saPeakGrad)' : 'url(#saViewsGrad)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-52 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex items-center justify-center text-xs font-medium text-slate-500">
            Select a valid From and To date range to view flyer views.
          </div>
        )}
      </div>

      {/* Merchant-Wise Views & PDF Report Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Merchant-Wise Views & PDF Download</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any merchant to filter the chart above, or download their date-wise PDF report directly.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search merchant..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Merchant</th>
                <th className="px-4 py-3 text-right">Total Views</th>
                <th className="px-4 py-3 text-right">Daily Avg</th>
                <th className="px-4 py-3">Peak Day</th>
                <th className="px-4 py-3 text-right">PDF Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMerchantItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No merchants matched your search.
                  </td>
                </tr>
              ) : (
                filteredMerchantItems.map(item => {
                  const isSelected = selectedMerchantId === item.merchant.id;
                  return (
                    <tr
                      key={item.merchant.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMerchantId(isSelected ? 'all' : item.merchant.id)
                          }
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors">
                            {item.merchant.businessName}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.merchant.ownerName}
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right font-extrabold text-[#2563EB] tabular-nums whitespace-nowrap">
                        {item.summary.totalViews.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                        {item.summary.avgViews.toLocaleString()} / day
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.summary.peakRows.length === 0 ? (
                            <span className="text-slate-400">N/A</span>
                          ) : (
                            item.summary.peakRows.map(pr => (
                              <div
                                key={pr.date}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/70 text-amber-800 text-[11px] font-bold whitespace-nowrap"
                              >
                                <Award className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>{pr.dayName}, {pr.label}</span>
                              </div>
                            ))
                          )}
                          {item.summary.peakViews > 0 && (
                            <span className="text-[11px] text-amber-600 font-semibold tabular-nums whitespace-nowrap">
                              ({item.summary.peakViews.toLocaleString()}{item.summary.peakCount > 1 ? ' ea' : ''})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDownloadMerchantPdf(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Download PDF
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

      {/* Date-Wise Detailed Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Date-Wise Views Breakdown
              {selectedMerchantObj ? ` — ${selectedMerchantObj.businessName}` : ''}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily flyer views detail from {dateFrom} to {dateTo}
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
            {activeRows.length} Days
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[440px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3 text-right">Flyer Views</th>
                <th className="px-4 py-3 text-right">Highlight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {activeRows.map(row => {
                const isPeak = activeSummary.peakViews > 0 && activeSummary.peakDates.includes(row.date);
                return (
                  <tr
                    key={row.date}
                    className={isPeak ? 'bg-amber-50/60' : 'hover:bg-slate-50/70 transition-colors'}
                  >
                    <td className="px-4 py-3 font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {row.dayName}, {row.label}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-extrabold tabular-nums whitespace-nowrap ${
                        isPeak ? 'text-amber-700' : 'text-[#2563EB]'
                      }`}
                    >
                      {row.Views.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isPeak ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                          <Award className="w-3 h-3" />
                          Peak Day
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {activeRows.length > 0 && (
                <tr className="bg-blue-50/70 border-t border-blue-200/70 font-bold">
                  <td className="px-4 py-3 text-[#2563EB]">
                    Total ({activeRows.length} days)
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    Avg: {activeSummary.avgViews.toLocaleString()} / day
                  </td>
                  <td className="px-4 py-3 text-right text-[#2563EB] tabular-nums">
                    {activeSummary.totalViews.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-700 text-[11px]">
                    {activeSummary.peakCount > 1
                      ? `Peaks (${activeSummary.peakCount}): ${activeSummary.peakLabel}`
                      : `Peak: ${activeSummary.peakLabel}`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

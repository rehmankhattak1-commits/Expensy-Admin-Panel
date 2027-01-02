import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Eye,
  MessageCircle,
  MapPin,
  TrendingUp,
  FileDown,
  FileSpreadsheet,
  GitBranch,
  Info,
} from 'lucide-react';
import { MoneyExchange, MoneyExchangeBranch } from '../../types';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';
import { useApp } from '../../context/AppContext';
import {
  AnalyticsBranchRow,
  AnalyticsDailyPoint,
  downloadExchangeAnalyticsCsv,
  downloadExchangeAnalyticsPdf,
} from '../../utils/exchangeAnalyticsReport';

type DateRangeKey = 'today' | '7d' | '30d' | 'all';

interface ExchangeAnalyticsPanelProps {
  exchange: MoneyExchange;
  branches: MoneyExchangeBranch[];
  selectedBranchId: string; // 'all' or specific branch ID
  onSelectBranch?: (branchId: string) => void;
}

const RANGE_OPTIONS: Array<{ id: DateRangeKey; label: string; shortLabel: string }> = [
  { id: 'today', label: 'Today', shortLabel: 'Today' },
  { id: '7d', label: 'Last 7 Days', shortLabel: '7 Days' },
  { id: '30d', label: 'Last 30 Days', shortLabel: '30 Days' },
  { id: 'all', label: 'All Time', shortLabel: 'All' },
];

const addDaysIso = (baseIso: string, delta: number): string => {
  const parts = baseIso.split('-').map(Number);
  const d =
    parts.length === 3 && parts.every(Number.isFinite)
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
      : new Date();
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().split('T')[0];
};

const shortDateLabel = (iso: string): string => {
  if (!iso || iso.length < 10) return iso;
  const [, mm, dd] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(dd)} ${months[Number(mm) - 1] || mm}`;
};

export const ExchangeAnalyticsPanel: React.FC<ExchangeAnalyticsPanelProps> = ({
  exchange,
  branches,
  selectedBranchId,
  onSelectBranch,
}) => {
  const { addToast } = useApp();
  const { analyticsMetrics } = useMoneyExchange();
  const [range, setRange] = useState<DateRangeKey>('7d');

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const selectedBranch = useMemo(
    () => (selectedBranchId === 'all' ? null : branches.find(b => b.id === selectedBranchId) || null),
    [selectedBranchId, branches]
  );

  // Filter strictly to this exchange (and selected branch if scoped)
  const exchangeMetrics = useMemo(
    () => analyticsMetrics.filter(m => m.exchangeId === exchange.id),
    [analyticsMetrics, exchange.id]
  );

  const scopedMetrics = useMemo(() => {
    if (selectedBranchId === 'all') return exchangeMetrics;
    return exchangeMetrics.filter(m => m.branchId === selectedBranchId);
  }, [exchangeMetrics, selectedBranchId]);

  const startDateIso = useMemo(() => {
    if (range === 'today') return todayIso;
    if (range === '7d') return addDaysIso(todayIso, -6);
    if (range === '30d') return addDaysIso(todayIso, -29);
    return '';
  }, [range, todayIso]);

  const rangeMetrics = useMemo(
    () => (startDateIso ? scopedMetrics.filter(m => m.date >= startDateIso && m.date <= todayIso) : scopedMetrics),
    [scopedMetrics, startDateIso, todayIso]
  );

  const exchangeRangeMetrics = useMemo(
    () => (startDateIso ? exchangeMetrics.filter(m => m.date >= startDateIso && m.date <= todayIso) : exchangeMetrics),
    [exchangeMetrics, startDateIso, todayIso]
  );

  const todayTotals = useMemo(() => {
    const todayRows = scopedMetrics.filter(m => m.date === todayIso);
    let rateViews = 0;
    let whatsappClicks = 0;
    let locationClicks = 0;
    for (const r of todayRows) {
      rateViews += r.rateViews;
      whatsappClicks += r.whatsappClicks;
      locationClicks += r.locationClicks;
    }
    return { rateViews, whatsappClicks, locationClicks };
  }, [scopedMetrics, todayIso]);

  const totals = useMemo(() => {
    let rateViews = 0;
    let whatsappClicks = 0;
    let locationClicks = 0;
    for (const r of rangeMetrics) {
      rateViews += r.rateViews;
      whatsappClicks += r.whatsappClicks;
      locationClicks += r.locationClicks;
    }
    const actions = whatsappClicks + locationClicks;
    const engagementRate = rateViews > 0 ? (actions / rateViews) * 100 : 0;
    return { rateViews, whatsappClicks, locationClicks, actions, engagementRate };
  }, [rangeMetrics]);

  // Continuous daily series for crisp chart axes
  const dailySeries = useMemo<AnalyticsDailyPoint[]>(() => {
    const map = new Map<string, AnalyticsDailyPoint>();
    for (const r of rangeMetrics) {
      const prev = map.get(r.date) || {
        date: r.date,
        rateViews: 0,
        whatsappClicks: 0,
        locationClicks: 0,
      };
      prev.rateViews += r.rateViews;
      prev.whatsappClicks += r.whatsappClicks;
      prev.locationClicks += r.locationClicks;
      map.set(r.date, prev);
    }

    if (range === 'today') {
      return [
        map.get(todayIso) || { date: todayIso, rateViews: 0, whatsappClicks: 0, locationClicks: 0 },
      ];
    }

    if (range === '7d' || range === '30d') {
      const days = range === '7d' ? 7 : 30;
      const out: AnalyticsDailyPoint[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = addDaysIso(todayIso, -i);
        out.push(
          map.get(d) || { date: d, rateViews: 0, whatsappClicks: 0, locationClicks: 0 }
        );
      }
      return out;
    }

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [rangeMetrics, range, todayIso]);

  // Branch-wise breakdown across the active exchange
  const branchRows = useMemo<AnalyticsBranchRow[]>(() => {
    const agg = new Map<string, { rateViews: number; whatsappClicks: number; locationClicks: number }>();
    for (const r of exchangeRangeMetrics) {
      const key = r.branchId || 'all';
      const prev = agg.get(key) || { rateViews: 0, whatsappClicks: 0, locationClicks: 0 };
      prev.rateViews += r.rateViews;
      prev.whatsappClicks += r.whatsappClicks;
      prev.locationClicks += r.locationClicks;
      agg.set(key, prev);
    }

    const rows: AnalyticsBranchRow[] = branches.map(b => {
      const a = agg.get(b.id) || { rateViews: 0, whatsappClicks: 0, locationClicks: 0 };
      const actions = a.whatsappClicks + a.locationClicks;
      return {
        branchId: b.id,
        branchName: b.name,
        type: b.type,
        rateViews: a.rateViews,
        whatsappClicks: a.whatsappClicks,
        locationClicks: a.locationClicks,
        engagementRate: a.rateViews > 0 ? (actions / a.rateViews) * 100 : 0,
      };
    });

    const general = agg.get('all');
    if (general && (general.rateViews > 0 || general.whatsappClicks > 0 || general.locationClicks > 0)) {
      const actions = general.whatsappClicks + general.locationClicks;
      rows.push({
        branchId: 'all',
        branchName: 'Exchange-Wide / General',
        type: 'All',
        rateViews: general.rateViews,
        whatsappClicks: general.whatsappClicks,
        locationClicks: general.locationClicks,
        engagementRate: general.rateViews > 0 ? (actions / general.rateViews) * 100 : 0,
      });
    }

    return rows;
  }, [exchangeRangeMetrics, branches]);

  const pieData = useMemo(() => {
    const viewOnly = Math.max(0, totals.rateViews - totals.actions);
    const items = [
      { name: 'WhatsApp Clicks', value: totals.whatsappClicks, color: '#1FA36B' },
      { name: 'Location Clicks', value: totals.locationClicks, color: '#1B3FA0' },
      { name: 'View Only', value: viewOnly, color: '#CBD5E1' },
    ];
    return items.filter(i => i.value > 0);
  }, [totals]);

  const rangeLabel = RANGE_OPTIONS.find(o => o.id === range)?.label || 'Last 7 Days';
  const hasAnyData =
    totals.rateViews > 0 || totals.whatsappClicks > 0 || totals.locationClicks > 0;

  const chartData = useMemo(
    () => dailySeries.map(d => ({ ...d, label: shortDateLabel(d.date) })),
    [dailySeries]
  );

  const reportPayload = () => ({
    exchange,
    selectedBranch,
    rangeLabel,
    totals: {
      rateViews: totals.rateViews,
      whatsappClicks: totals.whatsappClicks,
      locationClicks: totals.locationClicks,
      engagementRate: totals.engagementRate,
    },
    todayTotals,
    dailySeries,
    branchRows: selectedBranch ? [] : branchRows,
    rawMetrics: rangeMetrics,
  });

  const handleDownloadPdf = () => {
    downloadExchangeAnalyticsPdf(reportPayload());
    addToast(
      'success',
      `Downloaded analytics PDF report for ${selectedBranch ? selectedBranch.name : 'All Branches'}.`
    );
  };

  const handleDownloadCsv = () => {
    downloadExchangeAnalyticsCsv(reportPayload());
    addToast(
      'success',
      `Downloaded analytics CSV report for ${selectedBranch ? selectedBranch.name : 'All Branches'}.`
    );
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header + Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0E2566] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#1B3FA0] shrink-0" />
              Visitor Views & Analytics
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
              Scope:{' '}
              <strong className="text-[#0E2566]">
                {selectedBranch ? `${selectedBranch.name} (${selectedBranch.type})` : 'All Branches'}
              </strong>{' '}
              • Views, WhatsApp &amp; Location taps
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              id="btn-download-analytics-csv"
              type="button"
              onClick={handleDownloadCsv}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#1FA36B] shrink-0" />
              <span>CSV Report</span>
            </button>
            <button
              id="btn-download-analytics-pdf"
              type="button"
              onClick={handleDownloadPdf}
              className="px-3 py-2 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
            >
              <FileDown className="w-3.5 h-3.5 shrink-0" />
              <span>PDF Report</span>
            </button>
          </div>
        </div>

        {/* Date Range Switcher (no horizontal scrollbar on mobile) */}
        <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          {RANGE_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              id={`btn-analytics-range-${opt.id}`}
              onClick={() => setRange(opt.id)}
              className={`px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition-all text-center ${
                range === opt.id
                  ? 'bg-[#1B3FA0] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">{opt.shortLabel}</span>
              <span className="hidden sm:inline">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Compact KPI Cards: Low height, single-line labels, inline Today badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          {
            label: 'Rate Views',
            value: totals.rateViews.toLocaleString(),
            badge: `Today ${todayTotals.rateViews}`,
            bar: 'bg-[#0E2566]',
            text: 'text-[#0E2566]',
            iconBg: 'bg-[#0E2566]/10 text-[#0E2566]',
            badgeBg: 'bg-slate-100 text-slate-600',
            Icon: Eye,
          },
          {
            label: 'WhatsApp',
            value: totals.whatsappClicks.toLocaleString(),
            badge: `Today ${todayTotals.whatsappClicks}`,
            bar: 'bg-[#1FA36B]',
            text: 'text-[#1FA36B]',
            iconBg: 'bg-[#1FA36B]/14 text-[#1FA36B]',
            badgeBg: 'bg-[#1FA36B]/10 text-[#1FA36B]',
            Icon: MessageCircle,
          },
          {
            label: 'Location',
            value: totals.locationClicks.toLocaleString(),
            badge: `Today ${todayTotals.locationClicks}`,
            bar: 'bg-[#1B3FA0]',
            text: 'text-[#1B3FA0]',
            iconBg: 'bg-[#1B3FA0]/12 text-[#1B3FA0]',
            badgeBg: 'bg-blue-50 text-[#1B3FA0]',
            Icon: MapPin,
          },
          {
            label: 'Engagement',
            value: `${totals.engagementRate.toFixed(1)}%`,
            badge: `${totals.actions} clicks`,
            bar: 'bg-indigo-600',
            text: 'text-indigo-700',
            iconBg: 'bg-indigo-50 text-indigo-600',
            badgeBg: 'bg-indigo-50 text-indigo-700',
            Icon: TrendingUp,
          },
        ].map(card => {
          const Icon = card.Icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200/85 px-3 py-2.5 sm:px-3.5 sm:py-3 shadow-2xs relative overflow-hidden"
            >
              <div className={`absolute top-0 left-0 right-0 h-[3px] ${card.bar}`} />
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wide truncate">
                  {card.label}
                </span>
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-1.5 mt-1.5">
                <p className={`text-xl sm:text-2xl font-black leading-none tabular-nums ${card.text}`}>
                  {card.value}
                </p>
                <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] sm:text-[10px] font-bold whitespace-nowrap tabular-nums shrink-0 ${card.badgeBg}`}>
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Empty Data Notice */}
      {!hasAnyData && (
        <div className="px-3.5 py-2.5 rounded-xl bg-blue-50/70 border border-blue-200/80 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#1B3FA0] shrink-0" />
          <p className="text-[11px] sm:text-xs text-slate-700 leading-snug">
            No visitor activity yet for <strong>{selectedBranch ? selectedBranch.name : exchange.name}</strong> ({rangeLabel}). Counts update live from the Xamate app.
          </p>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Daily Activity Bar Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-extrabold text-[#0E2566]">
                Daily Visitor Activity ({rangeLabel})
              </h4>
              <p className="text-[11px] text-slate-500">
                Comparison of Rate Views, WhatsApp Clicks, and Location Clicks
              </p>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="rateViews" name="Rate Views" fill="#0E2566" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="whatsappClicks" name="WhatsApp Clicks" fill="#1FA36B" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="locationClicks" name="Location Clicks" fill="#1B3FA0" radius={[5, 5, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Breakdown Donut */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col">
          <h4 className="text-sm font-extrabold text-[#0E2566]">Action Breakdown</h4>
          <p className="text-[11px] text-slate-500">
            Share of WhatsApp & Location actions
          </p>

          {pieData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center space-y-2">
              <div className="w-24 h-24 rounded-full border-8 border-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">
                0%
              </div>
              <p className="text-xs text-slate-500">Waiting for visitor activity</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {pieData.map(entry => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {pieData.map(item => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Branch Comparison (visible when viewing All Branches) */}
      {!selectedBranch && branchRows.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-extrabold text-[#0E2566] flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[#1B3FA0]" />
                Branch Performance Comparison
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Tap any branch to inspect its individual report and charts
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-b border-slate-100">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchRows} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="branchName"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="rateViews" name="Rate Views" fill="#0E2566" radius={[5, 5, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="whatsappClicks" name="WhatsApp" fill="#1FA36B" radius={[5, 5, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="locationClicks" name="Location" fill="#1B3FA0" radius={[5, 5, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Rate Views</th>
                  <th className="px-4 py-3 text-right">WhatsApp</th>
                  <th className="px-4 py-3 text-right">Location</th>
                  <th className="px-4 py-3 text-right">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {branchRows.map(row => (
                  <tr
                    key={row.branchId}
                    onClick={() => {
                      if (onSelectBranch && row.branchId !== 'all') onSelectBranch(row.branchId);
                    }}
                    className={`${
                      onSelectBranch && row.branchId !== 'all'
                        ? 'hover:bg-blue-50/60 cursor-pointer'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-[#0E2566]">{row.branchName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          row.type === 'Main Office'
                            ? 'bg-[#0E2566] text-white'
                            : 'bg-blue-50 text-[#1B3FA0]'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{row.rateViews}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#1FA36B] tabular-nums">{row.whatsappClicks}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#1B3FA0] tabular-nums">{row.locationClicks}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {row.engagementRate.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daily Traffic Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100">
          <h4 className="text-sm font-extrabold text-[#0E2566]">
            Daily Visitor Log ({rangeLabel})
          </h4>
        </div>

        {dailySeries.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No daily records for this period.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Rate Views</th>
                  <th className="px-4 py-3 text-right">WhatsApp Clicks</th>
                  <th className="px-4 py-3 text-right">Location Clicks</th>
                  <th className="px-4 py-3 text-right">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...dailySeries].reverse().map(pt => {
                  const actions = pt.whatsappClicks + pt.locationClicks;
                  const eng = pt.rateViews > 0 ? (actions / pt.rateViews) * 100 : 0;
                  return (
                    <tr key={pt.date} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                        {pt.date}
                        {pt.date === todayIso && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-50 text-[#1FA36B] text-[9px] font-extrabold uppercase">
                            Today
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-[#0E2566] tabular-nums">
                        {pt.rateViews}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-[#1FA36B] tabular-nums">
                        {pt.whatsappClicks}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-[#1B3FA0] tabular-nums">
                        {pt.locationClicks}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-600 tabular-nums">
                        {eng.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

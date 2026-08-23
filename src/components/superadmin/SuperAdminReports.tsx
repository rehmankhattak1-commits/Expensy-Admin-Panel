import React from 'react';
import { useApp } from '../../context/AppContext';
import { BarChart3, Download, TrendingUp, Eye, Share2, FileText, CheckCircle2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export const SuperAdminReports: React.FC = () => {
  const { merchants, stores, branches, flyers, payments, addToast } = useApp();

  const totalViews = flyers.reduce((acc, f) => acc + f.viewsCount, 0);
  const totalShares = flyers.reduce((acc, f) => acc + f.sharesCount, 0);

  const activityData = [
    { month: 'Jan', Flyers: 12, Revenue: 3500 },
    { month: 'Feb', Flyers: 24, Revenue: 4200 },
    { month: 'Mar', Flyers: 38, Revenue: 5100 },
    { month: 'Apr', Flyers: 52, Revenue: 5800 },
    { month: 'May', Flyers: 70, Revenue: 7200 },
    { month: 'Jun', Flyers: 95, Revenue: 8900 },
    { month: 'Jul', Flyers: 130, Revenue: 11200 },
    { month: 'Aug', Flyers: 180, Revenue: 14500 }
  ];

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Merchant ID,Business Name,Owner,Plan,Stores,Branches,Flyers,Paid,Due,Status\n';

    merchants.forEach(m => {
      const mStores = stores.filter(s => s.merchantId === m.id).length;
      const mBranches = branches.filter(b => b.merchantId === m.id).length;
      const mFlyers = flyers.filter(f => f.merchantId === m.id).length;
      csvContent += `${m.id},"${m.businessName}","${m.ownerName}",${m.subscriptionPlan},${mStores},${mBranches},${mFlyers},${m.paidAmount},${m.dueAmount},${m.status}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Expensy_Platform_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Platform CSV Report generated and downloaded!');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#4285F4]" />
            Platform Analytics & Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin Portal: High level platform performance, flyer reach, and business activity reports.
          </p>
        </div>
        <button
          id="btn-export-csv"
          onClick={handleExportCSV}
          className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export CSV Report
        </button>
      </div>

      {/* Engagement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-[#4285F4] rounded-xl">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Total Flyer Views</span>
            <div className="text-2xl font-extrabold text-slate-900">{totalViews.toLocaleString()}</div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Total Flyer Shares</span>
            <div className="text-2xl font-extrabold text-slate-900">{totalShares.toLocaleString()}</div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Monthly Growth Rate</span>
            <div className="text-2xl font-extrabold text-emerald-700">+24.8%</div>
          </div>
        </div>
      </div>

      {/* Growth Trend Chart */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Flyer Uploads & Platform Revenue Trajectory</h3>
            <p className="text-xs text-slate-500">Cumulative performance over 2026</p>
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff' }}
              />
              <Line type="monotone" dataKey="Flyers" stroke="#4285F4" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Revenue" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Receipt, Download, FileText, DollarSign, CheckCircle2 } from 'lucide-react';
import { formatMoney } from '../../utils/geoCurrency';

export const MerchantPaymentsView: React.FC = () => {
  const { activeMerchant, payments, settings, addToast } = useApp();

  if (!activeMerchant) return null;

  const myPayments = payments.filter(p => p.merchantId === activeMerchant.id);
  const totalPaid = myPayments.filter(p => p.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);

  const handleDownloadInvoice = (invNum: string) => {
    addToast('success', `Simulated invoice receipt download for ${invNum}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-[#1E62EC]" />
            Billing Statements & Payments
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Merchant Responsibility: Track your store's billing history, payment receipts, and download official invoices.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
        {/* Table Top Header with Stats */}
        <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-[#1E62EC] rounded-2xl border border-blue-200/60">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Payment Transactions Ledger</h3>
              <p className="text-xs text-slate-500 font-medium">Verified historical settlement records</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center gap-1.5 shadow-2xs">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-black text-emerald-800">Total Settled: {formatMoney(totalPaid, settings.currencySymbol)}</span>
            </div>
            <span className="text-xs font-black text-slate-700 bg-slate-100 px-3 py-1.5 rounded-2xl border border-slate-200 shadow-2xs">
              {myPayments.length} Receipts
            </span>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-300 border-b border-slate-800 text-[10px] font-black uppercase tracking-wider">
                <th className="p-4 pl-6">Invoice #</th>
                <th className="p-4">Payment Date</th>
                <th className="p-4">Method</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Invoice Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400 font-bold">
                    No payment history recorded yet for this merchant account.
                  </td>
                </tr>
              ) : (
                myPayments.map(p => (
                  <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-4 pl-6">
                      <span className="font-mono text-xs font-black text-[#1E62EC] bg-blue-50/80 px-2.5 py-1 rounded-lg border border-blue-200/80 inline-block shadow-2xs">
                        {p.invoiceNumber}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700 font-bold">{p.paymentDate}</td>
                    <td className="p-4 text-slate-700 font-extrabold">
                      <span className="px-2.5 py-1 bg-slate-100 border border-slate-200/80 rounded-lg text-[11px]">
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-black text-emerald-600 text-sm">{formatMoney(p.amount, settings.currencySymbol)}</td>
                    <td className="p-4">
                      <StatusBadge status={p.status} size="sm" />
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <button
                        id={`btn-dl-inv-${p.id}`}
                        onClick={() => handleDownloadInvoice(p.invoiceNumber)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-[#1E62EC] hover:text-white text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ml-auto shadow-2xs cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Invoice PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


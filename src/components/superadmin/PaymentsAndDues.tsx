import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentRecord, ConcernReport, Merchant, Branch } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { 
  DollarSign, 
  Receipt, 
  PlusCircle, 
  BellRing, 
  CheckCircle2, 
  Search, 
  Building2, 
  MapPin, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Calendar, 
  FileText, 
  AlertTriangle,
  Clock,
  ShieldAlert,
  Sliders,
  Filter,
  CheckCircle,
  Activity,
  User,
  Plus
} from 'lucide-react';

export const PaymentsAndDues: React.FC = () => {
  const { 
    merchants, 
    branches, 
    payments, 
    concernReports, 
    recordPayment, 
    addConcernReport,
    updateConcernReportStatus,
    addToast 
  } = useApp();

  // Active filter states
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(merchants[0]?.id || '');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  
  // Active sub-tab state
  const [activeSubTab, setActiveSubTab] = useState<'dues' | 'payments' | 'ledger' | 'concerns'>('dues');

  // Record Payment Modal State
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [recordAmount, setRecordAmount] = useState<number>(129);
  const [recordPaymentMethod, setRecordPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Bank Transfer');
  const [recordInvoiceNumber, setRecordInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-4)}`);
  const [recordNotes, setRecordNotes] = useState('Subscription fee settlement');
  const [recordBranchId, setRecordBranchId] = useState<string>('all');

  // New Concern Report Modal State
  const [isConcernModalOpen, setIsConcernModalOpen] = useState(false);
  const [concernTitle, setConcernTitle] = useState('');
  const [concernDescription, setConcernDescription] = useState('');
  const [concernCategory, setConcernCategory] = useState<ConcernReport['category']>('Technical');
  const [concernPriority, setConcernPriority] = useState<ConcernReport['priority']>('High');
  const [concernBranchId, setConcernBranchId] = useState<string>('');

  // Find selected active entities
  const activeMerchant = useMemo(() => {
    return merchants.find(m => m.id === selectedMerchantId) || merchants[0];
  }, [merchants, selectedMerchantId]);

  const activeBranch = useMemo(() => {
    if (selectedBranchId === 'all') return null;
    return branches.find(b => b.id === selectedBranchId) || null;
  }, [branches, selectedBranchId]);

  // Dynamically filter branches for the dropdown based on selected supermarket
  const availableBranches = useMemo(() => {
    if (!selectedMerchantId) return [];
    return branches.filter(b => b.merchantId === selectedMerchantId);
  }, [branches, selectedMerchantId]);

  // Total collected & dues for the selected branch / supermarket context
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchMerchant = p.merchantId === selectedMerchantId;
      if (!matchMerchant) return false;
      if (selectedBranchId === 'all') return true;
      return p.branchId === selectedBranchId;
    });
  }, [payments, selectedMerchantId, selectedBranchId]);

  const filteredConcernReports = useMemo(() => {
    return concernReports.filter(r => {
      const matchMerchant = r.merchantId === selectedMerchantId;
      if (!matchMerchant) return false;
      if (selectedBranchId === 'all') return true;
      return r.branchId === selectedBranchId;
    });
  }, [concernReports, selectedMerchantId, selectedBranchId]);

  const contextDues = useMemo(() => {
    if (!activeMerchant) return 0;
    if (selectedBranchId === 'all') {
      return activeMerchant.dueAmount;
    } else {
      // Branch-level allocation or specific branch dues
      // If a specific branch is selected, show an allocated proportion of total dues
      // In a real system, subscription plans might be billed per branch.
      // Let's allocate evenly across branches, or display the supermarket dues associated with this branch.
      const branchCount = availableBranches.length || 1;
      return Math.round((activeMerchant.dueAmount / branchCount) * 100) / 100;
    }
  }, [activeMerchant, selectedBranchId, availableBranches]);

  const contextCollected = useMemo(() => {
    return filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  }, [filteredPayments]);

  // Generate chronological ledger entries
  const ledgerEntries = useMemo(() => {
    if (!activeMerchant) return [];

    const entries: Array<{
      id: string;
      date: string;
      description: string;
      type: 'debit' | 'credit';
      amount: number;
      branchName?: string;
    }> = [];

    // Add subscription billing entries (Debits)
    const planPrice = activeMerchant.subscriptionPlan === 'Enterprise' ? 299 : activeMerchant.subscriptionPlan === 'Professional' ? 129 : 49;
    const startDate = new Date(activeMerchant.subscriptionStart);
    const currentDate = new Date();
    let billDate = new Date(startDate);
    let monthCount = 0;
    
    // Distribute monthly fees
    while (billDate <= currentDate && monthCount < 12) {
      const dateStr = billDate.toISOString().split('T')[0];
      
      // If we filtered for a specific branch, we only show its allocated share of monthly fees
      const billingAmount = selectedBranchId === 'all' 
        ? planPrice 
        : Math.round((planPrice / (availableBranches.length || 1)) * 100) / 100;

      entries.push({
        id: `bill_${activeMerchant.id}_${monthCount}`,
        date: dateStr,
        description: `${activeMerchant.subscriptionPlan} Subscription Fee Cycle #${monthCount + 1}`,
        type: 'debit',
        amount: billingAmount,
        branchName: selectedBranchId !== 'all' ? activeBranch?.name : undefined
      });
      billDate.setMonth(billDate.getMonth() + 1);
      monthCount++;
    }

    // Add payment entries (Credits)
    filteredPayments.forEach(p => {
      entries.push({
        id: p.id,
        date: p.paymentDate,
        description: `Payment Settlement - Invoice #${p.invoiceNumber}`,
        type: 'credit',
        amount: p.amount,
        branchName: p.branchName
      });
    });

    // Sort by date descending
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [activeMerchant, filteredPayments, selectedBranchId, availableBranches, activeBranch]);

  // Handle Record Payment submission
  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchant) return;

    // Resolve branch details if specified
    let targetBranchName = 'General Account';
    if (recordBranchId !== 'all') {
      const br = branches.find(b => b.id === recordBranchId);
      if (br) {
        targetBranchName = br.name;
      }
    }

    recordPayment({
      merchantId: activeMerchant.id,
      merchantName: activeMerchant.businessName,
      branchId: recordBranchId === 'all' ? undefined : recordBranchId,
      branchName: targetBranchName,
      amount: Number(recordAmount),
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: recordPaymentMethod,
      invoiceNumber: recordInvoiceNumber,
      status: 'Completed',
      notes: recordNotes
    });

    setIsRecordModalOpen(false);
    // Reset modal fields
    setRecordAmount(129);
    setRecordInvoiceNumber(`INV-${Date.now().toString().slice(-4)}`);
    setRecordNotes('Subscription fee settlement');
    setRecordBranchId('all');
  };

  // Handle File New Concern submission
  const handleConcernSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchant) return;

    const targetBranch = branches.find(b => b.id === concernBranchId);
    if (!targetBranch) {
      addToast('error', 'Please select a valid branch for this concern.');
      return;
    }

    addConcernReport({
      merchantId: activeMerchant.id,
      merchantName: activeMerchant.businessName,
      branchId: targetBranch.id,
      branchName: targetBranch.name,
      title: concernTitle,
      description: concernDescription,
      category: concernCategory,
      priority: concernPriority,
      status: 'Open'
    });

    setIsConcernModalOpen(false);
    // Reset fields
    setConcernTitle('');
    setConcernDescription('');
    setConcernCategory('Technical');
    setConcernPriority('High');
  };

  const handleSendReminder = (merchantName: string, dueAmount: number) => {
    const contextStr = activeBranch ? `for branch "${activeBranch.name}"` : '';
    addToast('warning', `Sent payment reminder to ${merchantName} ${contextStr} for $${dueAmount}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-[#1E62EC]" />
            Payments & Dues Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin Portal: Manage supermarket group billing accounts, branch-level payment distribution, and technical concerns.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="btn-open-record-payment"
            onClick={() => {
              setRecordBranchId(selectedBranchId === 'all' ? 'all' : selectedBranchId);
              setIsRecordModalOpen(true);
            }}
            className="px-4 py-2 bg-[#1E62EC] hover:bg-[#154ec5] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      {/* FILTER PANEL: Supermarket and Branch selection */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E3A8A] uppercase tracking-wider">
          <Sliders className="w-4 h-4 text-indigo-600" />
          Filter Context Selection
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Supermarket Brand
            </label>
            <select
              id="ledger-supermarket-dropdown"
              value={selectedMerchantId}
              onChange={e => {
                setSelectedMerchantId(e.target.value);
                setSelectedBranchId('all'); // Reset branch when supermarket changes
              }}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent bg-slate-50 font-semibold text-slate-800"
            >
              {merchants.map(m => (
                <option key={m.id} value={m.id}>
                  {m.businessName} ({m.subscriptionPlan} Plan)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Branch Location
            </label>
            <select
              id="ledger-branch-dropdown"
              value={selectedBranchId}
              onChange={e => setSelectedBranchId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent bg-slate-50 font-semibold text-slate-800"
            >
              <option value="all">All Branches (General Account View)</option>
              {availableBranches.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.city})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Filter Context Visualizer Bar (Required to keep context clear at all times) */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <span className="text-[10px] uppercase font-extrabold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md">
              Active Context
            </span>
            <span className="font-bold text-slate-900">{activeMerchant?.businessName}</span>
            <span className="text-slate-400">•</span>
            <span className="font-semibold text-indigo-600">
              {selectedBranchId === 'all' ? 'All Branches Combined' : activeBranch?.name}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium italic">
            All records, payments, and concerns are mapped to this context.
          </div>
        </div>
      </div>

      {/* Dynamic Metric Cards based on Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">Context Collected Payments</span>
            <div className="text-xl font-black text-emerald-950 mt-0.5">${contextCollected.toLocaleString()}</div>
            <p className="text-[10px] text-emerald-700 mt-1 font-medium">
              {selectedBranchId === 'all' ? 'Total brand collection' : 'Single branch portion'}
            </p>
          </div>
          <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider">Context Outstanding Dues</span>
            <div className="text-xl font-black text-amber-950 mt-0.5">${contextDues.toLocaleString()}</div>
            <p className="text-[10px] text-amber-700 mt-1 font-medium">
              {selectedBranchId === 'all' ? 'Total pending amount' : 'Branch share allocation'}
            </p>
          </div>
          <div className="p-2.5 bg-amber-600 text-white rounded-xl shadow-xs">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-purple-800 uppercase tracking-wider">Active Concern Incidents</span>
            <div className="text-xl font-black text-purple-950 mt-0.5">
              {filteredConcernReports.filter(r => r.status !== 'Resolved').length} Active
            </div>
            <p className="text-[10px] text-purple-700 mt-1 font-medium">
              {filteredConcernReports.length} total tickets logged
            </p>
          </div>
          <div className="p-2.5 bg-purple-600 text-white rounded-xl shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="border-b border-slate-200 flex gap-2 overflow-x-auto pb-0.5">
        <button
          onClick={() => setActiveSubTab('dues')}
          className={`px-4 py-2 border-b-2 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'dues'
              ? 'border-[#1E62EC] text-[#1E62EC]'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Dues & Reminders
        </button>
        <button
          onClick={() => setActiveSubTab('payments')}
          className={`px-4 py-2 border-b-2 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'payments'
              ? 'border-[#1E62EC] text-[#1E62EC]'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Payments History
        </button>
        <button
          onClick={() => setActiveSubTab('ledger')}
          className={`px-4 py-2 border-b-2 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'ledger'
              ? 'border-[#1E62EC] text-[#1E62EC]'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Activity className="w-4 h-4" />
          Account Ledger Log
        </button>
        <button
          onClick={() => setActiveSubTab('concerns')}
          className={`px-4 py-2 border-b-2 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'concerns'
              ? 'border-[#1E62EC] text-[#1E62EC]'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Concern Reports
        </button>
      </div>

      {/* ACTIVE SUB-TAB VIEWPORT */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        
        {/* TAB 1: Dues & Reminders */}
        {activeSubTab === 'dues' && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase text-[#1E3A8A] tracking-wider">
                Outstanding Subscription Billing for: {activeMerchant?.businessName}
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                {selectedBranchId === 'all' ? 'Store-Wide View' : 'Single Branch Breakdown'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/20 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="p-4">Billing Scope</th>
                    <th className="p-4">Subscription Plan</th>
                    <th className="p-4">Billing Validity</th>
                    <th className="p-4">Paid to Date</th>
                    <th className="p-4">Outstanding Due</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Reminder Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!activeMerchant || (selectedBranchId !== 'all' && contextDues === 0) ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                        All clear! No outstanding dues recorded for this active branch filter context.
                      </td>
                    </tr>
                  ) : (
                    <tr className="hover:bg-amber-50/10 transition-colors">
                      <td className="p-4 font-bold text-slate-900">
                        {selectedBranchId === 'all' ? (
                          <div className="flex items-center gap-2">
                            <img src={activeMerchant.logo} alt="" className="w-6 h-6 rounded-md object-cover border border-slate-200" />
                            <div>
                              <div>{activeMerchant.businessName} (General)</div>
                              <div className="text-[10px] text-slate-400 font-normal">Supermarket Headquarters</div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-indigo-50 text-indigo-600 rounded-md flex items-center justify-center font-bold text-[10px] border border-indigo-100">
                              BR
                            </div>
                            <div>
                              <div>{activeBranch?.name}</div>
                              <div className="text-[10px] text-slate-400 font-normal">{activeBranch?.city} • {activeBranch?.address}</div>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg font-extrabold text-[10px] border border-blue-100">
                          {activeMerchant.subscriptionPlan}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">
                        {activeMerchant.subscriptionStart} to {activeMerchant.subscriptionEnd}
                      </td>
                      <td className="p-4 text-slate-700 font-semibold">
                        ${selectedBranchId === 'all' ? activeMerchant.paidAmount : Math.round((activeMerchant.paidAmount / (availableBranches.length || 1)) * 100) / 100}
                      </td>
                      <td className="p-4 font-extrabold text-amber-700 text-sm">
                        ${contextDues}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={contextDues > 0 ? 'Due' : 'Paid'} size="sm" />
                      </td>
                      <td className="p-4 text-right">
                        <button
                          id="btn-send-context-reminder"
                          onClick={() => handleSendReminder(activeMerchant.businessName, contextDues)}
                          disabled={contextDues === 0}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1.5 ${
                            contextDues > 0 
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 cursor-pointer' 
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <BellRing className="w-3.5 h-3.5" />
                          Remind Store Owner
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Payments History */}
        {activeSubTab === 'payments' && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase text-[#1E3A8A] tracking-wider">
                Recorded Transactions for: {activeMerchant?.businessName}
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Showing {filteredPayments.length} of {payments.filter(p => p.merchantId === selectedMerchantId).length} Group Transactions
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/20 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="p-4">Invoice #</th>
                    <th className="p-4">Brand (Supermarket)</th>
                    <th className="p-4">Branch Mapped</th>
                    <th className="p-4">Payment Date</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                        No payments found for this branch filter context. Select "All Branches" or record a new branch payment.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map(p => (
                      <tr key={p.id} className="hover:bg-blue-50/10 transition-colors font-medium">
                        <td className="p-4 font-mono font-bold text-blue-600">{p.invoiceNumber}</td>
                        <td className="p-4 font-bold text-slate-900">{p.merchantName}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-semibold border border-slate-200/50">
                            {p.branchName || 'General Account'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600">{p.paymentDate}</td>
                        <td className="p-4 text-slate-600">{p.paymentMethod}</td>
                        <td className="p-4 font-bold text-emerald-600">${p.amount}</td>
                        <td className="p-4">
                          <StatusBadge status={p.status} size="sm" />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Unified Account Ledger */}
        {activeSubTab === 'ledger' && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xs font-extrabold uppercase text-[#1E3A8A] tracking-wider">
                Chronological Subscription & Billing Ledger: {activeMerchant?.businessName}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 font-semibold">
                This log tracks all system debits (subscription cycles) and credits (manual settlements) mapped to the selected filter context.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/20 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="p-4">Date</th>
                    <th className="p-4">Transaction Details / Description</th>
                    <th className="p-4">Branch Scope</th>
                    <th className="p-4">Type</th>
                    <th className="p-4 text-right">Debit (-)</th>
                    <th className="p-4 text-right">Credit (+)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {ledgerEntries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No ledger transactions found for this context.
                      </td>
                    </tr>
                  ) : (
                    ledgerEntries.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 font-semibold text-slate-600 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {entry.date}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {entry.description}
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200/50">
                            {entry.branchName || 'All Branches'}
                          </span>
                        </td>
                        <td className="p-4">
                          {entry.type === 'debit' ? (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[9px] uppercase font-black rounded border border-rose-100">
                              System Bill
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] uppercase font-black rounded border border-emerald-100">
                              Settlement
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right font-extrabold text-rose-600 text-xs">
                          {entry.type === 'debit' ? `-$${entry.amount}` : '—'}
                        </td>
                        <td className="p-4 text-right font-extrabold text-emerald-600 text-xs">
                          {entry.type === 'credit' ? `+$${entry.amount}` : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Concern Reports (Detailed ticket logging for branch-level issues) */}
        {activeSubTab === 'concerns' && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold uppercase text-[#1E3A8A] tracking-wider">
                  Technical & Billing Concern Reports Mapped to: {activeMerchant?.businessName}
                </h3>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Showing branch-level incidents and reported supermarket group conflicts.
                </p>
              </div>
              <button
                id="btn-report-new-concern"
                onClick={() => {
                  if (availableBranches.length === 0) {
                    addToast('error', 'This brand must have at least one branch to log a branch-level concern.');
                    return;
                  }
                  setConcernBranchId(availableBranches[0]?.id || '');
                  setIsConcernModalOpen(true);
                }}
                className="px-2.5 py-1.5 bg-purple-100 text-purple-950 font-bold hover:bg-purple-200 rounded-lg text-[11px] flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-purple-700" />
                Report Incident
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/20 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="p-4">Report Details</th>
                    <th className="p-4">Supermarket Brand</th>
                    <th className="p-4">Branch Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredConcernReports.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                        No active concern reports filed for this filter context.
                      </td>
                    </tr>
                  ) : (
                    filteredConcernReports.map(report => (
                      <tr key={report.id} className="hover:bg-purple-50/5 transition-colors font-medium">
                        <td className="p-4 space-y-1 max-w-sm">
                          <div className="font-bold text-slate-800">{report.title}</div>
                          <div className="text-[10px] text-slate-500 leading-relaxed font-normal">{report.description}</div>
                          <div className="text-[9px] text-slate-400 font-mono">ID: {report.id} • Filed: {report.reportedDate}</div>
                        </td>
                        <td className="p-4 text-slate-800 font-bold">
                          {report.merchantName}
                        </td>
                        <td className="p-4 font-semibold text-slate-700 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {report.branchName}
                        </td>
                        <td className="p-4 text-slate-600">
                          <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-semibold border border-slate-200">
                            {report.category}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black border ${
                            report.priority === 'High' 
                              ? 'bg-rose-50 text-rose-700 border-rose-100' 
                              : report.priority === 'Medium'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-slate-50 text-slate-700 border-slate-100'
                          }`}>
                            {report.priority}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            report.status === 'Resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : report.status === 'In Progress'
                              ? 'bg-blue-100 text-[#1E62EC]'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-1.5">
                          {report.status !== 'Resolved' && (
                            <button
                              id={`btn-resolve-concern-${report.id}`}
                              onClick={() => updateConcernReportStatus(report.id, 'Resolved')}
                              className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-lg text-[10px] font-bold transition-all"
                            >
                              Resolve
                            </button>
                          )}
                          {report.status === 'Open' && (
                            <button
                              id={`btn-progress-concern-${report.id}`}
                              onClick={() => updateConcernReportStatus(report.id, 'In Progress')}
                              className="px-2.5 py-1 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-lg text-[10px] font-bold transition-all"
                            >
                              Under Review
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: RECORD PAYMENT WITH DYNAMIC SUPERMARKET AND BRANCH SELECTORS */}
      {isRecordModalOpen && (
        <Modal
          isOpen={isRecordModalOpen}
          onClose={() => setIsRecordModalOpen(false)}
          title="Record Merchant Payment"
          subtitle="Add manual branch or group subscription settlement"
          maxWidth="md"
        >
          <form onSubmit={handleRecordSubmit} className="space-y-4 text-xs">
            {/* Visual Header displaying the Selected Context for clarity */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-1">
              <span className="text-[9px] uppercase font-bold text-[#1E62EC] block">Supermarket Group</span>
              <div className="text-sm font-black text-slate-800">{activeMerchant?.businessName}</div>
              <div className="text-[10px] text-slate-500 font-medium">
                Billing Plan: <span className="font-bold text-[#1E62EC]">{activeMerchant?.subscriptionPlan}</span> • Total Outstanding Group Due: <span className="font-extrabold text-amber-600">${activeMerchant?.dueAmount}</span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Supermarket</label>
              <select
                id="modal-select-supermarket"
                value={selectedMerchantId}
                onChange={e => {
                  setSelectedMerchantId(e.target.value);
                  setRecordBranchId('all'); // default to all branches for the recorded payment
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] font-semibold text-slate-800"
              >
                {merchants.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.businessName} (Outstanding: ${m.dueAmount})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Branch Location <span className="text-rose-500">*</span>
              </label>
              <select
                id="modal-select-branch"
                value={recordBranchId}
                onChange={e => setRecordBranchId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] font-semibold text-slate-800"
              >
                <option value="all">General Account / All Branches</option>
                {availableBranches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">Associate this receipt to a specific physical outlet or headquarters account.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Amount ($) <span className="text-rose-500">*</span></label>
                <input
                  id="modal-input-amount"
                  type="number"
                  required
                  min={1}
                  value={recordAmount}
                  onChange={e => setRecordAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  id="modal-select-method"
                  value={recordPaymentMethod}
                  onChange={e => setRecordPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] font-semibold text-slate-800"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Stripe">Stripe</option>
                  <option value="Cash">Cash</option>
                  <option value="PayPal">PayPal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Invoice / Receipt Reference Number</label>
                <input
                  id="modal-input-invoice"
                  type="text"
                  required
                  value={recordInvoiceNumber}
                  onChange={e => setRecordInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] font-mono text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Internal Ledger Notes</label>
              <textarea
                id="modal-textarea-notes"
                rows={3}
                placeholder="Details of bank reference number, check date or transaction proof..."
                value={recordNotes}
                onChange={e => setRecordNotes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] text-slate-800"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                id="btn-close-record-payment"
                onClick={() => setIsRecordModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-payment-modal"
                className="px-5 py-2 bg-[#1E62EC] hover:bg-[#154ec5] text-white rounded-xl font-black shadow-md"
              >
                Submit Payment Receipt
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 2: REPORT NEW CONCERN */}
      {isConcernModalOpen && (
        <Modal
          isOpen={isConcernModalOpen}
          onClose={() => setIsConcernModalOpen(false)}
          title="File Branch-Level Support Ticket"
          subtitle="Log a system concern, invoice conflict or platform incident"
          maxWidth="md"
        >
          <form onSubmit={handleConcernSubmit} className="space-y-4 text-xs">
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 space-y-1">
              <span className="text-[9px] uppercase font-bold text-purple-700 block">Brand Focus</span>
              <div className="text-sm font-black text-slate-800">{activeMerchant?.businessName}</div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Target Branch <span className="text-rose-500">*</span>
              </label>
              <select
                id="modal-concern-branch"
                value={concernBranchId}
                onChange={e => setConcernBranchId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-semibold text-slate-800"
              >
                {availableBranches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Concern Title <span className="text-rose-500">*</span></label>
              <input
                id="modal-concern-title"
                type="text"
                required
                placeholder="e.g. Printer integration broken on tablet POS"
                value={concernTitle}
                onChange={e => setConcernTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-semibold text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Incident Category</label>
                <select
                  id="modal-concern-category"
                  value={concernCategory}
                  onChange={e => setConcernCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-semibold text-slate-800"
                >
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Integration">Integration</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Priority SLA</label>
                <select
                  id="modal-concern-priority"
                  value={concernPriority}
                  onChange={e => setConcernPriority(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 font-semibold text-slate-800"
                >
                  <option value="Low">Low (SLA 72 Hours)</option>
                  <option value="Medium">Medium (SLA 24 Hours)</option>
                  <option value="High">High (SLA 4 Hours)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Detailed Description <span className="text-rose-500">*</span></label>
              <textarea
                id="modal-concern-description"
                rows={4}
                required
                placeholder="Please describe steps to reproduce the error or details of the billing dispute..."
                value={concernDescription}
                onChange={e => setConcernDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 text-slate-800"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                id="btn-close-concern-modal"
                onClick={() => setIsConcernModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-concern-modal"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black shadow-md"
              >
                Log Concern Incident
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

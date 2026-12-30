import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Coupon } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Ticket, Plus, Edit3, Trash2, Calendar, Check, Clock } from 'lucide-react';
import { getFlyerExpiryStatus } from '../../utils/flyerUtils';
import { formatMoney } from '../../utils/geoCurrency';

export const CouponsManager: React.FC = () => {
  const {
    activeMerchant,
    branches,
    coupons,
    settings,
    addCoupon,
    updateCoupon,
    deleteCoupon
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  if (!activeMerchant) return null;

  const myBranches = branches.filter(b => b.merchantId === activeMerchant.id);
  const myCoupons = coupons.filter(c => c.merchantId === activeMerchant.id);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState<number>(20);
  const [minPurchaseAmount, setMinPurchaseAmount] = useState<number>(50);
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<number | undefined>(30);
  const [validFrom, setValidFrom] = useState('2026-08-01');
  const [validUntil, setValidUntil] = useState('2026-09-01');
  const [usageLimit, setUsageLimit] = useState<number>(500);
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);

  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setCode('PROMO' + Math.floor(100 + Math.random() * 900));
    setTitle('');
    setDiscountType('percentage');
    setDiscountValue(20);
    setMinPurchaseAmount(50);
    setMaxDiscountAmount(30);
    setValidFrom(new Date().toISOString().split('T')[0]);
    const defaultExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setValidUntil(`${defaultExpiry}T23:59`);
    setUsageLimit(500);
    setSelectedBranchIds(myBranches.map(b => b.id));
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setTitle(c.title);
    setDiscountType(c.discountType);
    setDiscountValue(c.discountValue);
    setMinPurchaseAmount(c.minPurchaseAmount);
    setMaxDiscountAmount(c.maxDiscountAmount);
    setValidFrom(c.validFrom);
    setValidUntil(c.validUntil);
    setUsageLimit(c.usageLimit);
    setSelectedBranchIds(c.branchIds);
    setIsModalOpen(true);
  };

  const handleToggleBranchSelect = (bId: string) => {
    if (selectedBranchIds.includes(bId)) {
      setSelectedBranchIds(prev => prev.filter(id => id !== bId));
    } else {
      setSelectedBranchIds(prev => [...prev, bId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !title) return;

    if (editingCoupon) {
      updateCoupon(editingCoupon.id, {
        code: code.toUpperCase(),
        title,
        discountType,
        discountValue: Number(discountValue),
        minPurchaseAmount: Number(minPurchaseAmount),
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : undefined,
        validFrom,
        validUntil,
        usageLimit: Number(usageLimit),
        branchIds: selectedBranchIds
      });
    } else {
      addCoupon({
        merchantId: activeMerchant.id,
        code: code.toUpperCase(),
        title,
        discountType,
        discountValue: Number(discountValue),
        minPurchaseAmount: Number(minPurchaseAmount),
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : undefined,
        validFrom,
        validUntil,
        usageLimit: Number(usageLimit),
        branchIds: selectedBranchIds,
        status: 'active'
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Ticket className="w-5 h-5 sm:w-6 sm:h-6 text-[#4285F4] shrink-0" />
            <span>Promo Coupons & Vouchers</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Create trackable coupon codes linked to store flyers or branch visits.
          </p>
        </div>
        <button
          id="btn-add-coupon-trigger"
          onClick={handleOpenAdd}
          className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Coupon
        </button>
      </div>

      {/* Auto-Deletion Policy Notice Banner */}
      <div className="p-3.5 px-4 bg-blue-50/70 rounded-2xl border border-blue-200/80 text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
          <span className="font-medium">
            <strong className="font-bold text-[#2563EB]">Automated Coupon Cleanup:</strong> Every coupon is automatically removed <strong>5 hours</strong> after reaching its expiry date and time.
          </span>
        </div>
        <span className="px-2.5 py-0.5 bg-blue-100 text-[#2563EB] text-[10px] font-bold rounded-md flex-shrink-0 self-start sm:self-auto whitespace-nowrap">
          5h Auto-Delete
        </span>
      </div>

      {/* Coupon Cards - Reduced Width & Voucher Ticket Styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {myCoupons.length === 0 ? (
          <div className="col-span-full p-10 text-center bg-white rounded-3xl border border-slate-200/90 shadow-sm">
            <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-black text-slate-800">No coupons created yet.</p>
          </div>
        ) : (
          myCoupons.map(c => {
            const expiryStatus = getFlyerExpiryStatus(c.validUntil);
            const displayUntil = c.validUntil.includes('T')
              ? c.validUntil.replace('T', ' ').slice(0, 16)
              : c.validUntil;
            return (
              <div key={c.id} className="bg-white rounded-3xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative overflow-hidden group">
                <div className="w-full h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 absolute top-0 left-0 right-0"></div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#2563EB] bg-blue-50/80 px-2.5 py-1 rounded-lg border border-blue-200/80 inline-flex items-center gap-1 shadow-2xs tracking-wider">
                        <Ticket className="w-3.5 h-3.5" />
                        {c.code}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{c.title}</h3>
                    </div>
                    <StatusBadge status={expiryStatus.isExpired ? 'expired' : c.status} size="sm" />
                  </div>

                  {expiryStatus.isPendingAutoDelete && (
                    <div className="px-2.5 py-1.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                      <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>{expiryStatus.countdownText}</span>
                    </div>
                  )}

                  <div className="p-3 bg-slate-50/80 border border-slate-100 rounded-2xl space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Discount Rate:</span>
                      <span className="font-bold text-emerald-700 text-xs bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                        {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatMoney(c.discountValue, settings.currencySymbol)} FIXED`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Min Order Value:</span>
                      <span className="font-bold text-slate-800">{formatMoney(c.minPurchaseAmount, settings.currencySymbol)}</span>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-200/60">
                      <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>Redeemed</span>
                        <span className="font-mono font-bold text-[#2563EB]">{c.timesUsed} / {c.usageLimit}</span>
                      </div>
                      <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[#2563EB] h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (c.timesUsed / c.usageLimit) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600 min-w-0 truncate">
                    <Calendar className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    <span className="truncate">{c.validFrom} – {displayUntil}</span>
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      id={`btn-edit-coupon-${c.id}`}
                      onClick={() => handleOpenEdit(c)}
                      className="p-1.5 text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Coupon"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-coupon-${c.id}`}
                      onClick={() => {
                        if (window.confirm(`Delete coupon "${c.code}"?`)) {
                          deleteCoupon(c.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Coupon"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
          subtitle="Configure promo code rules, discount amount, and validity"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Coupon Code *</label>
                <input
                  id="input-coupon-code"
                  type="text"
                  required
                  placeholder="e.g. HYPER50"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono uppercase font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Discount Type</label>
                <select
                  id="select-coupon-type"
                  value={discountType}
                  onChange={e => setDiscountType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Coupon Title *</label>
              <input
                id="input-coupon-title"
                type="text"
                required
                placeholder="e.g. 25% Off Fresh Meat & Seafood"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {discountType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                </label>
                <input
                  id="input-coupon-value"
                  type="number"
                  required
                  value={discountValue}
                  onChange={e => setDiscountValue(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Min Purchase ($)</label>
                <input
                  id="input-coupon-min"
                  type="number"
                  value={minPurchaseAmount}
                  onChange={e => setMinPurchaseAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Redemptions</label>
                <input
                  id="input-coupon-limit"
                  type="number"
                  value={usageLimit}
                  onChange={e => setUsageLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Valid From</label>
                <input
                  id="input-coupon-from"
                  type="date"
                  value={validFrom}
                  onChange={e => setValidFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-rose-700 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-rose-600" />
                  Valid Until (Expiry)
                </label>
                <input
                  id="input-coupon-until"
                  type="datetime-local"
                  value={validUntil.includes('T') ? validUntil.slice(0, 16) : `${validUntil}T23:59`}
                  onChange={e => setValidUntil(e.target.value)}
                  className="w-full px-3 py-2 border border-rose-200 focus:border-rose-500 bg-rose-50/20 rounded-xl font-medium text-slate-900"
                />
                <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-rose-500 shrink-0" />
                  Auto-deleted 5 hours after expiry date & time
                </p>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Valid Branches</label>
              <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                {myBranches.map(b => {
                  const isSel = selectedBranchIds.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleToggleBranchSelect(b.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                        isSel ? 'bg-[#4285F4] text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {isSel && <Check className="w-3 h-3" />}
                      {b.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                id="btn-cancel-coupon-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-coupon-modal"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-xs"
              >
                {editingCoupon ? 'Save Changes' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

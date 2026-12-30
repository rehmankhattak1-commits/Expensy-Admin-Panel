import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Branch } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { GitBranch, Plus, Edit3, Trash2, MapPin, Phone, Clock, User, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

export const BranchesManager: React.FC = () => {
  const {
    activeMerchant,
    stores,
    branches,
    categories,
    addBranch,
    updateBranch,
    deleteBranch
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  const myStores = stores.filter(s => s.merchantId === activeMerchant?.id);
  const myBranches = branches.filter(b => b.merchantId === activeMerchant?.id);

  const [storeId, setStoreId] = useState(myStores[0]?.id || '');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [managerName, setManagerName] = useState('');
  const [operatingHours, setOperatingHours] = useState('08:00 AM - 10:00 PM');

  const handleOpenAdd = () => {
    setEditingBranch(null);
    const firstStore = myStores[0];
    setStoreId(firstStore?.id || '');
    setName('');
    setCategory(firstStore?.category || categories[0]?.name || 'Supermarkets & Hypermarkets');
    setAddress('');
    setCity('Dubai');
    setPhone('');
    setManagerName('');
    setOperatingHours('08:00 AM - 10:00 PM');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: Branch) => {
    setEditingBranch(b);
    setStoreId(b.storeId);
    setName(b.name);
    const parentStore = myStores.find(s => s.id === b.storeId);
    setCategory(b.category || parentStore?.category || categories[0]?.name || 'Supermarkets & Hypermarkets');
    setAddress(b.address);
    setCity(b.city);
    setPhone(b.phone);
    setManagerName(b.managerName);
    setOperatingHours(b.operatingHours);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !storeId || !activeMerchant) return;

    if (editingBranch) {
      updateBranch(editingBranch.id, {
        storeId,
        name,
        category,
        address,
        city,
        phone,
        managerName,
        operatingHours
      });
    } else {
      addBranch({
        storeId,
        merchantId: activeMerchant.id,
        name,
        category,
        address,
        city,
        phone,
        managerName,
        operatingHours,
        status: 'active'
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GitBranch className="w-5 h-5 sm:w-6 sm:h-6 text-[#4285F4] shrink-0" />
            <span>Store Branches</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Add and manage physical or digital store branch locations.
          </p>
        </div>
        <button
          id="btn-add-branch-trigger"
          onClick={handleOpenAdd}
          className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Branch
        </button>
      </div>

      {/* Branches List Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 text-[#4285F4] rounded-xl">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-slate-900 text-base">Store Branch Locations</h2>
              <p className="text-xs text-slate-500 font-medium">Physical and digital branch outlets linked to your store entities</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
              {myBranches.length} {myBranches.length === 1 ? 'Location' : 'Locations'} Registered
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-300 border-b border-slate-800 text-[10px] font-black uppercase tracking-wider">
                <th className="p-4 pl-6">Branch Name</th>
                <th className="p-4">Linked Store</th>
                <th className="p-4">City & Address</th>
                <th className="p-4">Manager & Contact</th>
                <th className="p-4">Operating Hours</th>
                <th className="p-4">Approval Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myBranches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-slate-400 font-bold">
                    No branches added yet. Click "Add Branch" above to create your first store location.
                  </td>
                </tr>
              ) : (
                myBranches.map(b => {
                  const linkedStore = myStores.find(s => s.id === b.storeId);

                  return (
                    <tr key={b.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="p-4 pl-6 font-black text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-blue-50 text-[#4285F4] rounded-xl border border-blue-100/80 shrink-0">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-900">{b.name}</div>
                            <div className="text-[10px] font-extrabold text-blue-600 bg-blue-50/80 px-1.5 py-0.5 rounded border border-blue-100 inline-block mt-0.5">
                              {b.category || linkedStore?.category || 'General'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-200/80 text-indigo-800 rounded-lg text-[11px] font-black inline-flex items-center gap-1.5 shadow-2xs">
                          {linkedStore?.name || 'Store Entity'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">
                        <div className="font-extrabold text-slate-900">{b.address || 'Main Street'}</div>
                        <div className="text-[10px] text-slate-400 font-bold">{b.city}</div>
                      </td>
                      <td className="p-4 text-slate-700">
                        <div className="font-extrabold text-slate-900">{b.managerName || 'Assigned Manager'}</div>
                        <div className="text-[10px] text-slate-400 font-mono font-bold">{b.phone || '+971 4 000 0000'}</div>
                      </td>
                      <td className="p-4 text-slate-600">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" /> {b.operatingHours}
                        </span>
                      </td>
                      <td className="p-4">
                        {b.status === 'pending_approval' || b.approvalStatus === 'pending' ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
                              <Clock className="w-3 h-3 animate-spin text-amber-600" />
                              Pending Approval
                            </span>
                            <span className="block text-[9px] text-slate-400 mt-0.5 font-medium">Awaiting Super Admin Review</span>
                          </div>
                        ) : b.status === 'rejected' || b.approvalStatus === 'rejected' ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs">
                              <AlertTriangle className="w-3 h-3 text-rose-600" />
                              Rejected
                            </span>
                            {b.rejectionReason && (
                              <span className="block text-[9px] text-rose-500 mt-0.5 font-medium truncate max-w-[140px]" title={b.rejectionReason}>
                                {b.rejectionReason}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`btn-edit-branch-${b.id}`}
                            onClick={() => handleOpenEdit(b)}
                            className="p-1.5 text-slate-600 hover:text-[#4285F4] hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                            title="Edit Branch"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            id={`btn-delete-branch-${b.id}`}
                            onClick={() => {
                              if (window.confirm(`Delete branch "${b.name}"?`)) {
                                deleteBranch(b.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            title="Delete Branch"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Branch Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingBranch ? 'Edit Branch Location' : 'Add Store Branch'}
          subtitle="Assign branch to store and configure contact details"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Store *</label>
              <select
                id="select-branch-store"
                value={storeId}
                onChange={e => {
                  const newStoreId = e.target.value;
                  setStoreId(newStoreId);
                  const selStore = myStores.find(s => s.id === newStoreId);
                  if (selStore) {
                    setCategory(selStore.category);
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold"
              >
                {myStores.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Branch Name *</label>
              <input
                id="input-branch-name"
                type="text"
                required
                placeholder="e.g. Downtown Mall Branch"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category *</label>
              <select
                id="select-branch-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800"
              >
                {Array.from(new Set([
                  ...categories.map(c => c.name),
                  ...myStores.map(s => s.category),
                  'Supermarkets & Hypermarkets',
                  'Electronics & Appliances',
                  'Fashion & Apparel',
                  'Health & Beauty',
                  'Home & Furniture',
                  'Dining & Restaurants',
                  'Automotive'
                ])).map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City *</label>
                <input
                  id="input-branch-city"
                  type="text"
                  required
                  placeholder="e.g. Dubai / New York"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Contact</label>
                <input
                  id="input-branch-phone"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="e.g. 97143331122"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={e => {
                    if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Address Location</label>
              <input
                id="input-branch-address"
                type="text"
                placeholder="Street name, floor, building details"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Branch Manager Name</label>
                <input
                  id="input-branch-manager"
                  type="text"
                  placeholder="Manager Full Name"
                  value={managerName}
                  onChange={e => setManagerName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Operating Hours</label>
                <input
                  id="input-branch-hours"
                  type="text"
                  value={operatingHours}
                  onChange={e => setOperatingHours(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                id="btn-cancel-branch-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-branch-modal"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-[#4285F4] text-white rounded-xl font-bold hover:bg-[#3367D6] shadow-xs"
              >
                {editingBranch ? 'Save Changes' : 'Create Branch'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

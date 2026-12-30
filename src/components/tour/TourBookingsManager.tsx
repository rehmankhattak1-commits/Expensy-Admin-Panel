import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TourBooking } from '../../types';
import { CURRENCIES } from '../../data/currencies';
import {
  CalendarCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  CheckCheck,
  Clock,
  Users,
  Compass,
} from 'lucide-react';

interface TourBookingsManagerProps {
  mode: 'super_admin' | 'tour_operator';
}

export const TourBookingsManager: React.FC<TourBookingsManagerProps> = ({ mode }) => {
  const {
    tourBookings,
    tourPackages,
    activeTourOperator,
    settings,
    updateTourBookingStatus,
    refreshTourBookings,
  } = useApp();

  const isSuperAdmin = mode === 'super_admin';
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TourBooking['status']>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const packageMap = useMemo(() => {
    const map = new Map<string, (typeof tourPackages)[number]>();
    tourPackages.forEach(p => map.set(p.id, p));
    return map;
  }, [tourPackages]);

  const scopedBookings = useMemo(() => {
    if (isSuperAdmin) return tourBookings;
    if (!activeTourOperator) return [];
    const opNameLower = activeTourOperator.operatorName.trim().toLowerCase();
    const myTourIds = new Set(
      tourPackages
        .filter(
          p =>
            p.operatorId === activeTourOperator.id ||
            (!p.operatorId && p.operatorName.trim().toLowerCase() === opNameLower)
        )
        .map(p => p.id)
    );
    return tourBookings.filter(b => {
      if (b.operatorId && b.operatorId === activeTourOperator.id) return true;
      if (b.tourId && myTourIds.has(b.tourId)) return true;
      if (b.operatorName && b.operatorName.trim().toLowerCase() === opNameLower) return true;
      return false;
    });
  }, [isSuperAdmin, tourBookings, tourPackages, activeTourOperator]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedBookings.filter(b => {
      const linkedPkg = b.tourId ? packageMap.get(b.tourId) : undefined;
      const tourTitle = b.tourTitle || linkedPkg?.title || '';
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.userName.toLowerCase().includes(q) ||
        tourTitle.toLowerCase().includes(q) ||
        (b.operatorName || linkedPkg?.operatorName || '').toLowerCase().includes(q) ||
        (b.userEmail || '').toLowerCase().includes(q) ||
        (b.userPhone || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [scopedBookings, searchQuery, statusFilter, packageMap]);

  const counts = useMemo(() => {
    return {
      total: scopedBookings.length,
      pending: scopedBookings.filter(b => b.status === 'pending').length,
      confirmed: scopedBookings.filter(b => b.status === 'confirmed').length,
      completed: scopedBookings.filter(b => b.status === 'completed').length,
    };
  }, [scopedBookings]);

  const getCurrencySymbol = (code?: string) => {
    if (!code) return settings.currencySymbol || '$';
    const found = CURRENCIES.find(c => c.code === code);
    return found?.symbol || code;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshTourBookings();
    } finally {
      setIsRefreshing(false);
    }
  };

  const statusBadgeClasses = (status: TourBooking['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
              Tour Bookings
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 truncate">
              {isSuperAdmin
                ? 'Review, confirm, and complete bookings across all tour packages'
                : `Manage customer bookings for ${activeTourOperator?.operatorName || 'your tours'}`}
            </p>
          </div>
        </div>

        <button
          id="btn-refresh-tour-bookings"
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Sync Bookings
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Total Bookings</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{counts.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Confirmed</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{counts.confirmed}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{counts.completed}</p>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-2xs">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="input-search-tour-bookings"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, tour title, or email..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
          />
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto shrink-0">
          {(['all', 'pending', 'confirmed', 'completed'] as const).map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">No tour bookings found</h3>
          <p className="text-xs sm:text-sm text-slate-500">
            Customer bookings from <span className="font-mono text-xs">tour_bookings</span> will appear here once synced or created.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Tour Package</th>
                  <th className="py-3 px-4 text-center">Seats</th>
                  <th className="py-3 px-4 text-right">Total Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredBookings.map(booking => {
                  const linkedPkg = booking.tourId ? packageMap.get(booking.tourId) : undefined;
                  const tourTitle = booking.tourTitle || linkedPkg?.title || 'Tour Package';
                  const operatorLabel = booking.operatorName || linkedPkg?.operatorName;
                  const currencyCode = booking.currency || linkedPkg?.currency;
                  return (
                    <tr key={booking.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{booking.userName}</p>
                        {(booking.userEmail || booking.userPhone) && (
                          <p className="text-xs text-slate-500 truncate max-w-[200px]">
                            {booking.userEmail || booking.userPhone}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                          <Compass className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate max-w-[220px]">{tourTitle}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {operatorLabel ? `${operatorLabel}` : ''}
                          {operatorLabel && booking.bookingDate ? ' • ' : ''}
                          {booking.bookingDate ? booking.bookingDate : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold">
                          <Users className="w-3 h-3 text-slate-500" />
                          {booking.seats}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        {getCurrencySymbol(currencyCode)} {Number(booking.totalPrice).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold capitalize ${statusBadgeClasses(booking.status)}`}
                        >
                          {booking.status === 'pending' && <Clock className="w-3 h-3" />}
                          {booking.status === 'confirmed' && <CheckCircle2 className="w-3 h-3" />}
                          {booking.status === 'completed' && <CheckCheck className="w-3 h-3" />}
                          {booking.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {booking.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => updateTourBookingStatus(booking.id, 'confirmed')}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Confirm
                            </button>
                          )}
                          {booking.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => updateTourBookingStatus(booking.id, 'completed')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                              Complete
                            </button>
                          )}
                          {booking.status === 'completed' && (
                            <span className="text-xs font-medium text-slate-400 px-2">Done</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

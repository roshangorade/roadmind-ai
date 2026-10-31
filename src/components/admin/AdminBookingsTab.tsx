import React, { useState } from 'react';
import { 
  Ticket, 
  Search, 
  Filter, 
  Eye, 
  X, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  DollarSign, 
  User, 
  MapPin, 
  Calendar, 
  AlertTriangle,
  RefreshCw,
  FileText
} from 'lucide-react';
import { AdminBooking } from '../../types';

interface AdminBookingsTabProps {
  isDarkMode: boolean;
  bookings: AdminBooking[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPageChange: (p: number) => void;
  onStatusFilterChange: (status: string) => void;
  onRefresh: () => void;
  getHeaders: () => Record<string, string>;
}

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  isDarkMode,
  bookings,
  total,
  page,
  totalPages,
  loading,
  searchQuery,
  onSearchChange,
  onPageChange,
  onStatusFilterChange,
  onRefresh,
  getHeaders
}) => {
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [cancelModalBooking, setCancelModalBooking] = useState<AdminBooking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Operational cancellation requested by admin');
  const [autoRefund, setAutoRefund] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleOpenBookingDetails = async (booking: AdminBooking) => {
    setSelectedBooking(booking);
    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSelectedBooking(data.booking ? { ...data.booking, passengers: data.passengers, payments: data.payments, paymentAuditLogs: data.paymentAuditLogs } : data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${cancelModalBooking.id}/cancel`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ reason: cancelReason, autoRefund })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to cancel booking.');
        return;
      }
      setActionSuccess(`Booking ${cancelModalBooking.bookingCode} cancelled successfully.`);
      setCancelModalBooking(null);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  return (
    <div className="space-y-6" id="admin-bookings-view">
      {/* Alerts */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm flex items-center justify-between">
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess(null)} className="p-1 hover:opacity-75"><X className="w-4 h-4" /></button>
        </div>
      )}
      {actionError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="p-1 hover:opacity-75"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Bookings & E-Tickets Operations</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total {total} verified reservations managed in PostgreSQL
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-booking-search-input"
              type="text"
              placeholder="Search ref, guest, hotel..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <select
            id="admin-booking-status-filter"
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            onClick={onRefresh}
            className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`text-xs uppercase tracking-wider border-b ${
              isDarkMode ? 'bg-slate-850 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="py-3 px-4 font-semibold">Booking Ref</th>
                <th className="py-3 px-4 font-semibold">Travel Item / Destination</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Amount / Payment</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No reservations matching filter found in database.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {b.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{b.itemName}</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{b.destination}</span>
                        {b.checkIn && <span>• {b.checkIn}</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium">{b.userName || b.userEmail?.split('@')[0]}</div>
                      <div className="text-slate-500 font-mono text-[11px]">{b.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        ₹{b.totalAmountINR?.toLocaleString('en-IN')}
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        b.paymentStatus === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : b.paymentStatus === 'REFUNDED'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {b.paymentStatus || 'UNPAID'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : b.status === 'PENDING'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          title="View Booking Dossier"
                          onClick={() => handleOpenBookingDetails(b)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        </button>
                        {b.status !== 'CANCELLED' && (
                          <button
                            title="Cancel Booking"
                            onClick={() => setCancelModalBooking(b)}
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 hover:bg-rose-500/10 text-rose-600"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={`p-4 border-t flex items-center justify-between text-xs ${
            isDarkMode ? 'border-slate-800 bg-slate-850/40 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}>
            <div>Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span></div>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Previous</button>
              <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-indigo-500" />
                  Booking Dossier: {selectedBooking.bookingCode}
                </h3>
                <p className="text-xs text-slate-500">{selectedBooking.itemName} • {selectedBooking.destination}</p>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="p-2 rounded-xl hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Status</span>
                  <span className="font-bold">{selectedBooking.status}</span>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Payment State</span>
                  <span className="font-bold text-emerald-600">{selectedBooking.paymentStatus}</span>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Total Amount</span>
                  <span className="font-bold">₹{selectedBooking.totalAmountINR?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Guest / Passengers */}
              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-2">Registered Guests</h4>
                {(!selectedBooking.passengers || selectedBooking.passengers.length === 0) ? (
                  <div className="p-3 border rounded-xl text-slate-500 text-center">Primary Booker: {selectedBooking.userEmail}</div>
                ) : (
                  <div className="space-y-1.5">
                    {selectedBooking.passengers.map((p: any) => (
                      <div key={p.id} className="p-2.5 rounded-lg border flex items-center justify-between">
                        <span className="font-medium">{p.title} {p.firstName} {p.lastName}</span>
                        <span className="text-slate-400">{p.age ? `Age: ${p.age}` : ''} {p.gender ? `• ${p.gender}` : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="font-bold text-base text-rose-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Cancel Booking {cancelModalBooking.bookingCode}
            </h3>
            <p className="text-xs text-slate-500">
              Confirm cancellation for <span className="font-semibold">{cancelModalBooking.itemName}</span>.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium">Cancellation Reason</label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className={`w-full p-2.5 rounded-xl border text-xs ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {cancelModalBooking.paymentStatus === 'PAID' && (
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoRefund}
                  onChange={(e) => setAutoRefund(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600"
                />
                <span>Automatically issue refund of ₹{cancelModalBooking.totalAmountINR?.toLocaleString('en-IN')}</span>
              </label>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalBooking(null)}
                className="px-4 py-2 rounded-xl border text-xs font-medium hover:bg-slate-500/10"
              >
                Dismiss
              </button>
              <button
                onClick={handleCancelBooking}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

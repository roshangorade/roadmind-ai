import React, { useState } from 'react';
import { 
  DollarSign, 
  Search, 
  Filter, 
  ShieldCheck, 
  RefreshCw, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  FileText
} from 'lucide-react';
import { AdminPayment } from '../../types';

interface AdminPaymentsTabProps {
  isDarkMode: boolean;
  payments: AdminPayment[];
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

export const AdminPaymentsTab: React.FC<AdminPaymentsTabProps> = ({
  isDarkMode,
  payments,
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
  const [refundModalPayment, setRefundModalPayment] = useState<AdminPayment | null>(null);
  const [refundReason, setRefundReason] = useState<string>('Customer requested cancellation & refund');
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleReconcilePayment = async (paymentId: number) => {
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/reconcile`, {
        method: 'POST',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Reconciliation failed.');
        return;
      }
      setActionSuccess(data.message || 'Payment reconciled successfully.');
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  const handleProcessRefund = async () => {
    if (!refundModalPayment) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/payments/${refundModalPayment.id}/refund`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ reason: refundReason, amountINR: refundAmount })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Refund execution failed.');
        return;
      }
      setActionSuccess(`Refund for ₹${refundAmount.toLocaleString('en-IN')} completed successfully.`);
      setRefundModalPayment(null);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  return (
    <div className="space-y-6" id="admin-payments-view">
      {/* Feedback Alerts */}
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

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Payments & Financial Ledger</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total {total} payment transactions recorded in Cloud SQL PostgreSQL
          </p>
        </div>

        {/* Filter / Search */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-payment-search-input"
              type="text"
              placeholder="Search txn ID, order ID..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <select
            id="admin-payment-status-filter"
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="ALL">All Payments</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
            <option value="FAILED">Failed</option>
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

      {/* Payments Table */}
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`text-xs uppercase tracking-wider border-b ${
              isDarkMode ? 'bg-slate-850 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="py-3 px-4 font-semibold">Transaction ID</th>
                <th className="py-3 px-4 font-semibold">Booking / Customer</th>
                <th className="py-3 px-4 font-semibold">Amount (INR)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Signature</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No transactions matching filter found in database.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {p.transactionId}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        Order: {p.providerOrderId || '—'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{p.bookingCode || `Booking #${p.bookingId}`}</div>
                      <div className="text-slate-500 text-[11px] font-mono">{p.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      ₹{p.amountINR?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        p.status === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : p.status === 'REFUNDED'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                          : p.status === 'FAILED'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[11px] flex items-center gap-1 ${
                        p.signatureVerified === 'true' ? 'text-emerald-600' : 'text-slate-400'
                      }`}>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {p.signatureVerified === 'true' ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          title="Reconcile Payment State"
                          onClick={() => handleReconcilePayment(p.id)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                        </button>
                        {p.status === 'PAID' && (
                          <button
                            title="Issue Refund"
                            onClick={() => {
                              setRefundModalPayment(p);
                              setRefundAmount(p.amountINR);
                            }}
                            className="p-1.5 rounded-lg border border-sky-200 dark:border-sky-900/50 hover:bg-sky-500/10 text-sky-600"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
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

      {/* Refund Modal */}
      {refundModalPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="font-bold text-base flex items-center gap-2 text-sky-600">
              <RotateCcw className="w-5 h-5" />
              Issue Transaction Refund
            </h3>
            <p className="text-xs text-slate-500">
              Processing refund for Transaction: <span className="font-mono font-semibold">{refundModalPayment.transactionId}</span>
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Refund Amount (INR)</label>
                <input
                  type="number"
                  max={refundModalPayment.amountINR}
                  min={1}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Reason for Refund</label>
                <textarea
                  rows={3}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRefundModalPayment(null)}
                className="px-4 py-2 rounded-xl border text-xs font-medium hover:bg-slate-500/10"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessRefund}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              >
                Execute Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

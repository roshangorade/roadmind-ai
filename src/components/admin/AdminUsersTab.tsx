import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Eye, 
  Edit, 
  X, 
  Check, 
  Calendar, 
  MapPin, 
  Mail, 
  Phone, 
  DollarSign, 
  Ticket,
  AlertCircle
} from 'lucide-react';
import { AdminUser } from '../../types';

interface AdminUsersTabProps {
  isDarkMode: boolean;
  users: AdminUser[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPageChange: (p: number) => void;
  onRoleFilterChange: (role: string) => void;
  onStatusFilterChange: (status: string) => void;
  onRefresh: () => void;
  getHeaders: () => Record<string, string>;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  isDarkMode,
  users,
  total,
  page,
  totalPages,
  loading,
  searchQuery,
  onSearchChange,
  onPageChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onRefresh,
  getHeaders
}) => {
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userDetailsLoading, setUserDetailsLoading] = useState(false);
  const [roleModalUser, setRoleModalUser] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('USER');
  const [statusModalUser, setStatusModalUser] = useState<AdminUser | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('SUSPENDED');
  const [statusReason, setStatusReason] = useState<string>('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const availableRoles = ['USER', 'ADMIN', 'SUPPORT', 'OPERATIONS', 'CONTENT_MANAGER', 'FINANCE', 'ANALYST'];

  const handleOpenUserDetails = async (user: AdminUser) => {
    setUserDetailsLoading(true);
    setSelectedUser(user);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUserDetailsLoading(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!roleModalUser) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/users/${roleModalUser.id}/role`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ role: selectedRole })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update user role.');
        return;
      }
      setActionSuccess(`Role for ${roleModalUser.email} updated to ${selectedRole}.`);
      setRoleModalUser(null);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  const handleUpdateStatus = async () => {
    if (!statusModalUser) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/users/${statusModalUser.id}/status`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status: selectedStatus, reason: statusReason })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update user status.');
        return;
      }
      setActionSuccess(`User ${statusModalUser.email} is now ${selectedStatus}.`);
      setStatusModalUser(null);
      setStatusReason('');
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  return (
    <div className="space-y-6" id="admin-users-view">
      {/* Notifications */}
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
          <h2 className="text-xl font-bold tracking-tight">User Accounts & RBAC</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total {total} registered users in PostgreSQL Cloud SQL database
          </p>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-user-search-input"
              type="text"
              placeholder="Search email, name..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <select
            id="admin-user-role-filter"
            onChange={(e) => onRoleFilterChange(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="ALL">All Roles</option>
            {availableRoles.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            id="admin-user-status-filter"
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`text-xs uppercase tracking-wider border-b ${
              isDarkMode ? 'bg-slate-850 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Bookings / Spent</th>
                <th className="py-3 px-4 font-semibold">Joined Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No users matching criteria found in database.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Traveler'}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px] mt-0.5">
                        {u.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                          : u.role === 'SUPPORT'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
                          : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1.5 w-fit ${
                        u.status === 'SUSPENDED'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'SUSPENDED' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-700 dark:text-slate-300">
                        {u.bookingsCount || 0} bookings
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        ₹{(u.totalSpentINR || 0).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          title="View Profile Details"
                          onClick={() => handleOpenUserDetails(u)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        </button>
                        <button
                          title="Change Role"
                          onClick={() => {
                            setRoleModalUser(u);
                            setSelectedRole(u.role || 'USER');
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        </button>
                        <button
                          title={u.status === 'SUSPENDED' ? 'Activate User' : 'Suspend User'}
                          onClick={() => {
                            setStatusModalUser(u);
                            setSelectedStatus(u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED');
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          {u.status === 'SUSPENDED' ? (
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <UserX className="w-3.5 h-3.5 text-rose-600" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className={`p-4 border-t flex items-center justify-between text-xs ${
            isDarkMode ? 'border-slate-800 bg-slate-850/40 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}>
            <div>
              Showing page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="px-3 py-1.5 rounded-lg border disabled:opacity-40 hover:bg-slate-500/10"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="px-3 py-1.5 rounded-lg border disabled:opacity-40 hover:bg-slate-500/10"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Drawer / Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-bold text-lg">
                  {selectedUser.user?.email?.[0]?.toUpperCase() || selectedUser.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-base">{selectedUser.user?.name || selectedUser.name || 'User Profile'}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{selectedUser.user?.email || selectedUser.email}</p>
                </div>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-2 rounded-xl hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              {/* Profile Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Role</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedUser.user?.role || selectedUser.role}</span>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Status</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedUser.user?.status || selectedUser.status || 'ACTIVE'}</span>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-slate-400 block mb-1">Phone</span>
                  <span className="font-medium">{selectedUser.user?.phone || 'Not provided'}</span>
                </div>
              </div>

              {/* User Bookings History */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Linked Bookings</h4>
                {(!selectedUser.bookings || selectedUser.bookings.length === 0) ? (
                  <div className="text-xs text-slate-500 py-3 text-center border rounded-xl border-dashed">No booking records found.</div>
                ) : (
                  <div className="space-y-2">
                    {selectedUser.bookings.map((b: any) => (
                      <div key={b.id} className="p-3 rounded-xl border text-xs flex items-center justify-between">
                        <div>
                          <span className="font-semibold">{b.itemName}</span>
                          <span className="text-slate-400 block font-mono text-[10px]">{b.bookingCode} • {b.destination}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-emerald-600">₹{b.totalAmountINR?.toLocaleString('en-IN')}</span>
                          <span className="block text-[10px] text-slate-400">{b.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Modal */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="font-bold text-base">Update Administrative Role</h3>
            <p className="text-xs text-slate-500">
              Modifying privileges for <span className="font-mono font-semibold text-indigo-500">{roleModalUser.email}</span>. This action is permanently audited in PostgreSQL.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium">Select Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className={`w-full p-2.5 rounded-xl border text-xs ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                {availableRoles.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRoleModalUser(null)}
                className="px-4 py-2 rounded-xl border text-xs font-medium hover:bg-slate-500/10"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRole}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                Confirm Role Change
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Modal */}
      {statusModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="font-bold text-base">
              {selectedStatus === 'SUSPENDED' ? 'Suspend User Account' : 'Reactivate User Account'}
            </h3>
            <p className="text-xs text-slate-500">
              Target account: <span className="font-mono font-semibold">{statusModalUser.email}</span>
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium">Reason for Audit Log</label>
              <textarea
                rows={3}
                placeholder="Reason for account status modification..."
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                className={`w-full p-2.5 rounded-xl border text-xs ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setStatusModalUser(null)}
                className="px-4 py-2 rounded-xl border text-xs font-medium hover:bg-slate-500/10"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold ${
                  selectedStatus === 'SUSPENDED' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Confirm {selectedStatus}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { 
  Users, 
  DollarSign, 
  Ticket, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  Server, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  XCircle,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { AdminDashboardData } from '../../types';

interface AdminOverviewTabProps {
  isDarkMode: boolean;
  dashboardData: AdminDashboardData | null;
  loading: boolean;
  onRefresh: () => void;
  onSelectTab: (tab: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  isDarkMode,
  dashboardData,
  loading,
  onRefresh,
  onSelectTab
}) => {
  const metrics = dashboardData?.metrics || {
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalItineraries: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    totalRevenueINR: 0,
    totalRefundedINR: 0,
    openTickets: 0,
    activeAlerts: 0
  };

  const systemHealth = dashboardData?.systemHealth;

  return (
    <div className="space-y-8" id="admin-overview-container">
      {/* Top Header Row with Refresh and Live Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Operations Command Center</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Authoritative platform metrics, PostgreSQL Cloud SQL aggregates & live system status
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            PostgreSQL DB Synced
          </div>
          <button
            id="admin-overview-refresh-btn"
            onClick={onRefresh}
            disabled={loading}
            className={`p-2 rounded-xl border transition-all flex items-center gap-2 text-sm font-medium ${
              isDarkMode 
                ? 'bg-slate-900 border-slate-800 hover:bg-slate-850 text-slate-200' 
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Registered Users */}
        <div 
          onClick={() => onSelectTab('users')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isDarkMode ? 'bg-slate-900/90 border-slate-800 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-500/50 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Users</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight">{metrics.totalUsers.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">{metrics.activeUsers} Active</span>
              <span>•</span>
              <span className="text-rose-600 dark:text-rose-400 font-medium">{metrics.suspendedUsers} Suspended</span>
            </div>
          </div>
        </div>

        {/* Total Verified Bookings */}
        <div 
          onClick={() => onSelectTab('bookings')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isDarkMode ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-500/50 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Bookings</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight">{metrics.totalBookings.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">{metrics.confirmedBookings} Confirmed</span>
              <span>•</span>
              <span className="text-amber-600 dark:text-amber-400 font-medium">{metrics.pendingBookings} Pending</span>
            </div>
          </div>
        </div>

        {/* Total Verified Revenue */}
        <div 
          onClick={() => onSelectTab('payments')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isDarkMode ? 'bg-slate-900/90 border-slate-800 hover:border-sky-500/50' : 'bg-white border-slate-200 hover:border-sky-500/50 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Collected Revenue</span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-sky-600 dark:text-sky-400">
              ₹{metrics.totalRevenueINR.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span>Refunded: ₹{metrics.totalRefundedINR.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Support Tickets & Operational Alerts */}
        <div 
          onClick={() => onSelectTab('tickets')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isDarkMode ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-500/50 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Open Tickets / Alerts</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {metrics.openTickets} Open
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{metrics.activeAlerts} Active Travel Advisories</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Infrastructure Health Bar */}
      {systemHealth && (
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-semibold">Live System & Provider Health</h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">Real-time Ping</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
            <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-slate-500 dark:text-slate-400 font-medium">PostgreSQL DB</div>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{systemHealth.database.latencyMs}ms Latency</span>
              </div>
            </div>

            <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-slate-500 dark:text-slate-400 font-medium">Gemini 3.8 AI</div>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-indigo-600 dark:text-indigo-400">
                <Activity className="w-3.5 h-3.5" />
                <span>{systemHealth.geminiAI.status}</span>
              </div>
            </div>

            <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-slate-500 dark:text-slate-400 font-medium">Razorpay Gateway</div>
              <div className={`flex items-center gap-1.5 mt-1 font-semibold ${systemHealth.razorpay.configured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{systemHealth.razorpay.mode}</span>
              </div>
            </div>

            <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-slate-500 dark:text-slate-400 font-medium">Weather Intel</div>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-sky-600 dark:text-sky-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{systemHealth.weatherAPI.status}</span>
              </div>
            </div>

            <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-slate-500 dark:text-slate-400 font-medium">Search & Maps API</div>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{systemHealth.serpAPI.status}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two Column Section: Recent Bookings & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Real Bookings */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Ticket className="w-4 h-4 text-emerald-500" />
              Recent Verified Bookings
            </h3>
            <button 
              onClick={() => onSelectTab('bookings')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {(!dashboardData?.recentBookings || dashboardData.recentBookings.length === 0) ? (
              <div className="text-sm text-slate-500 text-center py-6">No recent bookings recorded in database.</div>
            ) : (
              dashboardData.recentBookings.map((b) => (
                <div 
                  key={b.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                    isDarkMode ? 'bg-slate-850/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm truncate">{b.itemName}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.status === 'CONFIRMED' 
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                          : b.status === 'PENDING'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-mono">{b.bookingCode}</span>
                      <span>•</span>
                      <span className="truncate">{b.userEmail}</span>
                    </div>
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                      ₹{b.totalAmountINR?.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ''}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Admin Audit Trail */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              Authoritative Audit Trail
            </h3>
            <button 
              onClick={() => onSelectTab('audit-logs')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Full Log
            </button>
          </div>

          <div className="space-y-3">
            {(!dashboardData?.recentAuditLogs || dashboardData.recentAuditLogs.length === 0) ? (
              <div className="text-sm text-slate-500 text-center py-6">No audit activities recorded yet.</div>
            ) : (
              dashboardData.recentAuditLogs.map((log) => (
                <div 
                  key={log.id}
                  className={`p-3 rounded-xl border text-xs ${
                    isDarkMode ? 'bg-slate-850/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">{log.action}</span>
                    <span className="text-slate-400 text-[10px]">
                      {log.createdAt ? new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-1 truncate">
                    {log.entityType} ID: <span className="font-mono">{log.entityId}</span> by <span className="font-medium">{log.actorEmail}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, AdminDashboardData, AdminUser, AdminBooking, AdminPayment, AdminSupportTicket, AdminAuditLog, AdminAlertItem } from '../types';
import { 
  Activity, 
  Users, 
  Ticket, 
  DollarSign, 
  MessageSquare, 
  AlertTriangle, 
  ShieldCheck, 
  Database, 
  MapPin, 
  Hotel, 
  Utensils, 
  Calendar, 
  LogIn, 
  ArrowLeft,
  ChevronRight,
  RefreshCw,
  Sliders,
  Settings
} from 'lucide-react';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminUsersTab } from './admin/AdminUsersTab';
import { AdminBookingsTab } from './admin/AdminBookingsTab';
import { AdminPaymentsTab } from './admin/AdminPaymentsTab';
import { AdminTicketsTab } from './admin/AdminTicketsTab';
import { AdminContentTab } from './admin/AdminContentTab';
import { AdminAlertsTab } from './admin/AdminAlertsTab';
import { AdminAuditLogsTab } from './admin/AdminAuditLogsTab';
import { AdminSystemHealthTab } from './admin/AdminSystemHealthTab';

interface AdminDashboardProps {
  isDarkMode: boolean;
  currentUser?: UserProfile | null;
  onNavigate?: (tab: string) => void;
  onOpenAuth?: (mode?: 'signin' | 'signup' | 'admin-signin') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  isDarkMode, 
  currentUser, 
  onNavigate,
  onOpenAuth 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  // Aggregated data
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);

  // Tab specific data states
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userTotal, setUserTotal] = useState(0);
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [bookingTotal, setBookingTotal] = useState(0);
  const [bookingPage, setBookingPage] = useState(1);
  const [bookingTotalPages, setBookingTotalPages] = useState(1);
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');

  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [paymentTotal, setPaymentTotal] = useState(0);
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentTotalPages, setPaymentTotalPages] = useState(1);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');

  const [tickets, setTickets] = useState<AdminSupportTicket[]>([]);
  const [ticketTotal, setTicketTotal] = useState(0);
  const [ticketPage, setTicketPage] = useState(1);
  const [ticketTotalPages, setTicketTotalPages] = useState(1);
  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState('ALL');

  const [contentSubTab, setContentSubTab] = useState<'destinations' | 'hotels' | 'restaurants' | 'events'>('destinations');
  const [contentItems, setContentItems] = useState<any[]>([]);

  const [alerts, setAlerts] = useState<AdminAlertItem[]>([]);

  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditSearch, setAuditSearch] = useState('');

  const [dbOverview, setDbOverview] = useState<any>(null);

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem('tripnova_token');
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    };
  }, []);

  // Fetch Dashboard Overview
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', { headers: getHeaders() });
      if (res.status === 401 || res.status === 403) {
        setAccessDenied(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: userPage.toString(),
        limit: '15',
        search: userSearch,
        role: userRoleFilter,
        status: userStatusFilter
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setUserTotal(data.total || 0);
        setUserTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, userPage, userSearch, userRoleFilter, userStatusFilter]);

  // Fetch Bookings
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: bookingPage.toString(),
        limit: '15',
        search: bookingSearch,
        status: bookingStatusFilter
      });
      const res = await fetch(`/api/admin/bookings?${params.toString()}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
        setBookingTotal(data.total || 0);
        setBookingTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, bookingPage, bookingSearch, bookingStatusFilter]);

  // Fetch Payments
  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: paymentPage.toString(),
        limit: '15',
        search: paymentSearch,
        status: paymentStatusFilter
      });
      const res = await fetch(`/api/admin/payments?${params.toString()}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
        setPaymentTotal(data.total || 0);
        setPaymentTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, paymentPage, paymentSearch, paymentStatusFilter]);

  // Fetch Tickets
  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: ticketPage.toString(),
        limit: '15',
        search: ticketSearch,
        status: ticketStatusFilter
      });
      const res = await fetch(`/api/admin/tickets?${params.toString()}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
        setTicketTotal(data.total || 0);
        setTicketTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, ticketPage, ticketSearch, ticketStatusFilter]);

  // Fetch Content
  const fetchContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${contentSubTab}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setContentItems(data[contentSubTab] || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, contentSubTab]);

  // Fetch Alerts
  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/alerts', { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAlerts(data.alerts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  // Fetch Audit Logs
  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: auditPage.toString(),
        limit: '20',
        search: auditSearch
      });
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
        setAuditTotal(data.total || 0);
        setAuditTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, auditPage, auditSearch]);

  // Fetch DB Overview
  const fetchDbOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/db-overview', { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setDbOverview(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  // Authorization Check & Tab routing
  useEffect(() => {
    if (currentUser && currentUser.role !== 'ADMIN') {
      setAccessDenied(true);
      return;
    }
    setAccessDenied(false);

    if (activeTab === 'overview') fetchDashboardData();
    else if (activeTab === 'users') fetchUsers();
    else if (activeTab === 'bookings') fetchBookings();
    else if (activeTab === 'payments') fetchPayments();
    else if (activeTab === 'tickets') fetchTickets();
    else if (activeTab === 'content') fetchContent();
    else if (activeTab === 'alerts') fetchAlerts();
    else if (activeTab === 'audit-logs') fetchAuditLogs();
    else if (activeTab === 'system-health') fetchDbOverview();
  }, [currentUser, activeTab, fetchDashboardData, fetchUsers, fetchBookings, fetchPayments, fetchTickets, fetchContent, fetchAlerts, fetchAuditLogs, fetchDbOverview]);

  const navItems = [
    { id: 'overview', label: 'Operations Command', icon: Activity },
    { id: 'users', label: 'User Accounts & RBAC', icon: Users },
    { id: 'bookings', label: 'Bookings Operations', icon: Ticket },
    { id: 'payments', label: 'Payment Ledger', icon: DollarSign },
    { id: 'tickets', label: 'Support & Inquiries', icon: MessageSquare },
    { id: 'content', label: 'Content CMS', icon: MapPin },
    { id: 'alerts', label: 'Travel Advisories', icon: AlertTriangle },
    { id: 'audit-logs', label: 'Audit Trail', icon: ShieldCheck },
    { id: 'system-health', label: 'Database & Health', icon: Database },
  ];

  // Access Denied / Guard
  if (accessDenied || !currentUser || currentUser.role !== 'ADMIN') {
    return (
      <section className={`min-h-[80vh] flex items-center justify-center p-6 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
        <div className={`max-w-md w-full p-8 rounded-2xl border text-center shadow-xl space-y-5 ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold">Admin Portal Authorization Required</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Access to TripNova Operations requires an authenticated account with verified <span className="font-semibold text-amber-600 dark:text-amber-400">ADMIN</span> role privileges.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              id="admin-auth-open-signin-btn"
              onClick={() => onOpenAuth?.('admin-signin')}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Admin</span>
            </button>
            {onNavigate && (
              <button
                onClick={() => onNavigate('home')}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-500/10 transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Traveler Home</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50/70 text-slate-900'}`} id="admin-dashboard-app">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">TripNova Administration</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  Cloud SQL Verified
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Operator: <span className="font-semibold text-slate-700 dark:text-slate-300">{currentUser.email}</span> (Admin)
              </p>
            </div>
          </div>

          {/* Quick Nav Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`admin-nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : isDarkMode
                      ? 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-850'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Viewport */}
        <main className="mt-8">
          {activeTab === 'overview' && (
            <AdminOverviewTab
              isDarkMode={isDarkMode}
              dashboardData={dashboardData}
              loading={loading}
              onRefresh={fetchDashboardData}
              onSelectTab={(t) => setActiveTab(t)}
            />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab
              isDarkMode={isDarkMode}
              users={users}
              total={userTotal}
              page={userPage}
              totalPages={userTotalPages}
              loading={loading}
              searchQuery={userSearch}
              onSearchChange={(q) => { setUserSearch(q); setUserPage(1); }}
              onPageChange={(p) => setUserPage(p)}
              onRoleFilterChange={(r) => { setUserRoleFilter(r); setUserPage(1); }}
              onStatusFilterChange={(s) => { setUserStatusFilter(s); setUserPage(1); }}
              onRefresh={fetchUsers}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'bookings' && (
            <AdminBookingsTab
              isDarkMode={isDarkMode}
              bookings={bookings}
              total={bookingTotal}
              page={bookingPage}
              totalPages={bookingTotalPages}
              loading={loading}
              searchQuery={bookingSearch}
              onSearchChange={(q) => { setBookingSearch(q); setBookingPage(1); }}
              onPageChange={(p) => setBookingPage(p)}
              onStatusFilterChange={(s) => { setBookingStatusFilter(s); setBookingPage(1); }}
              onRefresh={fetchBookings}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'payments' && (
            <AdminPaymentsTab
              isDarkMode={isDarkMode}
              payments={payments}
              total={paymentTotal}
              page={paymentPage}
              totalPages={paymentTotalPages}
              loading={loading}
              searchQuery={paymentSearch}
              onSearchChange={(q) => { setPaymentSearch(q); setPaymentPage(1); }}
              onPageChange={(p) => setPaymentPage(p)}
              onStatusFilterChange={(s) => { setPaymentStatusFilter(s); setPaymentPage(1); }}
              onRefresh={fetchPayments}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'tickets' && (
            <AdminTicketsTab
              isDarkMode={isDarkMode}
              tickets={tickets}
              total={ticketTotal}
              page={ticketPage}
              totalPages={ticketTotalPages}
              loading={loading}
              searchQuery={ticketSearch}
              onSearchChange={(q) => { setTicketSearch(q); setTicketPage(1); }}
              onPageChange={(p) => setTicketPage(p)}
              onStatusFilterChange={(s) => { setTicketStatusFilter(s); setTicketPage(1); }}
              onRefresh={fetchTickets}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'content' && (
            <AdminContentTab
              isDarkMode={isDarkMode}
              activeSubTab={contentSubTab}
              onSubTabChange={(sub) => setContentSubTab(sub)}
              items={contentItems}
              loading={loading}
              onRefresh={fetchContent}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'alerts' && (
            <AdminAlertsTab
              isDarkMode={isDarkMode}
              alerts={alerts}
              loading={loading}
              onRefresh={fetchAlerts}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'audit-logs' && (
            <AdminAuditLogsTab
              isDarkMode={isDarkMode}
              auditLogs={auditLogs}
              total={auditTotal}
              page={auditPage}
              totalPages={auditTotalPages}
              loading={loading}
              searchQuery={auditSearch}
              onSearchChange={(q) => { setAuditSearch(q); setAuditPage(1); }}
              onPageChange={(p) => setAuditPage(p)}
              onRefresh={fetchAuditLogs}
              getHeaders={getHeaders}
            />
          )}

          {activeTab === 'system-health' && (
            <AdminSystemHealthTab
              isDarkMode={isDarkMode}
              dbOverview={dbOverview}
              systemHealth={dashboardData?.systemHealth}
              loading={loading}
              onRefresh={fetchDbOverview}
            />
          )}
        </main>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  X, 
  Send, 
  User, 
  RefreshCw,
  Ticket
} from 'lucide-react';
import { AdminSupportTicket } from '../../types';

interface AdminTicketsTabProps {
  isDarkMode: boolean;
  tickets: AdminSupportTicket[];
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

export const AdminTicketsTab: React.FC<AdminTicketsTabProps> = ({
  isDarkMode,
  tickets,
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
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [ticketStatus, setTicketStatus] = useState<string>('OPEN');
  const [ticketPriority, setTicketPriority] = useState<string>('MEDIUM');
  const [assignedTo, setAssignedTo] = useState<string>('');
  const [resolutionNote, setResolutionNote] = useState<string>('');
  const [newInternalNote, setNewInternalNote] = useState<string>('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleOpenTicket = async (ticket: AdminSupportTicket) => {
    setSelectedTicket(ticket);
    setTicketStatus(ticket.status || 'OPEN');
    setTicketPriority(ticket.priority || 'MEDIUM');
    setAssignedTo(ticket.assignedTo || '');
    setResolutionNote(ticket.resolutionNotes || '');
    try {
      const res = await fetch(`/api/admin/tickets/${ticket.id}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.ticket) {
          setSelectedTicket(data.ticket);
          setTicketStatus(data.ticket.status || 'OPEN');
          setTicketPriority(data.ticket.priority || 'MEDIUM');
          setAssignedTo(data.ticket.assignedTo || '');
          setResolutionNote(data.ticket.resolutionNotes || '');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          status: ticketStatus,
          priority: ticketPriority,
          assignedTo,
          resolutionNotes: resolutionNote
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update ticket.');
        return;
      }
      setActionSuccess(`Ticket ${selectedTicket.ticketCode} status updated to ${ticketStatus}.`);
      setSelectedTicket(null);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  const handleAddInternalNote = async () => {
    if (!selectedTicket || !newInternalNote.trim()) return;
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/notes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ note: newInternalNote })
      });
      const data = await res.json();
      if (res.ok && data.ticket) {
        setSelectedTicket(data.ticket);
        setNewInternalNote('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="admin-tickets-view">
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

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Support Tickets & Inquiries</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total {total} customer inquiries in PostgreSQL database
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-ticket-search-input"
              type="text"
              placeholder="Search code, subject, user..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <select
            id="admin-ticket-status-filter"
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="ALL">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <button onClick={onRefresh} className="p-2 rounded-xl border text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tickets List */}
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`text-xs uppercase tracking-wider border-b ${
              isDarkMode ? 'bg-slate-850 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="py-3 px-4 font-semibold">Ticket Code</th>
                <th className="py-3 px-4 font-semibold">Subject & Message</th>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Priority</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No support tickets found in database.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {t.ticketCode}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">{t.subject}</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate mt-0.5">{t.message}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium">{t.userName || 'Traveler'}</div>
                      <div className="text-slate-500 font-mono text-[11px]">{t.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.priority === 'URGENT'
                          ? 'bg-rose-500/10 text-rose-600'
                          : t.priority === 'HIGH'
                          ? 'bg-amber-500/10 text-amber-600'
                          : 'bg-slate-500/10 text-slate-600'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        t.status === 'RESOLVED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : t.status === 'IN_PROGRESS'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenTicket(t)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/20 font-semibold"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details & Resolution Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-indigo-500" />
                  Ticket: {selectedTicket.ticketCode}
                </h3>
                <p className="text-xs text-slate-500">{selectedTicket.subject}</p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-2 rounded-xl hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto text-xs">
              {/* Message */}
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                <div className="text-slate-400 text-[11px] mb-1 font-medium">Customer Message from {selectedTicket.userEmail}:</div>
                <div className="text-sm">{selectedTicket.message}</div>
              </div>

              {/* Status and Priority Form */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={ticketStatus}
                    onChange={(e) => setTicketStatus(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium mb-1">Priority</label>
                  <select
                    value={ticketPriority}
                    onChange={(e) => setTicketPriority(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium mb-1">Assigned Agent</label>
                  <input
                    type="text"
                    placeholder="agent@tripnova.ai"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Resolution Notes */}
              <div>
                <label className="block font-medium mb-1">Resolution Summary</label>
                <textarea
                  rows={2}
                  placeholder="Summary of how this ticket was resolved..."
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              {/* Internal Notes Thread */}
              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-2">Internal Staff Notes</h4>
                <div className="space-y-2 mb-3">
                  {(!selectedTicket.internalNotes || selectedTicket.internalNotes.length === 0) ? (
                    <div className="text-slate-500 italic">No internal notes yet.</div>
                  ) : (
                    selectedTicket.internalNotes.map((n: any, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-lg border bg-slate-500/5">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                          <span>{n.author || 'Support Agent'}</span>
                          <span>{n.timestamp ? new Date(n.timestamp).toLocaleString() : ''}</span>
                        </div>
                        <div>{n.note}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add internal note..."
                    value={newInternalNote}
                    onChange={(e) => setNewInternalNote(e.target.value)}
                    className={`flex-1 p-2 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <button
                    onClick={handleAddInternalNote}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-medium flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            <div className={`p-4 border-t flex items-center justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedTicket(null)} className="px-4 py-2 rounded-xl border hover:bg-slate-500/10">
                Cancel
              </button>
              <button onClick={handleUpdateTicket} className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">
                Save & Update Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

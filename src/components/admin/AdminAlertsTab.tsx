import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  Search, 
  CheckCircle2, 
  X, 
  Clock, 
  ShieldAlert,
  RefreshCw,
  MapPin
} from 'lucide-react';
import { AdminAlertItem } from '../../types';

interface AdminAlertsTabProps {
  isDarkMode: boolean;
  alerts: AdminAlertItem[];
  loading: boolean;
  onRefresh: () => void;
  getHeaders: () => Record<string, string>;
}

export const AdminAlertsTab: React.FC<AdminAlertsTabProps> = ({
  isDarkMode,
  alerts,
  loading,
  onRefresh,
  getHeaders
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('HIGH');
  const [category, setCategory] = useState('TRAVEL_ADVISORY');
  const [destination, setDestination] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    try {
      const res = await fetch('/api/admin/alerts', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          title,
          description,
          severity,
          category,
          destination: destination.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to create alert.');
        return;
      }
      setActionSuccess('Travel alert published successfully.');
      setShowAddModal(false);
      setTitle('');
      setDescription('');
      setDestination('');
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  const handleResolveAlert = async (id: number) => {
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/alerts/${id}/resolve`, {
        method: 'POST',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to resolve alert.');
        return;
      }
      setActionSuccess('Alert resolved and marked inactive.');
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  return (
    <div className="space-y-6" id="admin-alerts-view">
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
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Travel & Operational Advisories
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish real-time safety, weather, flight disruption and system advisories to travelers
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Alert</span>
          </button>
          <button onClick={onRefresh} className="p-2 rounded-xl border text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alerts.length === 0 ? (
          <div className="col-span-2 p-8 text-center border rounded-2xl border-dashed text-slate-500">
            No active or archived alerts in database.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-5 rounded-2xl border transition-all ${
                alert.status === 'ACTIVE'
                  ? isDarkMode ? 'bg-slate-900 border-amber-500/30' : 'bg-white border-amber-300 shadow-sm'
                  : isDarkMode ? 'bg-slate-900/50 border-slate-800 opacity-70' : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    alert.severity === 'CRITICAL'
                      ? 'bg-rose-500/10 text-rose-600'
                      : alert.severity === 'HIGH'
                      ? 'bg-amber-500/10 text-amber-600'
                      : 'bg-sky-500/10 text-sky-600'
                  }`}>
                    {alert.severity}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">{alert.category}</span>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  alert.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-500'
                }`}>
                  {alert.status}
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{alert.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{alert.description}</p>

              {alert.destination && (
                <div className="flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-3">
                  <MapPin className="w-3 h-3" />
                  <span>{alert.destination}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 mt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
                <span>{alert.createdAt ? new Date(alert.createdAt).toLocaleString() : ''}</span>
                {alert.status === 'ACTIVE' && (
                  <button
                    onClick={() => handleResolveAlert(alert.id)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 font-semibold"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Alert Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <form
            onSubmit={handleCreateAlert}
            className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Publish Travel Advisory</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Heavy Monsoons in Western Ghats"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Description / Advisory Details</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detailed traveler safety and route advice..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="LOW">LOW</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="TRAVEL_ADVISORY">TRAVEL_ADVISORY</option>
                    <option value="WEATHER">WEATHER</option>
                    <option value="FLIGHT_DISRUPTION">FLIGHT_DISRUPTION</option>
                    <option value="SYSTEM_MAINTENANCE">SYSTEM_MAINTENANCE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Target Destination (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Goa, Ladakh, All India"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-500/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                Publish Advisory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

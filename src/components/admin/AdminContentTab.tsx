import React, { useState } from 'react';
import { 
  MapPin, 
  Hotel, 
  Utensils, 
  Calendar, 
  Plus, 
  Search, 
  X, 
  Trash2, 
  Edit, 
  Check, 
  RefreshCw,
  Star
} from 'lucide-react';

interface AdminContentTabProps {
  isDarkMode: boolean;
  activeSubTab: 'destinations' | 'hotels' | 'restaurants' | 'events';
  onSubTabChange: (sub: 'destinations' | 'hotels' | 'restaurants' | 'events') => void;
  items: any[];
  loading: boolean;
  onRefresh: () => void;
  getHeaders: () => Record<string, string>;
}

export const AdminContentTab: React.FC<AdminContentTabProps> = ({
  isDarkMode,
  activeSubTab,
  onSubTabChange,
  items,
  loading,
  onRefresh,
  getHeaders
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/${activeSubTab}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || `Failed to add ${activeSubTab} item.`);
        return;
      }
      setActionSuccess(`New ${activeSubTab} entry published to PostgreSQL catalog.`);
      setShowAddModal(false);
      setFormData({});
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (!confirm(`Are you sure you want to remove this ${activeSubTab} entry?`)) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/${activeSubTab}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (!res.ok) {
        const data = await res.json();
        setActionError(data.error || 'Deletion failed.');
        return;
      }
      setActionSuccess(`Entry removed from catalog.`);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    }
  };

  return (
    <div className="space-y-6" id="admin-content-view">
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

      {/* Sub tabs and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 w-fit">
          <button
            onClick={() => onSubTabChange('destinations')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'destinations' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Destinations</span>
          </button>
          <button
            onClick={() => onSubTabChange('hotels')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'hotels' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            <Hotel className="w-3.5 h-3.5" />
            <span>Hotels</span>
          </button>
          <button
            onClick={() => onSubTabChange('restaurants')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'restaurants' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Dining</span>
          </button>
          <button
            onClick={() => onSubTabChange('events')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'events' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Festivals</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add {activeSubTab.slice(0, -1)}</span>
          </button>
          <button onClick={onRefresh} className="p-2 rounded-xl border text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid of Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 ? (
          <div className="col-span-full p-8 text-center border rounded-2xl border-dashed text-slate-500">
            No entries found in {activeSubTab} catalog.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between ${
                isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{item.name || item.title}</span>
                  {item.rating && (
                    <span className="flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {item.rating}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {item.description || item.tagline || item.cuisine || item.category || ''}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  {item.state && <span>{item.state}</span>}
                  {item.pricePerNightINR && <span className="text-emerald-600 font-semibold">₹{item.pricePerNightINR.toLocaleString('en-IN')}/night</span>}
                  {item.approxCostForTwo && <span className="text-emerald-600 font-semibold">₹{item.approxCostForTwo.toLocaleString('en-IN')} for two</span>}
                  {item.date && <span>{item.date}</span>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-3 mt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/40 text-rose-600 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <form
            onSubmit={handleAddItem}
            className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">New {activeSubTab.slice(0, -1)}</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Name / Title</label>
                <input
                  type="text"
                  required
                  value={formData.name || formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value, title: e.target.value })}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Description / Tagline</label>
                <textarea
                  rows={2}
                  value={formData.description || formData.tagline || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value, tagline: e.target.value })}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              {activeSubTab === 'hotels' && (
                <div>
                  <label className="block font-medium mb-1">Price Per Night (INR)</label>
                  <input
                    type="number"
                    value={formData.pricePerNightINR || ''}
                    onChange={(e) => setFormData({ ...formData, pricePerNightINR: Number(e.target.value) })}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              )}

              {activeSubTab === 'restaurants' && (
                <div>
                  <label className="block font-medium mb-1">Approx Cost For Two (INR)</label>
                  <input
                    type="number"
                    value={formData.approxCostForTwo || ''}
                    onChange={(e) => setFormData({ ...formData, approxCostForTwo: Number(e.target.value) })}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              )}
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
                Save Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

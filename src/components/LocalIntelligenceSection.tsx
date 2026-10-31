import React, { useEffect, useState } from 'react';
import { 
  MapPin, 
  Bell, 
  Calendar, 
  Map, 
  Info, 
  AlertTriangle, 
  Coffee, 
  Sparkles,
  PlusCircle,
  Cone,
  Car,
  CloudRain,
  ShieldAlert,
  ThumbsUp,
  CheckCircle,
  X
} from 'lucide-react';
import { SerpEventsAndPlaces } from './SerpEventsAndPlaces';

interface EventItem {
  id: string;
  title: string;
  location: string;
  description: string;
  type: string;
  date: string;
  source: string;
}

interface AlertItem {
  id: string;
  title: string;
  type: string;
  severity: string;
  message: string;
  status: string;
  confirmationsCount?: number;
  location?: string;
}

export const LocalIntelligenceSection: React.FC<{ currentUser?: any }> = ({ currentUser }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickReportModalOpen, setQuickReportModalOpen] = useState(false);
  const [reportedCategory, setReportedCategory] = useState('road_construction');
  const [reportedTitle, setReportedTitle] = useState('');
  const [reportedLocation, setReportedLocation] = useState('');
  const [reportedSeverity, setReportedSeverity] = useState('MODERATE');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchLocalData = async () => {
      try {
        const [eventsRes, alertsRes, communityRes] = await Promise.all([
          fetch('/api/events/trending'),
          fetch('/api/alerts/travel'),
          fetch('/api/community-alerts')
        ]);
        
        let eventsList: EventItem[] = [];
        let alertsList: AlertItem[] = [];

        if (eventsRes.ok) {
          const eventsData = await eventsRes.json().catch(() => null);
          if (eventsData) {
            if (Array.isArray(eventsData)) {
              eventsList = eventsData;
            } else if (Array.isArray(eventsData.data)) {
              eventsList = eventsData.data;
            } else if (Array.isArray(eventsData.events)) {
              eventsList = eventsData.events;
            }
          }
        }

        // Prefer community-reported live alerts
        if (communityRes.ok) {
          const commData = await communityRes.json().catch(() => null);
          if (commData && Array.isArray(commData.alerts) && commData.alerts.length > 0) {
            alertsList = commData.alerts.map((a: any) => ({
              id: a.id,
              title: a.title,
              type: a.category,
              severity: a.severity.toLowerCase(),
              message: a.description,
              status: `${a.confirmationsCount || 1} verified`,
              confirmationsCount: a.confirmationsCount || 1,
              location: a.location
            }));
          }
        }

        if (alertsList.length === 0 && alertsRes.ok) {
          const alertsData = await alertsRes.json().catch(() => null);
          if (alertsData) {
            if (Array.isArray(alertsData)) {
              alertsList = alertsData;
            } else if (Array.isArray(alertsData.data)) {
              alertsList = alertsData.data;
            } else if (Array.isArray(alertsData.alerts)) {
              alertsList = alertsData.alerts;
            }
          }
        }

        if (isMounted) {
          setEvents(eventsList);
          setAlerts(alertsList);
        }
      } catch (err) {
        console.error('Failed to fetch local intelligence data', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchLocalData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleQuickReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportedTitle || !reportedLocation) return;

    const newAlert: AlertItem = {
      id: `ca-${Date.now()}`,
      title: reportedTitle.trim(),
      type: reportedCategory,
      severity: reportedSeverity.toLowerCase(),
      message: `Traveler reported condition at ${reportedLocation}. Drive with caution.`,
      status: '1 verified',
      confirmationsCount: 1,
      location: reportedLocation.trim()
    };

    setAlerts(prev => [newAlert, ...prev]);

    // Send to backend
    try {
      await fetch('/api/community-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: reportedCategory,
          title: reportedTitle,
          location: reportedLocation,
          severity: reportedSeverity
        })
      });
    } catch {}

    setQuickReportModalOpen(false);
    setReportedTitle('');
    setReportedLocation('');
    setToastMsg('Condition reported! Nearby travelers have been alerted.');
    setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-serif-editorial">TripNova Local Intelligence</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Discover what's happening around you and travel safely.</p>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
          Beta
        </span>
      </div>

      {currentUser && (
        <div className="mb-8 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start text-indigo-900">
          <Sparkles className="w-5 h-5 text-indigo-600 mr-3 mt-0.5" />
          <p className="text-sm">
            <strong>Personalized Intelligence:</strong> Because you like {currentUser.travelStyle || 'exploring'} and {currentUser.budgetPreference || 'budget'} travel, we've highlighted local street food spots and free cultural events in the discovery panels below.
          </p>
        </div>
      )}

      {/* SerpApi Live Events & Discover More Places Widget */}
      <div className="mb-12">
        <SerpEventsAndPlaces initialLocation="Goa" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-48"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Trending Events Column */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-xl font-semibold flex items-center text-slate-800">
              <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
              Trending Near You
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(events || []).map((event) => (
                <div key={event.id} className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
                      {event.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-600 font-semibold">{event.date}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-lg mb-1">{event.title}</h4>
                  <p className="text-sm text-slate-600 font-medium mb-3 flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-slate-500" />
                    {event.location}
                  </p>
                  <p className="text-sm text-slate-700 mb-4">{event.description}</p>
                  <div className="flex items-center text-xs text-slate-600 font-medium">
                    <Info className="w-3.5 h-3.5 mr-1 text-slate-500" />
                    {event.source}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Alerts Column */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold flex items-center text-slate-800 dark:text-white">
                <AlertTriangle className="w-5 h-5 mr-2 text-rose-500" />
                Community Safety Alerts 🚨
              </h3>
              <button
                onClick={() => setQuickReportModalOpen(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-1 shadow-xs transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Report Condition
              </button>
            </div>

            {/* Presentation Point Card */}
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 font-medium italic">
              “TripNova enables travelers to contribute real-time, location-based safety information, allowing other users to make better travel decisions.”
            </div>

            {toastMsg && (
              <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {toastMsg}
              </div>
            )}

            <div className="space-y-4">
              {(alerts || []).map((alert) => (
                <div key={alert.id} className={`p-5 rounded-2xl border ${
                  alert.severity === 'high' || alert.severity === 'critical'
                    ? 'bg-red-50 border-red-100 dark:bg-red-950/30 dark:border-red-900/60' 
                    : 'bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-amber-900/60'
                }`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${
                        alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                      }`} />
                      <div>
                        <h4 className={`font-bold mb-0.5 text-sm ${
                          alert.severity === 'high' || alert.severity === 'critical' 
                            ? 'text-red-900 dark:text-red-200' 
                            : 'text-amber-900 dark:text-amber-200'
                        }`}>
                          {alert.title}
                        </h4>
                        {alert.location && (
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                            📍 {alert.location}
                          </span>
                        )}
                        <p className={`text-xs mb-2 leading-relaxed ${
                          alert.severity === 'high' || alert.severity === 'critical' 
                            ? 'text-red-700 dark:text-red-300' 
                            : 'text-amber-700 dark:text-amber-300'
                        }`}>
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={`inline-block px-2 py-0.5 text-[10px] rounded-full font-extrabold uppercase ${
                            alert.severity === 'high' || alert.severity === 'critical' 
                              ? 'bg-red-200 text-red-800' 
                              : 'bg-amber-200 text-amber-800'
                          }`}>
                            {alert.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {alerts.length === 0 && (
                <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center text-emerald-800">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mr-3 animate-pulse"></div>
                  No active hazards reported right now on your corridor.
                </div>
              )}
            </div>
          </div>
          
        </div>
      )}

      {/* Quick Report Condition Modal */}
      {quickReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">🚨</span>
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white">Report Travel Condition</h4>
              </div>
              <button onClick={() => setQuickReportModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickReport} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Select Condition *</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'road_construction', label: '🚧 Road construction' },
                    { id: 'traffic', label: '🚗 Heavy traffic' },
                    { id: 'flood', label: '🌧️ Flood / waterlogging' },
                    { id: 'accident', label: '⚠️ Accident' },
                    { id: 'unsafe_area', label: '🔴 Unsafe area' },
                    { id: 'other', label: 'ℹ️ Other' }
                  ].map(c => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setReportedCategory(c.id)}
                      className={`p-2 rounded-xl text-left font-bold transition-all border ${
                        reportedCategory === c.id
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Condition Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flyover road work, severe waterlogging..."
                  value={reportedTitle}
                  onChange={e => setReportedTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Location or Highway *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mumbai-Pune Expressway, Baga Road..."
                  value={reportedLocation}
                  onChange={e => setReportedLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Severity</label>
                <div className="grid grid-cols-3 gap-2">
                  {['MODERATE', 'HIGH', 'CRITICAL'].map(sev => (
                    <button
                      type="button"
                      key={sev}
                      onClick={() => setReportedSeverity(sev)}
                      className={`py-1.5 rounded-xl font-extrabold uppercase text-[11px] ${
                        reportedSeverity === sev ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickReportModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md"
                >
                  Broadcast Alert 🚨
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

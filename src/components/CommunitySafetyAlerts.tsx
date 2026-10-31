import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  Cone, 
  Car, 
  CloudRain, 
  ShieldAlert, 
  MapPin, 
  PlusCircle, 
  ThumbsUp, 
  CheckCircle, 
  Filter, 
  Search, 
  Clock, 
  Camera, 
  X, 
  ExternalLink, 
  Navigation, 
  ShieldCheck, 
  Info,
  ChevronRight
} from 'lucide-react';
import { CommunityAlert, CommunityAlertCategory, UserProfile } from '../types';

interface CommunitySafetyAlertsProps {
  isDarkMode: boolean;
  currentUser: UserProfile | null;
  onOpenAuth?: () => void;
  selectedRouteDestination?: string;
}

export const CATEGORY_CONFIG: Record<CommunityAlertCategory, { label: string; icon: any; color: string; bgLight: string; borderLight: string; bgDark: string }> = {
  road_construction: {
    label: 'Road Construction',
    icon: Cone,
    color: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50',
    borderLight: 'border-amber-200',
    bgDark: 'dark:bg-amber-950/40 dark:border-amber-900/60'
  },
  traffic: {
    label: 'Heavy Traffic',
    icon: Car,
    color: 'text-orange-600 dark:text-orange-400',
    bgLight: 'bg-orange-50',
    borderLight: 'border-orange-200',
    bgDark: 'dark:bg-orange-950/40 dark:border-orange-900/60'
  },
  flood: {
    label: 'Flood / Waterlogging',
    icon: CloudRain,
    color: 'text-cyan-600 dark:text-cyan-400',
    bgLight: 'bg-cyan-50',
    borderLight: 'border-cyan-200',
    bgDark: 'dark:bg-cyan-950/40 dark:border-cyan-900/60'
  },
  accident: {
    label: 'Accident Reported',
    icon: AlertTriangle,
    color: 'text-rose-600 dark:text-rose-400',
    bgLight: 'bg-rose-50',
    borderLight: 'border-rose-200',
    bgDark: 'dark:bg-rose-950/40 dark:border-rose-900/60'
  },
  unsafe_area: {
    label: 'Unsafe Area Alert',
    icon: ShieldAlert,
    color: 'text-red-700 dark:text-red-400',
    bgLight: 'bg-red-50',
    borderLight: 'border-red-200',
    bgDark: 'dark:bg-red-950/40 dark:border-red-900/60'
  },
  other: {
    label: 'Other Condition',
    icon: Info,
    color: 'text-slate-600 dark:text-slate-400',
    bgLight: 'bg-slate-50',
    borderLight: 'border-slate-200',
    bgDark: 'dark:bg-slate-900 dark:border-slate-800'
  }
};

const SEED_ALERTS: CommunityAlert[] = [
  {
    id: 'ca-1',
    code: 'RPT-8291',
    category: 'road_construction',
    title: 'Flyover maintenance near Khandala Ghat',
    location: 'Mumbai-Pune Expressway (Km 62)',
    route: 'Mumbai to Pune',
    description: 'Single lane closed for bridge girder replacement. Expect 20-35 mins delay during daylight hours. Diversion in place through old highway.',
    severity: 'MODERATE',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80',
    reporterName: 'Vikram Joshi (Daily Commuter)',
    reporterEmail: 'vikram.j@gmail.com',
    confirmationsCount: 14,
    userConfirmed: false,
    status: 'Verified',
    createdAt: '25 mins ago'
  },
  {
    id: 'ca-2',
    code: 'RPT-4421',
    category: 'flood',
    title: 'Severe waterlogging at Baga Bridge underpass',
    location: 'Baga-Calangute Link Road, North Goa',
    route: 'Calangute to Baga',
    description: 'High tide combined with sudden downpour caused 1.5 ft water accumulation. Small hatchbacks and two-wheelers advised to take the Arpora inner road instead.',
    severity: 'HIGH',
    imageUrl: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=600&q=80',
    reporterName: 'Priya Sharma (Tourist Guide)',
    reporterEmail: 'priya.guide@gmail.com',
    confirmationsCount: 28,
    userConfirmed: true,
    status: 'Verified',
    createdAt: '1 hour ago'
  },
  {
    id: 'ca-3',
    code: 'RPT-1904',
    category: 'accident',
    title: 'Overturned truck blocking right lane on NH 48',
    location: 'Jaipur-Delhi Highway near Shahpura Toll',
    route: 'Delhi to Jaipur',
    description: 'Container truck overturned. Highway patrol and crane on site clearing debris. Traffic moving at 15 km/h on left lane.',
    severity: 'HIGH',
    imageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80',
    reporterName: 'Amit Verma (Trucker / Transporter)',
    reporterEmail: 'amit.v@logistics.in',
    confirmationsCount: 19,
    userConfirmed: false,
    status: 'Active',
    createdAt: '2 hours ago'
  },
  {
    id: 'ca-4',
    code: 'RPT-3118',
    category: 'traffic',
    title: 'Weekend tourist gridlock near Hadimba Temple junction',
    location: 'Old Manali Road, Himachal Pradesh',
    route: 'Mall Road to Old Manali',
    description: 'Heavy influx of tourist tempo travellers causing complete standstill. Recommend parking near Club House and walking 800m up.',
    severity: 'MODERATE',
    imageUrl: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80',
    reporterName: 'Tenzin Norbu (Local Homestay Owner)',
    reporterEmail: 'tenzin.m@gmail.com',
    confirmationsCount: 9,
    userConfirmed: false,
    status: 'Active',
    createdAt: '3 hours ago'
  },
  {
    id: 'ca-5',
    code: 'RPT-7703',
    category: 'unsafe_area',
    title: 'Unlit stretch and isolated beach path after sunset',
    location: 'South Anjuna Cliff Pathway, Goa',
    route: 'Anjuna Beach south access',
    description: 'Broken solar streetlights for past 3 days. Slippery rocks and stray dogs reported after 8 PM. Solo travelers advised to use main road via German Bakery.',
    severity: 'CRITICAL',
    reporterName: 'Neha Kulkarni (Solo Backpacker)',
    reporterEmail: 'neha.k@gmail.com',
    confirmationsCount: 32,
    userConfirmed: false,
    status: 'Verified',
    createdAt: '5 hours ago'
  }
];

export const CommunitySafetyAlerts: React.FC<CommunitySafetyAlertsProps> = ({
  isDarkMode,
  currentUser,
  onOpenAuth,
  selectedRouteDestination
}) => {
  const [alerts, setAlerts] = useState<CommunityAlert[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tripnova_community_alerts');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return SEED_ALERTS;
        }
      }
    }
    return SEED_ALERTS;
  });

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>(selectedRouteDestination || '');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<string | null>(null);

  // New Report Form State
  const [newCategory, setNewCategory] = useState<CommunityAlertCategory>('road_construction');
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState(selectedRouteDestination ? `${selectedRouteDestination} corridor` : '');
  const [newRoute, setNewRoute] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSeverity, setNewSeverity] = useState<'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'>('MODERATE');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to localStorage and server
  useEffect(() => {
    localStorage.setItem('tripnova_community_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // Fetch real alerts from backend if available
  useEffect(() => {
    fetch('/api/community-alerts')
      .then(r => r.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.alerts) && data.alerts.length > 0) {
          setAlerts(data.alerts);
        }
      })
      .catch(() => {
        // Keep initial seed
      });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleConfirmReport = async (alertId: string | number) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        const isConfirmed = !a.userConfirmed;
        return {
          ...a,
          userConfirmed: isConfirmed,
          confirmationsCount: isConfirmed ? a.confirmationsCount + 1 : Math.max(1, a.confirmationsCount - 1)
        };
      }
      return a;
    }));

    try {
      await fetch(`/api/community-alerts/${alertId}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id })
      });
    } catch {
      // Offline fallback already updated state
    }

    showToast('Thank you! Your verification helps keep travelers safe.');
  };

  const handleResolveReport = async (alertId: string | number) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        return { ...a, status: 'Resolved', resolvedAt: 'Just now' };
      }
      return a;
    }));

    try {
      await fetch(`/api/community-alerts/${alertId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch {
      // Keep state
    }

    showToast('Condition marked as resolved! Updated for nearby travelers.');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) {
      showToast('Please provide a condition title and location.');
      return;
    }

    setSubmitting(true);
    const newReport: CommunityAlert = {
      id: `ca-${Date.now()}`,
      code: `RPT-${Math.floor(1000 + Math.random() * 9000)}`,
      category: newCategory,
      title: newTitle.trim(),
      location: newLocation.trim(),
      route: newRoute.trim() || undefined,
      description: newDescription.trim() || 'Traveler-reported condition. Drive carefully and plan extra time.',
      severity: newSeverity,
      imageUrl: newImageUrl.trim() || undefined,
      reporterName: currentUser ? (currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`.trim()) : 'Verified Traveler',
      reporterEmail: currentUser?.email || 'traveler@tripnova.ai',
      confirmationsCount: 1,
      userConfirmed: true,
      status: 'Active',
      createdAt: 'Just now'
    };

    // Update locally
    setAlerts(prev => [newReport, ...prev]);

    // Push to backend API
    try {
      await fetch('/api/community-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport)
      });
    } catch {
      // Saved in local state
    }

    setSubmitting(false);
    setReportModalOpen(false);
    // Reset form
    setNewTitle('');
    setNewLocation('');
    setNewRoute('');
    setNewDescription('');
    setNewImageUrl('');
    showToast('🚨 Report submitted! Nearby travelers on this corridor have been alerted.');
  };

  const filteredAlerts = alerts.filter(a => {
    const matchesCategory = filterCategory === 'all' || a.category === filterCategory;
    const matchesQuery = !searchQuery.trim() || 
      a.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.route && a.route.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  const activeReportsCount = alerts.filter(a => a.status !== 'Resolved').length;

  return (
    <div className="space-y-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Hero Presentation Header */}
      <div className={`p-6 sm:p-8 rounded-3xl border relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/30 border-slate-800' 
          : 'bg-gradient-to-br from-white via-rose-50/40 to-amber-50/50 border-rose-100 shadow-sm'
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 mb-3">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Community Safety Intelligence 🚨
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif-editorial">
              Crowdsourced Real-Time Travel Conditions
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Report road construction, heavy traffic bottlenecks, waterlogging, or hazards on your route. 
              Community reports update live so every traveler makes safer, informed decisions.
            </p>

            {/* Academic Presentation Point Card */}
            <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 dark:text-amber-200 font-medium italic">
                <strong>Monitoring-II Innovation:</strong> “TripNova enables travelers to contribute real-time, location-based safety information, allowing other users to make better travel decisions.”
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => setReportModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl font-bold text-white bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 transition-all transform active:scale-95 text-sm sm:text-base"
            >
              <PlusCircle className="w-5 h-5" />
              Report Travel Condition
            </button>
          </div>
        </div>
      </div>

      {/* Quick Category Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {(Object.keys(CATEGORY_CONFIG) as CommunityAlertCategory[]).map(catKey => {
          const cfg = CATEGORY_CONFIG[catKey];
          const Icon = cfg.icon;
          const count = alerts.filter(a => a.category === catKey && a.status !== 'Resolved').length;
          const isSelected = filterCategory === catKey;

          return (
            <button
              key={catKey}
              onClick={() => setFilterCategory(isSelected ? 'all' : catKey)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isSelected 
                  ? 'ring-2 ring-rose-500 shadow-md ' + (isDarkMode ? 'bg-slate-800 border-rose-500' : 'bg-rose-50/80 border-rose-400')
                  : isDarkMode 
                    ? 'bg-slate-900 border-slate-800 hover:bg-slate-850' 
                    : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${cfg.color}`} />
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                  count > 0 
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' 
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {count}
                </span>
              </div>
              <div className="mt-2 text-xs font-bold line-clamp-1 text-slate-900 dark:text-white">
                {cfg.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter and Corridor Search Bar */}
      <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by highway, city, or corridor (e.g. Mumbai-Pune, Goa, NH 48)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-rose-500"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {filterCategory !== 'all' && (
            <button
              onClick={() => setFilterCategory('all')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1.5"
            >
              <span>Clear Filter</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
            Showing <strong>{filteredAlerts.length}</strong> reports ({activeReportsCount} active)
          </span>
        </div>
      </div>

      {/* Feed List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredAlerts.map(alert => {
          const cfg = CATEGORY_CONFIG[alert.category] || CATEGORY_CONFIG.other;
          const Icon = cfg.icon;
          const isResolved = alert.status === 'Resolved';

          return (
            <div
              key={alert.id}
              className={`rounded-3xl border p-5 sm:p-6 transition-all flex flex-col justify-between ${
                isResolved
                  ? 'opacity-70 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60'
                  : alert.severity === 'CRITICAL'
                    ? isDarkMode ? 'bg-red-950/20 border-red-900/60' : 'bg-red-50/40 border-red-200 shadow-xs'
                    : alert.severity === 'HIGH'
                      ? isDarkMode ? 'bg-orange-950/20 border-orange-900/60' : 'bg-orange-50/40 border-orange-200'
                      : isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div>
                {/* Header tags */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.bgLight} ${cfg.color} ${cfg.borderLight} border ${cfg.bgDark}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                      alert.severity === 'CRITICAL' ? 'bg-red-600 text-white' :
                      alert.severity === 'HIGH' ? 'bg-rose-500 text-white' :
                      alert.severity === 'MODERATE' ? 'bg-amber-500 text-white' :
                      'bg-blue-600 text-white'
                    }`}>
                      {alert.severity}
                    </span>
                    {alert.status === 'Verified' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                    {isResolved && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Resolved
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    {alert.createdAt}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {alert.title}
                </h3>

                {/* Location & Route */}
                <div className="mt-2 flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                    <MapPin className="w-3.5 h-3.5" />
                    {alert.location}
                  </span>
                  {alert.route && (
                    <span className="flex items-center gap-1 text-slate-500">
                      <Navigation className="w-3 h-3" />
                      Route: {alert.route}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {alert.description}
                </p>

                {/* Optional Attached Photo */}
                {alert.imageUrl && (
                  <div className="mt-3.5">
                    <img
                      src={alert.imageUrl}
                      alt={alert.title}
                      onClick={() => setSelectedPhotoPreview(alert.imageUrl!)}
                      className="w-full h-40 object-cover rounded-2xl cursor-pointer hover:opacity-90 transition-opacity border border-slate-200 dark:border-slate-800 shadow-xs"
                    />
                  </div>
                )}
              </div>

              {/* Footer info & interactive confirm buttons */}
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-slate-500 dark:text-slate-400">
                  Reported by <strong className="text-slate-700 dark:text-slate-300">{alert.reporterName}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleConfirmReport(alert.id)}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                      alert.userConfirmed
                        ? 'bg-rose-500 text-white shadow-xs'
                        : isDarkMode
                          ? 'bg-slate-800 hover:bg-slate-750 text-slate-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${alert.userConfirmed ? 'fill-white' : ''}`} />
                    <span>{alert.confirmationsCount} {alert.confirmationsCount === 1 ? 'Traveler' : 'Travelers'} Confirmed</span>
                  </button>

                  {!isResolved && (
                    <button
                      onClick={() => handleResolveReport(alert.id)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                      title="Mark condition as cleared"
                    >
                      Clear / Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredAlerts.length === 0 && (
          <div className={`col-span-full p-12 text-center rounded-3xl border ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h4 className="text-lg font-bold">No road hazard reports found for this filter</h4>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Routes appear clear! If you are on the road and observe construction, traffic jams, or floods, tap "Report Travel Condition" above.
            </p>
          </div>
        )}
      </div>

      {/* Expanded Photo Preview Modal */}
      {selectedPhotoPreview && (
        <div 
          onClick={() => setSelectedPhotoPreview(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedPhotoPreview(null)}
              className="absolute -top-12 right-0 text-white hover:text-rose-400 p-2"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={selectedPhotoPreview}
              alt="Road Condition Evidence"
              className="w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Manual User Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden my-8 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                  🚨
                </div>
                <div>
                  <h3 className="font-extrabold text-lg">Report Travel Condition</h3>
                  <p className="text-xs text-slate-500">Alert nearby travelers in real-time</p>
                </div>
              </div>
              <button 
                onClick={() => setReportModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="p-6 space-y-4">
              {/* Category Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Condition Type *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(CATEGORY_CONFIG) as CommunityAlertCategory[]).map(catKey => {
                    const cfg = CATEGORY_CONFIG[catKey];
                    const Icon = cfg.icon;
                    const isSelected = newCategory === catKey;

                    return (
                      <button
                        type="button"
                        key={catKey}
                        onClick={() => setNewCategory(catKey)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                          isSelected
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 ring-2 ring-rose-500/20'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Condition Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Major bridge repair, Waterlogging under flyover, Road block..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Location & Route */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Specific Location / Km Marker *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Km 45 Mumbai Expressway"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Corridor / Route (Optional)
                  </label>
                  <div className="relative">
                    <Navigation className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Pune to Mumbai, Goa NH 66"
                      value={newRoute}
                      onChange={(e) => setNewRoute(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Severity Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] as const).map(sev => (
                    <button
                      type="button"
                      key={sev}
                      onClick={() => setNewSeverity(sev)}
                      className={`py-2 rounded-xl text-xs font-extrabold uppercase transition-all ${
                        newSeverity === sev
                          ? sev === 'CRITICAL' ? 'bg-red-600 text-white' :
                            sev === 'HIGH' ? 'bg-rose-500 text-white' :
                            sev === 'MODERATE' ? 'bg-amber-500 text-white' :
                            'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Details & Recommendation
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe delays, detour suggestions, road condition details for fellow travelers..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Optional Photo Attachment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Attach Photo Evidence (Optional)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Camera className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="Paste image URL or choose preset below..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
                {/* Photo quick presets */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold">Presets:</span>
                  <button
                    type="button"
                    onClick={() => setNewImageUrl('https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80')}
                    className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    🚧 Construction
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setNewImageUrl('https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=600&q=80')}
                    className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    🌧️ Waterlogging
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setNewImageUrl('https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80')}
                    className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    🚗 Traffic Jam
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/20 disabled:opacity-50"
                >
                  {submitting ? 'Broadcasting Alert...' : 'Broadcast Safety Report 🚨'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

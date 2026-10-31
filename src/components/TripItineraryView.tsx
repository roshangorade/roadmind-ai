import React, { useState, useEffect } from 'react';
import { TravelItinerary, Activity, ItineraryDay } from '../types';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  Sun, 
  Coffee, 
  Sunrise, 
  Sunset, 
  Moon, 
  Plus, 
  Trash2, 
  Download, 
  Share2, 
  CheckCircle2, 
  ShieldAlert, 
  Sparkles, 
  Navigation, 
  Route as RouteIcon, 
  ExternalLink, 
  Loader2,
  ShieldCheck,
  Star,
  Bed,
  Utensils,
  Car,
  CloudSun,
  Plane,
  Train,
  Bus,
  Wallet,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Info,
  Check
} from 'lucide-react';

interface TripItineraryViewProps {
  itinerary: TravelItinerary;
  isDarkMode: boolean;
  onUpdateItinerary: (updated: TravelItinerary) => void;
}

export const TripItineraryView: React.FC<TripItineraryViewProps> = ({
  itinerary,
  isDarkMode,
  onUpdateItinerary
}) => {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [newActivityModalOpen, setNewActivityModalOpen] = useState(false);
  const [showTransportDetails, setShowTransportDetails] = useState(true);
  const [showEnRouteStops, setShowEnRouteStops] = useState(true);
  const [routeInfo, setRouteInfo] = useState<{ distance?: string; duration?: string; via?: string; mapsUrl?: string; loading: boolean } | null>(null);

  useEffect(() => {
    // If itinerary already has routeDetails or pointToPointJourney, use that
    if (itinerary.pointToPointJourney) {
      setRouteInfo({
        distance: itinerary.pointToPointJourney.formattedDistance,
        duration: itinerary.pointToPointJourney.formattedDuration,
        via: itinerary.pointToPointJourney.highwayCorridor,
        mapsUrl: itinerary.pointToPointJourney.gmapsUrl,
        loading: false
      });
      return;
    }

    if (itinerary.routeDetails) {
      setRouteInfo({
        distance: itinerary.routeDetails.distance,
        duration: itinerary.routeDetails.duration,
        via: itinerary.routeDetails.via,
        mapsUrl: itinerary.routeDetails.gmapsUrl,
        loading: false
      });
      return;
    }

    if (itinerary.origin && itinerary.destination) {
      fetch(`/api/maps/directions?origin=${encodeURIComponent(itinerary.origin)}&destination=${encodeURIComponent(itinerary.destination)}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.routes && data.routes.length > 0) {
            const r = data.routes[0];
            setRouteInfo({
              distance: r.formattedDistance,
              duration: r.formattedDuration,
              via: r.via,
              mapsUrl: data.googleMapsDirectionsUrl,
              loading: false
            });
          }
        })
        .catch(() => {});
    }
  }, [itinerary.origin, itinerary.destination, itinerary.routeDetails, itinerary.pointToPointJourney]);

  // New activity form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState('03:00 PM');
  const [newCategory, setNewCategory] = useState<Activity['category']>('afternoon');
  const [newLocation, setNewLocation] = useState('');
  const [newCost, setNewCost] = useState(500);

  const currentDay = itinerary.days[activeDayIdx] || itinerary.days[0];

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newAct: Activity = {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      title: newTitle,
      description: newDesc || 'Custom added activity.',
      time: newTime,
      category: newCategory,
      locationName: newLocation || itinerary.destination,
      estimatedCostINR: Number(newCost),
      durationHours: 1.5,
      tips: 'Personalized user item'
    };

    const updatedDays = [...itinerary.days];
    updatedDays[activeDayIdx] = {
      ...currentDay,
      activities: [...currentDay.activities, newAct]
    };

    onUpdateItinerary({
      ...itinerary,
      days: updatedDays
    });

    setNewActivityModalOpen(false);
    setNewTitle('');
    setNewDesc('');
  };

  const handleDeleteActivity = (actId: string) => {
    const updatedDays = [...itinerary.days];
    updatedDays[activeDayIdx] = {
      ...currentDay,
      activities: currentDay.activities.filter(a => a.id !== actId)
    };

    onUpdateItinerary({
      ...itinerary,
      days: updatedDays
    });
  };

  const getCategoryBadge = (cat: Activity['category']) => {
    switch (cat) {
      case 'transit':
        return { label: 'Intercity Transit', icon: Navigation, color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800' };
      case 'stay':
        return { label: 'Check-in & Hotel Stay', icon: Bed, color: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800' };
      case 'breakfast':
        return { label: 'Breakfast', icon: Coffee, color: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800' };
      case 'morning':
        return { label: 'Morning Sightseeing', icon: Sunrise, color: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800' };
      case 'lunch':
        return { label: 'Lunch Dining', icon: Coffee, color: 'text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800' };
      case 'afternoon':
        return { label: 'Afternoon Landmark', icon: Sun, color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800' };
      case 'evening':
        return { label: 'Sunset & Market', icon: Sunset, color: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800' };
      case 'dinner':
        return { label: 'Dinner Experience', icon: Moon, color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800' };
      case 'night':
        return { label: 'Night Life', icon: Moon, color: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800' };
      default:
        return { label: 'Activity', icon: MapPin, color: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800' };
    }
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(itinerary, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${itinerary.destination.toLowerCase()}_itinerary.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className={`rounded-2xl p-5 sm:p-7 border shadow-xs transition-all ${
      isDarkMode ? 'bg-[#131E32] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      {/* Itinerary Header Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 mb-5 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{itinerary.validationStatus || 'VERIFIED DESTINATION'}</span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold capitalize">
              • {itinerary.budgetTier} Tier • {itinerary.travelStyle}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{itinerary.title}</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium mt-1">
            From <span className="font-bold text-slate-900 dark:text-slate-200">{itinerary.origin}</span> to{' '}
            <span className="font-bold text-slate-900 dark:text-slate-200">{itinerary.destination}</span> • {itinerary.durationDays} Days • {itinerary.travelersCount} Travelers
          </p>

          {/* Route Info & Weather Preview Row */}
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {routeInfo && (
              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 text-xs font-medium ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <RouteIcon className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{routeInfo.distance || 'Transit Route'}</span>
                {routeInfo.duration && <span>• {routeInfo.duration}</span>}
                {routeInfo.via && <span className="hidden sm:inline">• via {routeInfo.via}</span>}
                {routeInfo.mapsUrl && (
                  <a
                    href={routeInfo.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 dark:text-sky-400 font-bold hover:underline inline-flex items-center gap-0.5 ml-1"
                  >
                    <span>View Map</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            )}

            {itinerary.weatherSummary && (
              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 text-xs font-medium ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <CloudSun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white">{itinerary.weatherSummary.temperature}</span>
                <span>• {itinerary.weatherSummary.condition}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-right mr-3 hidden sm:block">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Estimated Budget</div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white">
              ₹{(itinerary.totalEstimatedCostINR ?? 0).toLocaleString('en-IN')}
            </div>
          </div>

          <button
            onClick={handleExportJSON}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <button
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
              }
            }}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* 1. Point-to-Point Journey Corridor Banner */}
      {itinerary.origin && itinerary.destination && itinerary.origin.toLowerCase() !== itinerary.destination.toLowerCase() && (
        <div className={`p-4 sm:p-5 rounded-2xl border mb-6 transition-all ${
          isDarkMode ? 'bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-indigo-900/50' : 'bg-gradient-to-r from-indigo-50/70 via-sky-50/50 to-white border-indigo-200 shadow-xs'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs shrink-0">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Point-to-Point Corridor
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                    {itinerary.isRoundTrip !== false ? '🔄 Round Trip Journey' : '➡️ One-Way Transit'}
                  </span>
                  {itinerary.pointToPointJourney?.highwayCorridor && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      • {itinerary.pointToPointJourney.highwayCorridor}
                    </span>
                  )}
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5 flex-wrap">
                  <span>{itinerary.origin}</span>
                  <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{itinerary.destination}</span>
                  {routeInfo?.distance && (
                    <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 ml-1">
                      ({routeInfo.distance} • {routeInfo.duration || 'Optimal Highway'})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-start lg:self-auto">
              <button
                onClick={() => setShowTransportDetails(!showTransportDetails)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  showTransportDetails
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                <Train className="w-3.5 h-3.5" />
                <span>Transit Options ({itinerary.transportOptions?.length || 4})</span>
              </button>

              {itinerary.enRouteStops && itinerary.enRouteStops.length > 0 && (
                <button
                  onClick={() => setShowEnRouteStops(!showEnRouteStops)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    showEnRouteStops
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>En-Route Halts ({itinerary.enRouteStops.length})</span>
                </button>
              )}

              {routeInfo?.mapsUrl && (
                <a
                  href={routeInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-sky-500" />
                </a>
              )}
            </div>
          </div>

          {/* Intercity Transport Options Comparison Grid */}
          {showTransportDetails && itinerary.transportOptions && itinerary.transportOptions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-indigo-200/60 dark:border-indigo-900/40">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-indigo-500" />
                  Recommended Intercity Transportation Modes
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">
                  Fares calculated for {itinerary.travelersCount} travelers ({itinerary.isRoundTrip !== false ? 'Round Trip' : 'One Way'})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {itinerary.transportOptions.map((opt, oIdx) => {
                  const IconComp = opt.mode === 'flight' ? Plane : opt.mode === 'train' ? Train : opt.mode === 'bus' ? Bus : Car;
                  return (
                    <div
                      key={oIdx}
                      className={`p-3 rounded-xl border relative transition-all ${
                        opt.recommended
                          ? isDarkMode ? 'bg-indigo-950/40 border-indigo-700/80' : 'bg-indigo-50/80 border-indigo-300'
                          : isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
                      }`}
                    >
                      {opt.recommended && (
                        <div className="absolute -top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide bg-indigo-600 text-white shadow-xs">
                          Recommended
                        </div>
                      )}
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {opt.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {opt.duration} travel time
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium line-clamp-2 mb-2">
                        {opt.details}
                      </p>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-[10px] text-slate-500 font-medium">{opt.provider.split(',')[0]}</span>
                        <div className="text-right">
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            ₹{(opt.totalFareINR || opt.estimatedFareINR).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[9px] text-slate-500 block">Total</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* En-Route Highway Halts & Stops */}
          {showEnRouteStops && itinerary.enRouteStops && itinerary.enRouteStops.length > 0 && (
            <div className="mt-4 pt-4 border-t border-indigo-200/60 dark:border-indigo-900/40">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Suitable En-Route Highway Stops along Corridor
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">
                  Rest, food & heritage waypoints
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {itinerary.enRouteStops.map((stop, sIdx) => (
                  <div
                    key={sIdx}
                    className={`p-3.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/80 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {stop.name}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/10">
                        {stop.recommendedDuration}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium mb-2">
                      {stop.description}
                    </p>
                    {stop.highlights && stop.highlights.length > 0 && (
                      <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1 flex-wrap">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Highlights:</span>
                        {stop.highlights.map((h, hIdx) => (
                          <span key={hIdx} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {h}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Budget Allocation & Feasibility Meter */}
      {itinerary.budgetBreakdown && (
        <div className={`p-4 sm:p-5 rounded-2xl border mb-6 ${
          isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-2xs'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-sky-500" />
                Transparent Travel Budget Breakdown
              </span>
              <span className="text-[11px] text-slate-500 font-semibold block">
                Mathematically verified for {itinerary.travelersCount} travelers across {itinerary.durationDays} days
              </span>
            </div>

            {/* Feasibility Badge */}
            {itinerary.budgetFeasibility && (
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1.5 ${
                  itinerary.budgetFeasibility.status === 'within_budget' || itinerary.budgetFeasibility.status === 'surplus'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
                }`}>
                  {itinerary.budgetFeasibility.status === 'within_budget' || itinerary.budgetFeasibility.status === 'surplus' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Within Budget (₹{itinerary.budgetFeasibility.targetBudgetINR.toLocaleString('en-IN')})</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Budget Advisory (Target: ₹{itinerary.budgetFeasibility.targetBudgetINR.toLocaleString('en-IN')})</span>
                    </>
                  )}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs mb-3">
            {/* Intercity Transit */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 mb-1">
                <Navigation className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase">Intercity Transit</span>
              </div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                ₹{(itinerary.budgetBreakdown.intercityTransitINR || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">To/from origin</span>
            </div>

            {/* Accommodation */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 mb-1">
                <Bed className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase">Stays ({Math.max(1, itinerary.durationDays - 1)}N)</span>
              </div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                ₹{(itinerary.budgetBreakdown.accommodationINR || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">{Math.ceil(itinerary.travelersCount / 2)} Room(s)</span>
            </div>

            {/* Meals & Dining */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1">
                <Utensils className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase">Meals & Dining</span>
              </div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                ₹{(itinerary.budgetBreakdown.mealsINR || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">All 3 meals daily</span>
            </div>

            {/* Sightseeing & Tickets */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1">
                <Sunrise className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase">Sightseeing</span>
              </div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                ₹{(itinerary.budgetBreakdown.activitiesINR || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Monuments & entries</span>
            </div>

            {/* Local Transit */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 mb-1">
                <Car className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase">Local Transit</span>
              </div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                ₹{(itinerary.budgetBreakdown.localTransitINR || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Auto/taxis/scooter</span>
            </div>

            {/* Buffer & Total */}
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-sky-500/10 border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 mb-1">
                <Wallet className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase">Grand Total</span>
              </div>
              <div className="font-extrabold text-sm text-indigo-700 dark:text-indigo-300">
                ₹{(itinerary.totalEstimatedCostINR || itinerary.budgetBreakdown.totalINR).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">₹{itinerary.budgetBreakdown.perPersonDailyINR}/day/person</span>
            </div>
          </div>

          {/* Actionable Budget Recommendations */}
          {itinerary.budgetFeasibility && itinerary.budgetFeasibility.recommendations && itinerary.budgetFeasibility.recommendations.length > 0 && (
            <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
              itinerary.budgetFeasibility.status === 'within_budget' || itinerary.budgetFeasibility.status === 'surplus'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
            }`}>
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                {itinerary.budgetFeasibility.recommendations.map((rec, rIdx) => (
                  <p key={rIdx} className="leading-relaxed font-medium">
                    {rec}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
        {(itinerary.days || []).map((day, idx) => (
          <button
            key={day.dayNumber}
            id={`day-tab-${day.dayNumber}`}
            onClick={() => setActiveDayIdx(idx)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 flex items-center gap-2 border cursor-pointer ${
              activeDayIdx === idx
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-600 dark:border-sky-600 shadow-xs'
                : isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Day {day.dayNumber}</span>
          </button>
        ))}
      </div>

      {/* Day Theme & Summary Banner */}
      {currentDay && (
        <div className={`p-4 sm:p-5 rounded-xl border mb-6 ${
          isDarkMode ? 'bg-[#0E172A] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Day {currentDay.dayNumber} Plan
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{currentDay.theme}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed font-medium">
                {currentDay.summary}
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Daily Budget</span>
              <div className="text-base font-bold text-slate-900 dark:text-white">
                ₹{(currentDay.dailyBudgetEstimateINR || 3500).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activities Day-Wise Timeline */}
      <div className="space-y-4 relative before:absolute before:inset-0 before:left-4 sm:before:left-5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {(currentDay?.activities || []).map((act, actIdx) => {
          const catMeta = getCategoryBadge(act.category);
          const CatIcon = catMeta.icon;

          return (
            <div
              key={`${act.id || 'act'}_${actIdx}`}
              className="relative pl-9 sm:pl-12 group transition-all"
            >
              {/* Category Icon Circle on Timeline */}
              <div className={`absolute left-1.5 sm:left-2.5 top-2 -translate-x-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-2xs ${catMeta.color}`}>
                <CatIcon className="w-3 h-3" />
              </div>

              {/* Activity Card */}
              <div className={`p-4 rounded-xl border transition-all ${
                isDarkMode 
                  ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700' 
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-sky-500" />
                        {act.time}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${catMeta.color}`}>
                        {catMeta.label}
                      </span>
                      {act.isVerified && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Verified
                        </span>
                      )}
                      {act.rating && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          {act.rating}
                        </span>
                      )}
                      {act.travelTimeFromPrev && (
                        <span className="text-[11px] text-slate-500 font-medium">
                          • {act.travelTimeFromPrev}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {act.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed font-medium">
                      {act.description}
                    </p>
                  </div>

                  {/* Activity Cost & Delete */}
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      ₹{(act.estimatedCostINR ?? 0).toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleDeleteActivity(act.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors mt-2 cursor-pointer"
                      title="Remove activity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Footer details: Location, Address & Local Tips */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1.5">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span className="font-semibold">{act.locationName}</span>
                    {act.address && (
                      <span className="text-slate-500 text-[11px] hidden md:inline">• {act.address}</span>
                    )}
                  </div>

                  {act.tips && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                      <span>{act.tips}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Activity Button */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          onClick={() => setNewActivityModalOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-transparent cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-sky-500" />
          <span>Add Activity to Day {currentDay?.dayNumber}</span>
        </button>
      </div>

      {/* Local Safety & Packing Hints Banner */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-4 rounded-xl border ${
          isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-emerald-50/50 border-emerald-200'
        }`}>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Destination Checklist
          </h4>
          <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 font-medium">
            {(itinerary.packingChecklist || []).map((item, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`p-4 rounded-xl border ${
          isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-amber-50/50 border-amber-200'
        }`}>
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400 flex items-center gap-1.5 mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            Emergency & Helplines
          </h4>
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 font-medium">
            <div className="flex justify-between"><span>National Emergency / Police:</span> <span className="font-bold text-slate-900 dark:text-white">{itinerary.emergencyContacts?.police || '112'}</span></div>
            <div className="flex justify-between"><span>Tourist Helpline:</span> <span className="font-bold text-slate-900 dark:text-white">{itinerary.emergencyContacts?.touristHelpline || '1363'}</span></div>
            <div className="flex justify-between"><span>Medical Support:</span> <span className="font-bold text-slate-900 dark:text-white">{itinerary.emergencyContacts?.medical || '108'}</span></div>
          </div>
        </div>
      </div>

      {/* Modal for adding custom activity */}
      {newActivityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className={`w-full max-w-md rounded-2xl p-6 border shadow-2xl ${
            isDarkMode ? 'bg-[#131E32] border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`}>
            <h3 className="text-base font-bold mb-4">Add Custom Activity to Day {currentDay?.dayNumber}</h3>
            <form onSubmit={handleAddActivity} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Scuba Dive / Sunset Cocktails"
                  className={`w-full px-3 py-2 rounded-lg border font-medium ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500'}`}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">Time</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g. 04:30 PM"
                    className={`w-full px-3 py-2 rounded-lg border font-medium ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500'}`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Activity['category'])}
                    className={`w-full px-3 py-2 rounded-lg border font-semibold ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="morning">Morning</option>
                    <option value="lunch">Lunch</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                    <option value="dinner">Dinner</option>
                    <option value="night">Night</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">Location Name</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Spot or Restaurant Name"
                  className={`w-full px-3 py-2 rounded-lg border font-medium ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500'}`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">Estimated Cost (INR)</label>
                <input
                  type="number"
                  value={newCost}
                  onChange={(e) => setNewCost(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-lg border font-semibold ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setNewActivityModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold transition-colors cursor-pointer"
                >
                  Add Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

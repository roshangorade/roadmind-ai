import React, { useState, useEffect, useRef } from 'react';
import { Route, Clock, ShieldCheck, CloudSun, Navigation2, Loader2, MapPin, ArrowLeftRight, X, Sparkles } from 'lucide-react';

const POPULAR_SMART_ROUTES = [
  { origin: 'Pune', destination: 'Mumbai' },
  { origin: 'Mumbai', destination: 'Goa' },
  { origin: 'Delhi', destination: 'Jaipur' },
  { origin: 'Delhi', destination: 'Agra' },
  { origin: 'Bengaluru', destination: 'Mysore' },
  { origin: 'Chennai', destination: 'Pondicherry' }
];

export const SmartRouteRecommendation: React.FC = () => {
  const [origin, setOrigin] = useState('Pune');
  const [destination, setDestination] = useState('Mumbai');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Autocomplete suggestions
  const [originSuggestions, setOriginSuggestions] = useState<string[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<string[]>([]);
  const [showOriginDrop, setShowOriginDrop] = useState(false);
  const [showDestDrop, setShowDestDrop] = useState(false);

  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (originRef.current && !originRef.current.contains(e.target as Node)) {
        setShowOriginDrop(false);
      }
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setShowDestDrop(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Origin Autocomplete
  useEffect(() => {
    if (!origin || origin.trim().length < 2) {
      setOriginSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/serp/maps-autocomplete?q=${encodeURIComponent(origin.trim())}`);
        if (res.ok) {
          const data = await res.json();
          if (data.suggestions && Array.isArray(data.suggestions)) {
            const list = data.suggestions.map((s: any) => s.title || s.value || s.description).filter(Boolean);
            setOriginSuggestions(list);
          }
        }
      } catch {
        // Silently handle fallback
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [origin]);

  // Fetch Destination Autocomplete
  useEffect(() => {
    if (!destination || destination.trim().length < 2) {
      setDestSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/serp/maps-autocomplete?q=${encodeURIComponent(destination.trim())}`);
        if (res.ok) {
          const data = await res.json();
          if (data.suggestions && Array.isArray(data.suggestions)) {
            const list = data.suggestions.map((s: any) => s.title || s.value || s.description).filter(Boolean);
            setDestSuggestions(list);
          }
        }
      } catch {
        // Silently handle fallback
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [destination]);

  const handleRecommend = async (e?: React.FormEvent, orig = origin, dest = destination) => {
    if (e) e.preventDefault();
    if (!orig.trim() || !dest.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/routes/smart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin: orig, destination: dest })
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data) {
          if (data.success && data.data) {
            setResult(data.data);
          } else if (data.routes) {
            setResult(data);
          }
        }
      }
    } catch (err) {
      console.error('Failed to get route:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const selectQuickRoute = (orig: string, dest: string) => {
    setOrigin(orig);
    setDestination(dest);
    handleRecommend(undefined, orig, dest);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-300 dark:border-slate-800 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center mr-4">
            <Route className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-serif-editorial">Smart Routing</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Find the safest, fastest routes with live weather & road insights</p>
          </div>
        </div>
      </div>

      {/* Quick Select Route Pills */}
      <div className="mb-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          <span>Popular Routes</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {POPULAR_SMART_ROUTES.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectQuickRoute(r.origin, r.destination)}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium border transition-colors cursor-pointer ${
                origin === r.origin && destination === r.destination
                  ? 'bg-emerald-500 text-white border-emerald-500 font-semibold shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
              }`}
            >
              {r.origin} → {r.destination}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={(e) => handleRecommend(e)} className="mb-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Origin */}
          <div className="sm:col-span-5 relative" ref={originRef}>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              From (Origin)
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
              <input
                type="text"
                value={origin}
                onFocus={() => setShowOriginDrop(true)}
                onChange={(e) => {
                  setOrigin(e.target.value);
                  setShowOriginDrop(true);
                }}
                placeholder="Choose or type origin (e.g. Pune)"
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-semibold"
              />
              {origin && (
                <button
                  type="button"
                  onClick={() => setOrigin('')}
                  className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showOriginDrop && originSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-1.5 max-h-48 overflow-y-auto">
                {originSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setOrigin(s);
                      setShowOriginDrop(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs rounded-lg text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-2 cursor-pointer truncate font-medium"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{s}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="sm:col-span-2 flex justify-center pt-5 sm:pt-4">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap Origin & Destination"
              className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center justify-center shadow-xs cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* Destination */}
          <div className="sm:col-span-5 relative" ref={destRef}>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              To (Destination)
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 text-emerald-600 w-4 h-4" />
              <input
                type="text"
                value={destination}
                onFocus={() => setShowDestDrop(true)}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setShowDestDrop(true);
                }}
                placeholder="Choose or type destination (e.g. Mumbai)"
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-semibold"
              />
              {destination && (
                <button
                  type="button"
                  onClick={() => setDestination('')}
                  className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showDestDrop && destSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-1.5 max-h-48 overflow-y-auto">
                {destSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setDestination(s);
                      setShowDestDrop(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs rounded-lg text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-2 cursor-pointer truncate font-medium"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{s}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading || !origin.trim() || !destination.trim()}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white p-3 rounded-xl transition-colors font-semibold flex justify-center items-center cursor-pointer shadow-xs"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
          <span>{loading ? 'Analyzing Routes...' : 'Find Smart Route'}</span>
        </button>
      </form>

      {result && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-start">
            <Navigation2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mr-3 shrink-0 mt-0.5" />
            <p className="text-emerald-900 dark:text-emerald-200 text-sm font-semibold leading-relaxed">
              {result.reason}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(result.routes || []).map((route: any) => (
              <div 
                key={route.id} 
                className={`p-5 rounded-2xl border transition-all ${
                  route.isRecommended 
                    ? 'bg-white dark:bg-slate-800/90 border-emerald-500 shadow-sm ring-1 ring-emerald-500' 
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-300 dark:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-slate-900 dark:text-white">{route.id}</h3>
                  {route.isRecommended && (
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-1 rounded">
                      Recommended
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm">
                  <div className="flex items-center text-slate-700 dark:text-slate-300 font-medium">
                    <Route className="w-4 h-4 mr-2 text-slate-500" />
                    {route.distance}
                  </div>
                  <div className="flex items-center text-slate-700 dark:text-slate-300 font-medium">
                    <Clock className="w-4 h-4 mr-2 text-slate-500" />
                    {route.time}
                  </div>
                  <div className="flex items-center text-slate-700 dark:text-slate-300 font-medium">
                    <ShieldCheck className="w-4 h-4 mr-2 text-slate-500" />
                    {route.safety}
                  </div>
                  <div className="flex items-center text-slate-700 dark:text-slate-300 font-medium">
                    <CloudSun className="w-4 h-4 mr-2 text-slate-500" />
                    {route.weather}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

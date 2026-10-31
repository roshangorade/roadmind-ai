import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Users, DollarSign, Compass, ArrowRight, MapPin, Bus, Plane, Train, Car, Globe, Search, ExternalLink, X, RefreshCw, Flame, Coins } from 'lucide-react';
import { BudgetTier, TravelStyle } from '../types';

interface HeroSectionProps {
  onGenerateTrip: (query: {
    origin: string;
    destination: string;
    durationDays: number;
    travelersCount: number;
    budgetTier: BudgetTier;
    customBudgetINR?: number;
    isTotalBudget?: boolean;
    travelStyle: TravelStyle;
    interests: string[];
    transportMode: string;
    isRoundTrip?: boolean;
    includeEnRouteStops?: boolean;
  }) => void;
  isDarkMode: boolean;
}

const HERO_IMAGES = [
  { name: 'Leh Ladakh', url: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?q=80&w=1600&auto=format&fit=crop', state: 'Himalayas, India' },
  { name: 'Goa Coast', url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1600&auto=format&fit=crop', state: 'Goa, India' },
  { name: 'Jaipur Pink City', url: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1600&auto=format&fit=crop', state: 'Rajasthan, India' },
  { name: 'Udaipur Palace', url: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?q=80&w=1600&auto=format&fit=crop', state: 'Rajasthan, India' },
  { name: 'Kerala Backwaters', url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1600&auto=format&fit=crop', state: 'Kerala, India' }
];

const INTEREST_TAGS = ['Beaches', 'Mountains', 'Food', 'Culture', 'Photography', 'Nightlife', 'Spiritual', 'Wildlife', 'Shopping', 'Adventure'];

export const HeroSection: React.FC<HeroSectionProps> = ({ onGenerateTrip, isDarkMode }) => {
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  // Form State
  const [origin, setOrigin] = useState('Pune');
  const [destination, setDestination] = useState('Goa');
  const [durationDays, setDurationDays] = useState(4);
  const [travelersCount, setTravelersCount] = useState(2);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('moderate');
  const [customDailyBudget, setCustomDailyBudget] = useState<number>(10000);
  const [budgetInputMode, setBudgetInputMode] = useState<'daily' | 'total'>('total');
  const [travelStyle, setTravelStyle] = useState<TravelStyle>('couple');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Beaches', 'Food', 'Culture']);
  const [transportMode, setTransportMode] = useState('Train');
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [includeEnRouteStops, setIncludeEnRouteStops] = useState(true);

  // Google Search Modal State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleQuery, setGoogleQuery] = useState('');
  const [googleResults, setGoogleResults] = useState<any>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const fetchGoogleSearch = async (queryText: string, targetLoc = destination) => {
    const q = queryText.trim() || `${targetLoc} tourism travel guide festivals attractions 2026 India`;
    setGoogleLoading(true);
    setGoogleError(null);
    try {
      const res = await fetch(
        `/api/serp/google-search?q=${encodeURIComponent(q)}&location=${encodeURIComponent(targetLoc + ', India')}&gl=in&google_domain=google.co.in`
      );
      const data = await res.json();
      if (data && data.success) {
        setGoogleResults(data);
      } else {
        setGoogleError(data?.error || 'No search results returned.');
      }
    } catch (err: any) {
      console.error('Hero Google search failed:', err);
      setGoogleError('Google Search is temporarily unavailable.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleOpenGoogleSearch = (customQuery?: string) => {
    const q = customQuery || `${destination} festivals celebrations and top attractions 2026`;
    setGoogleQuery(q);
    fetchGoogleSearch(q);
    setShowGoogleModal(true);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImgIdx((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSelectTier = (tier: BudgetTier) => {
    setBudgetTier(tier);
    if (tier === 'backpacker') setCustomDailyBudget(1800);
    else if (tier === 'moderate') setCustomDailyBudget(4500);
    else if (tier === 'luxury') setCustomDailyBudget(12500);
  };

  const handleSetCustomAmount = (amount: number) => {
    const safeAmount = Math.max(500, amount);
    setCustomDailyBudget(safeAmount);
    if (safeAmount <= 2200) {
      setBudgetTier('backpacker');
    } else if (safeAmount <= 8000) {
      setBudgetTier('moderate');
    } else {
      setBudgetTier('luxury');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateTrip({
      origin,
      destination,
      durationDays,
      travelersCount,
      budgetTier,
      customBudgetINR: customDailyBudget,
      isTotalBudget: budgetInputMode === 'total',
      travelStyle,
      interests: selectedInterests,
      transportMode,
      isRoundTrip,
      includeEnRouteStops
    });
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center pt-8 pb-16 overflow-hidden">
      {/* Background Image Carousel with Overlay */}
      {HERO_IMAGES.map((img, idx) => (
        <div
          key={img.name}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentImgIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{
            backgroundImage: `url('${img.url}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className={`absolute inset-0 ${
            isDarkMode 
              ? 'bg-gradient-to-b from-slate-950/80 via-slate-900/85 to-slate-950' 
              : 'bg-gradient-to-b from-slate-900/60 via-slate-900/70 to-slate-950/90'
          }`} />
        </div>
      ))}

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
        {/* Top Tagline */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium mb-5 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
          <span>Intelligent Travel Planner & Itinerary Engine</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto mb-4 drop-shadow-sm">
          Plan Your Next Journey Easily with <span className="text-sky-400">TripNova AI</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto mb-8 font-normal leading-relaxed drop-shadow-xs">
          Intelligent day-wise itineraries, verified local stays, live flight comparisons, and curated food trails tailored to your style and budget.
        </p>

        {/* Intelligent Travel Planner Card */}
        <div className={`max-w-4xl mx-auto rounded-2xl p-6 sm:p-8 border shadow-xl text-left transition-all ${
          isDarkMode 
            ? 'bg-[#131E32]/95 border-slate-800 text-white shadow-black/40' 
            : 'bg-white/98 border-slate-200/90 text-slate-900 shadow-xl shadow-slate-200/50'
        }`}>
          <div className="flex items-center justify-between mb-5 border-b pb-3 border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Point-to-Point Trip Planner
              </h2>
            </div>
            
            {/* Round Trip vs One-Way Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setIsRoundTrip(true)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  isRoundTrip
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                🔄 Round Trip
              </button>
              <button
                type="button"
                onClick={() => setIsRoundTrip(false)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  !isRoundTrip
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ➡️ One Way
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Quick Point-to-Point Corridor Presets */}
            <div className="flex items-center gap-1.5 flex-wrap pb-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Popular Corridors:</span>
              {[
                { label: 'Pune ➔ Goa (4D • ₹10k • 2 Travelers)', origin: 'Pune', destination: 'Goa', days: 4, travelers: 2, budget: 10000, mode: 'Train' },
                { label: 'Mumbai ➔ Goa (4D)', origin: 'Mumbai', destination: 'Goa', days: 4, travelers: 2, budget: 15000, mode: 'Train' },
                { label: 'Delhi ➔ Jaipur (3D)', origin: 'Delhi', destination: 'Jaipur', days: 3, travelers: 2, budget: 8500, mode: 'Drive' },
                { label: 'Bengaluru ➔ Mysuru (2D)', origin: 'Bengaluru', destination: 'Mysuru', days: 2, travelers: 2, budget: 6000, mode: 'Train' }
              ].map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setOrigin(p.origin);
                    setDestination(p.destination);
                    setDurationDays(p.days);
                    setTravelersCount(p.travelers);
                    setCustomDailyBudget(p.budget);
                    setBudgetInputMode('total');
                    setTransportMode(p.mode);
                    setIsRoundTrip(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
            {/* Row 1: From & Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Starting From (City)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                  <input
                    id="hero-origin-input"
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Mumbai, Delhi, Bengaluru"
                    className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 font-medium placeholder:text-slate-500 ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Destination
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-sky-500" />
                  <input
                    id="hero-destination-input"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Goa, Leh Ladakh, Jaipur, Udaipur"
                    className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 font-medium placeholder:text-slate-500 ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Duration, Travelers, Budget, Style */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Duration (Days)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                  <input
                    id="hero-duration-input"
                    type="number"
                    min={1}
                    max={15}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 font-medium ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Travelers
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                  <input
                    id="hero-travelers-input"
                    type="number"
                    min={1}
                    max={10}
                    value={travelersCount}
                    onChange={(e) => setTravelersCount(Number(e.target.value))}
                    className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 font-medium ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Travel Style
                </label>
                <select
                  id="hero-style-select"
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value as TravelStyle)}
                  className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 font-medium cursor-pointer ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="couple">Couple</option>
                  <option value="solo">Solo</option>
                  <option value="family">Family</option>
                  <option value="friends">Friends Group</option>
                  <option value="adventure">Thrill Seekers</option>
                </select>
              </div>
            </div>

            {/* Interactive Budget Tier Choice Selector & Custom Freedom Input */}
            <div className="pt-1 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span>Choose Your Budget Tier or Enter Custom Amount</span>
                </label>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Est. Trip Total:{' '}
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                    ₹{(customDailyBudget * durationDays * travelersCount).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* 4 Tier Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  {
                    id: 'backpacker',
                    name: 'Backpacker',
                    icon: '🎒',
                    dailyRate: '₹1,800/day',
                    subtext: 'Hostels, street eats, local transit',
                    color: 'from-amber-500/10 to-orange-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                  },
                  {
                    id: 'moderate',
                    name: 'Moderate',
                    icon: '🌟',
                    dailyRate: '₹4,500/day',
                    subtext: '3-4★ hotels, cafes, private cabs',
                    color: 'from-blue-500/10 to-indigo-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
                  },
                  {
                    id: 'luxury',
                    name: 'Luxury',
                    icon: '👑',
                    dailyRate: '₹12,500+/day',
                    subtext: '5★ Resorts, fine dining, VIP tours',
                    color: 'from-purple-500/10 to-pink-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400'
                  },
                  {
                    id: 'custom',
                    name: 'Custom Budget',
                    icon: '⚡',
                    dailyRate: `₹${customDailyBudget.toLocaleString('en-IN')}/d`,
                    subtext: 'Type any budget you want',
                    color: 'from-emerald-500/10 to-teal-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  }
                ].map((tier) => {
                  const isSelected = budgetTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleSelectTier(tier.id as BudgetTier)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? `bg-gradient-to-br ${tier.color} ring-2 ring-slate-900 dark:ring-sky-500 font-semibold shadow-xs`
                          : isDarkMode
                          ? 'bg-slate-900/90 border-slate-700/80 hover:border-slate-600 text-slate-300'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{tier.icon}</span>
                        <span className="text-[11px] font-bold opacity-90">{tier.dailyRate}</span>
                      </div>
                      <div className="text-xs font-bold leading-tight">{tier.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug line-clamp-1">
                        {tier.subtext}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Direct Amount Input & Quick Budget Chips */}
              <div className={`p-3 rounded-xl border transition-colors ${
                isDarkMode ? 'bg-slate-900/80 border-slate-700/80' : 'bg-slate-50/90 border-slate-200/90'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {budgetInputMode === 'daily' ? 'Daily Budget / Person:' : 'Total Trip Budget:'}
                    </span>
                    <div className="inline-flex rounded-lg bg-slate-200 dark:bg-slate-800 p-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setBudgetInputMode('daily')}
                        className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                          budgetInputMode === 'daily'
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Per Day
                      </button>
                      <button
                        type="button"
                        onClick={() => setBudgetInputMode('total')}
                        className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                          budgetInputMode === 'total'
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Total Trip
                      </button>
                    </div>
                  </div>

                  {/* Direct Numeric Input with Rupee symbol and +/- stepper buttons */}
                  <div className="flex items-center gap-1.5 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleSetCustomAmount(customDailyBudget - 500)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shadow-2xs"
                      title="Decrease by ₹500"
                    >
                      -
                    </button>
                    <div className="relative flex items-center">
                      <span className="absolute left-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">₹</span>
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={
                          budgetInputMode === 'daily'
                            ? customDailyBudget
                            : customDailyBudget * durationDays * travelersCount
                        }
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          if (budgetInputMode === 'daily') {
                            handleSetCustomAmount(val);
                          } else {
                            const perDay = Math.round(val / Math.max(1, durationDays * travelersCount));
                            handleSetCustomAmount(perDay);
                          }
                        }}
                        className={`w-28 pl-6 pr-2 py-1 text-xs font-bold rounded-lg border focus:ring-2 focus:ring-sky-500 focus:outline-hidden ${
                          isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                        placeholder="e.g. 2000"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSetCustomAmount(customDailyBudget + 500)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shadow-2xs"
                      title="Increase by ₹500"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Quick Presets Freedom Chips (e.g., 1000, 2000, 3000, etc.) */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 mr-1">Quick Choices:</span>
                  {[1000, 1500, 2000, 3000, 4500, 7000, 12500].map((amt) => {
                    const isCurrent = customDailyBudget === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleSetCustomAmount(amt)}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer border ${
                          isCurrent
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : isDarkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs'
                        }`}
                      >
                        ₹{amt >= 1000 ? `${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}k` : amt}/d
                      </button>
                    );
                  })}
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-auto hidden sm:inline font-medium">
                    = ₹{(customDailyBudget * durationDays * travelersCount).toLocaleString('en-IN')} total
                  </span>
                </div>
              </div>
            </div>

            {/* Row 3: Transport Preference & Interests */}
            <div>
              <label className="block text-xs font-semibold mb-2 text-slate-700 dark:text-slate-300">
                Interests & Travel Vibe
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_TAGS.map(tag => {
                  const isSelected = selectedInterests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs'
                          : isDarkMode
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 4: Generate Action Button & Google Search Integration */}
            <div className="pt-2 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  id="hero-generate-trip-button"
                  type="submit"
                  className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-slate-800 hover:via-indigo-900 hover:to-slate-800 dark:from-sky-600 dark:via-blue-600 dark:to-indigo-600 dark:hover:from-sky-500 dark:hover:via-blue-500 dark:hover:to-indigo-500 text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 transition-all cursor-pointer border border-white/10"
                >
                  <Sparkles className="w-4 h-4 text-sky-400 dark:text-sky-200 animate-pulse" />
                  <span>Generate Smart Day-Wise Itinerary</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="hero-google-search-button"
                  type="button"
                  onClick={() => handleOpenGoogleSearch()}
                  className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-rose-600 to-amber-500 hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                  title="Search destination highlights, live festivals and guides on Google"
                >
                  <Globe className="w-4 h-4 text-white" />
                  <span>Google Search</span>
                  <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-black/20 font-semibold uppercase tracking-wider">
                    gl=in
                  </span>
                </button>
              </div>

              {/* Google Search Quick Festival & Attraction Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-500" />
                  <span>Google Searches:</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenGoogleSearch(`${destination} festivals celebrations and events 2026`)}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 font-medium transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>🪔 Festivals in {destination}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenGoogleSearch(`${destination} top places to visit attractions travel guide`)}
                  className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60 font-medium transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>🏛️ Top Attractions</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenGoogleSearch(`${destination} famous local food restaurants street food trails`)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-medium transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>🥘 Food Trails</span>
                </button>
              </div>
            </div>
          </form>

          {/* Quick Suggestions underneath */}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Popular Itineraries:</span>
            <button
              onClick={() => {
                setOrigin('Mumbai');
                setDestination('Goa');
                setDurationDays(3);
                setBudgetTier('moderate');
              }}
              className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white underline font-medium cursor-pointer"
            >
              3-Day Goa Coastal Escape
            </button>
            <span>•</span>
            <button
              onClick={() => {
                setOrigin('Delhi');
                setDestination('Leh Ladakh');
                setDurationDays(6);
                setBudgetTier('moderate');
              }}
              className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white underline font-medium cursor-pointer"
            >
              6-Day Ladakh High Pass
            </button>
            <span>•</span>
            <button
              onClick={() => {
                setOrigin('Bengaluru');
                setDestination('Udaipur');
                setDurationDays(4);
                setBudgetTier('luxury');
              }}
              className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white underline font-medium cursor-pointer"
            >
              4-Day Udaipur Palace Stay
            </button>
          </div>
        </div>
      </div>

      {/* GOOGLE SEARCH MODAL POPUP FOR HERO / DESTINATION / FESTIVALS */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[85vh] flex flex-col text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-r from-blue-600 via-rose-600 to-amber-500 text-white flex items-center justify-center shadow-xs">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Google Search: {destination || 'India'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/20">
                      Google India (gl=in)
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Live travel guides, festival celebrations, top sights and regional info
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGoogleModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (googleQuery.trim()) {
                  fetchGoogleSearch(googleQuery);
                }
              }}
              className="mt-4 flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={googleQuery}
                  onChange={(e) => setGoogleQuery(e.target.value)}
                  placeholder={`Search Google for ${destination} festivals, travel guides, or food...`}
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={googleLoading}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer transition-colors shadow-xs"
              >
                {googleLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Search</span>
              </button>
            </form>

            {/* Preset Query Shortcuts */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {[
                { label: `🪔 ${destination} Festivals`, q: `${destination} festivals celebrations and rituals 2026` },
                { label: `🏛️ Attractions`, q: `${destination} top places to visit sightseeing travel guide` },
                { label: `🥘 Street Food`, q: `${destination} best restaurants street food culinary guide` },
                { label: `🚗 ${origin} to ${destination} Route`, q: `best way to travel from ${origin} to ${destination} route travel options` },
                { label: `📅 3-Day Plan`, q: `${destination} 3 day trip itinerary sightseeing schedule` }
              ].map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setGoogleQuery(preset.q);
                    fetchGoogleSearch(preset.q);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-[11px] font-medium transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/60"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Modal Results Body */}
            <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
              {googleLoading && (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 animate-pulse space-y-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                    </div>
                  ))}
                </div>
              )}

              {googleError && !googleLoading && (
                <div className="p-6 text-center rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium">
                  {googleError}
                </div>
              )}

              {/* Google Knowledge Graph if Available */}
              {googleResults?.knowledge_graph && (
                <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {googleResults.knowledge_graph.title || `${destination} Overview`}
                    </h4>
                    {googleResults.knowledge_graph.type && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-200 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 font-semibold">
                        {googleResults.knowledge_graph.type}
                      </span>
                    )}
                  </div>
                  {googleResults.knowledge_graph.description && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {googleResults.knowledge_graph.description}
                    </p>
                  )}
                </div>
              )}

              {/* Google Organic Search Results */}
              {googleResults?.organic_results && googleResults.organic_results.length > 0 && (
                <div className="space-y-3">
                  {googleResults.organic_results.map((res: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono block mb-0.5">
                            {res.displayed_link || res.link}
                          </span>
                          <a
                            href={res.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <span>{res.title}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {res.snippet}
                          </p>
                        </div>
                        <a
                          href={res.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white text-[11px] font-bold shrink-0 transition-colors"
                        >
                          Visit
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

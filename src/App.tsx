import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TravelCategories } from './components/TravelCategories';
import { PopularDestinations } from './components/PopularDestinations';
import { AIPlannerChat } from './components/AIPlannerChat';
import { HotelsSection } from './components/HotelsSection';
import { FlightsSection } from './components/FlightsSection';
import { FoodSection } from './components/FoodSection';
import { TransportSection } from './components/TransportSection';
import { WeatherWidget } from './components/WeatherWidget';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { DestinationModal } from './components/DestinationModal';
import { MapView } from './components/MapView';
import { AuthModal } from './components/AuthModal';
import { AboutUsModal } from './components/AboutUsModal';
import { Footer } from './components/Footer';
import { LocalIntelligenceSection } from './components/LocalIntelligenceSection';
import { AIFoodDiscovery } from './components/AIFoodDiscovery';
import { SmartRouteRecommendation } from './components/SmartRouteRecommendation';
import { FeedbackForm } from './components/FeedbackForm';
import { GoogleNewsSection } from './components/GoogleNewsSection';
import { CommunitySafetyAlerts } from './components/CommunitySafetyAlerts';
import { TravelHistorySection } from './components/TravelHistorySection';
import { GuardianTravelSafety } from './components/GuardianTravelSafety';
import { FriendTravelDiscovery } from './components/FriendTravelDiscovery';
import { MonitoringPresentationHub } from './components/MonitoringPresentationHub';
import { Destination, TravelItinerary, BudgetTier, TravelStyle, UserProfile } from './types';
import { POPULAR_DESTINATIONS, MOCK_USER_PROFILE } from './data/travelData';
import { Heart, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tripnova_theme');
      if (saved) {
        return saved === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tripnova_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tripnova_theme', 'light');
    }
  }, [isDarkMode]);

  const [currency, setCurrency] = useState('INR');

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>(['goa', 'h1']);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);

  // Saved generated itineraries
  const [savedItineraries, setSavedItineraries] = useState<TravelItinerary[]>([]);
  // Active planner query & currently opened itinerary
  const [plannerQuery, setPlannerQuery] = useState<any>(null);
  const [activeItinerary, setActiveItinerary] = useState<TravelItinerary | null>(null);

  // Selected destination modal
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);

  // Auth & Profile state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tripnova_user');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return MOCK_USER_PROFILE;
        }
      }
    }
    return MOCK_USER_PROFILE;
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalInitialMode, setAuthModalInitialMode] = useState<'signin' | 'signup' | 'admin-signin'>('signin');
  const [aboutUsOpen, setAboutUsOpen] = useState(false);

  const openAuthModal = (mode: 'signin' | 'signup' | 'admin-signin' = 'signin') => {
    setAuthModalInitialMode(mode);
    setAuthModalOpen(true);
  };

  // Fetch initial data from PostgreSQL on mount
  useEffect(() => {
    const token = localStorage.getItem('tripnova_token');
    const authHeaders: Record<string, string> = {};
    if (token) authHeaders['Authorization'] = `Bearer ${token}`;

    // 1. Sync User Profile if logged in
    if (token) {
      fetch('/api/auth/me', { headers: authHeaders })
        .then(res => {
          if (!res.ok) {
            throw new Error('Token expired or invalid');
          }
          return res.json();
        })
        .then(data => {
          if (data && data.success && data.user) {
            setCurrentUser(data.user);
            localStorage.setItem('tripnova_user', JSON.stringify(data.user));
          } else {
            localStorage.removeItem('tripnova_token');
            localStorage.removeItem('tripnova_user');
            setCurrentUser(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('tripnova_token');
          localStorage.removeItem('tripnova_user');
          setCurrentUser(null);
        });
    }

    // 2. Fetch Itineraries from PostgreSQL
    fetch('/api/itineraries', { headers: authHeaders })
      .then(res => res.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.itineraries)) {
          setSavedItineraries(data.itineraries);
        }
      })
      .catch(() => {});

    // 3. Fetch Wishlist/Favorites from PostgreSQL
    fetch('/api/favorites', { headers: authHeaders })
      .then(res => res.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.favorites)) {
          const itemIds = data.favorites.map((f: any) => f.itemId);
          if (itemIds.length > 0) {
            setWishlist(itemIds);
          }
        }
      })
      .catch(() => {});
  }, []);

  const toggleWishlist = async (id: string) => {
    const token = localStorage.getItem('tripnova_token');
    const isPresent = wishlist.includes(id);
    const updated = isPresent ? wishlist.filter(item => item !== id) : [...wishlist, id];
    setWishlist(updated);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          itemType: 'destination',
          itemId: id,
          itemName: id
        })
      });
    } catch {
      // Keep local state
    }
  };

  const handleSaveItinerary = async (itinerary: TravelItinerary) => {
    if (!savedItineraries.some(i => i.id === itinerary.id)) {
      setSavedItineraries(prev => [itinerary, ...prev]);
    }

    // Persist to PostgreSQL backend
    try {
      const token = localStorage.getItem('tripnova_token');
      if (token) {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };

        const res = await fetch('/api/itineraries', {
          method: 'POST',
          headers,
          body: JSON.stringify(itinerary)
        });
        const data = await res.json();
        if (data.success && data.itinerary) {
          const persisted = data.itinerary;
          setSavedItineraries(prev =>
            prev.map(i => i.id === itinerary.id ? { ...i, ...persisted, dbId: persisted.dbId || persisted.id, id: String(persisted.id) } : i)
          );
        }
      }
    } catch (e) {
      console.error('Failed to sync itinerary to database:', e);
    }
  };

  const handleGenerateTripFromHero = (query: {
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
  }) => {
    setPlannerQuery({ ...query, timestamp: Date.now() });
    setActiveTab('ai-planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [flightSearchParams, setFlightSearchParams] = useState<{
    departure: string;
    arrival: string;
    date?: string;
  }>({
    departure: 'BOM',
    arrival: 'DEL'
  });

  const getAirportCodeForDest = (destName: string): string => {
    const lower = destName.toLowerCase();
    if (lower.includes('goa')) return 'GOI';
    if (lower.includes('delhi')) return 'DEL';
    if (lower.includes('mumbai')) return 'BOM';
    if (lower.includes('bengaluru') || lower.includes('bangalore')) return 'BLR';
    if (lower.includes('jaipur')) return 'JAI';
    if (lower.includes('kerala') || lower.includes('kochi') || lower.includes('munnar')) return 'COK';
    if (lower.includes('kashmir') || lower.includes('srinagar')) return 'SXR';
    if (lower.includes('varanasi')) return 'VNS';
    if (lower.includes('kolkata')) return 'CCU';
    if (lower.includes('hyderabad')) return 'HYD';
    if (lower.includes('pune')) return 'PNQ';
    if (lower.includes('ahmedabad')) return 'AMD';
    return 'DEL';
  };

  const handleSearchFlights = (dep = 'BOM', arr = 'DEL', date?: string) => {
    setFlightSearchParams({ departure: dep, arrival: arr, date });
    setActiveTab('flights');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlanDestinationDirect = (destName: string) => {
    handleGenerateTripFromHero({
      origin: 'Mumbai',
      destination: destName,
      durationDays: 4,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple',
      interests: ['Culture', 'Food', 'Scenery'],
      transportMode: 'Flight'
    });
  };

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F8F7F4] text-slate-900'
    }`}>
      {/* Sticky Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        currency={currency}
        setCurrency={setCurrency}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setWishlistDrawerOpen(true)}
        onOpenAuth={(mode) => openAuthModal(mode as any || 'signin')}
        onOpenAboutUs={() => setAboutUsOpen(true)}
        currentUser={currentUser}
      />

      {/* Main Tab Render Views */}
      <main className="pt-16">
        {activeTab === 'home' && (
          <>
            <HeroSection
              onGenerateTrip={handleGenerateTripFromHero}
              isDarkMode={isDarkMode}
            />
            <PopularDestinations
              isDarkMode={isDarkMode}
              onSelectDestination={(dest) => setSelectedDestination(dest)}
              onPlanDestination={handlePlanDestinationDirect}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
            />
            <TravelCategories
              isDarkMode={isDarkMode}
              onSelectDestination={handlePlanDestinationDirect}
            />
            
            {/* Monitoring-II Showcase: Smart Safety, Social & Personalized Travel */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className={`p-6 sm:p-8 rounded-3xl border ${
                isDarkMode 
                  ? 'bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border-indigo-900/50' 
                  : 'bg-gradient-to-br from-indigo-50/60 via-white to-purple-50/60 border-indigo-100 shadow-sm'
              }`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide bg-indigo-600 text-white shadow-xs mb-2">
                      <span>Monitoring-II Innovations</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif-editorial text-slate-900 dark:text-white">
                      Smart Safety, Social & Personalized Travel
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Explore real-time crowdsourced road intelligence, memory history, consent-based guardian safety, and travel buddy discovery.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('monitoring-ii');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 rounded-2xl text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shrink-0 flex items-center gap-1.5 self-start md:self-auto"
                  >
                    <span>View Faculty Presentation Hub</span>
                    <span>→</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Community Safety */}
                  <div
                    onClick={() => {
                      setActiveTab('community-alerts');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-between ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 hover:border-rose-500' : 'bg-white border-slate-200 hover:border-rose-400 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold text-lg mb-3">
                        🚨
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                        Community Safety Alerts
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        User-reported road construction, heavy traffic bottlenecks, waterlogging & hazards.
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-400">
                      <span>Report & View Alerts</span>
                      <span>→</span>
                    </div>
                  </div>

                  {/* Card 2: Travel History */}
                  <div
                    onClick={() => {
                      setActiveTab('travel-history');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-between ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 hover:border-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-bold text-lg mb-3">
                        📍
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                        My Travel History
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Past trips, visited destinations, routes taken, and personalized AI suggestions.
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      <span>Explore Timeline</span>
                      <span>→</span>
                    </div>
                  </div>

                  {/* Card 3: Guardian Mode */}
                  <div
                    onClick={() => {
                      setActiveTab('guardian-mode');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-between ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 hover:border-emerald-500' : 'bg-white border-slate-200 hover:border-emerald-400 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-lg mb-3">
                        👨‍👩‍👧
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                        Guardian Mode
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Consent-based family safety for dependent travelers with 1-tap SOS & check-ins.
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span>Family Safety Hub</span>
                      <span>→</span>
                    </div>
                  </div>

                  {/* Card 4: Friend Discovery */}
                  <div
                    onClick={() => {
                      setActiveTab('friend-discovery');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-between ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 hover:border-cyan-500' : 'bg-white border-slate-200 hover:border-cyan-400 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold text-lg mb-3">
                        👥
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                        Travel Buddies
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Opt-in destination discovery: alerts when travel connections visit the same city.
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      <span>Find Connections</span>
                      <span>→</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <LocalIntelligenceSection currentUser={currentUser} />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <AIFoodDiscovery />
              <SmartRouteRecommendation />
            </div>

            <GoogleNewsSection isDarkMode={isDarkMode} />

            <WeatherWidget isDarkMode={isDarkMode} />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <FeedbackForm />
            </div>
          </>
        )}

        {activeTab === 'map' && (
          <MapView
            isDarkMode={isDarkMode}
            onSelectDestination={handlePlanDestinationDirect}
            onOpenDestinationModal={(dest) => setSelectedDestination(dest)}
          />
        )}

        {activeTab === 'ai-planner' && (
          <AIPlannerChat
            isDarkMode={isDarkMode}
            initialQuery={plannerQuery}
            activeItineraryProp={activeItinerary}
            savedItineraries={savedItineraries}
            onSaveItinerary={(itin) => {
              handleSaveItinerary(itin);
              setActiveItinerary(itin);
            }}
          />
        )}

        {activeTab === 'categories' && (
          <TravelCategories
            isDarkMode={isDarkMode}
            onSelectDestination={handlePlanDestinationDirect}
          />
        )}

        {activeTab === 'hotels' && (
          <HotelsSection
            isDarkMode={isDarkMode}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'flights' && (
          <FlightsSection
            isDarkMode={isDarkMode}
            currency={currency}
            initialDeparture={flightSearchParams.departure}
            initialArrival={flightSearchParams.arrival}
            initialDate={flightSearchParams.date}
          />
        )}

        {activeTab === 'food' && (
          <FoodSection isDarkMode={isDarkMode} />
        )}

        {activeTab === 'transport' && (
          <TransportSection 
            isDarkMode={isDarkMode} 
            onSwitchToFlights={(from, to) => handleSearchFlights(
              from ? getAirportCodeForDest(from) : 'BOM',
              to ? getAirportCodeForDest(to) : 'DEL'
            )}
          />
        )}

        {activeTab === 'news' && (
          <GoogleNewsSection isDarkMode={isDarkMode} />
        )}

        {activeTab === 'community-alerts' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <CommunitySafetyAlerts
              isDarkMode={isDarkMode}
              currentUser={currentUser}
              onOpenAuth={() => openAuthModal('signin')}
            />
          </div>
        )}

        {activeTab === 'travel-history' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <TravelHistorySection
              isDarkMode={isDarkMode}
              currentUser={currentUser}
              onPlanDestination={handlePlanDestinationDirect}
              onOpenItinerary={(itinerary) => {
                setActiveItinerary(itinerary);
                setActiveTab('ai-planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeTab === 'guardian-mode' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <GuardianTravelSafety
              isDarkMode={isDarkMode}
              currentUser={currentUser}
              onOpenAuth={() => openAuthModal('signin')}
            />
          </div>
        )}

        {activeTab === 'friend-discovery' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <FriendTravelDiscovery
              isDarkMode={isDarkMode}
              currentUser={currentUser}
              onOpenAuth={() => openAuthModal('signin')}
              onPlanWithBuddy={handlePlanDestinationDirect}
            />
          </div>
        )}

        {activeTab === 'monitoring-ii' && (
          <MonitoringPresentationHub
            isDarkMode={isDarkMode}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherWidget isDarkMode={isDarkMode} />
        )}

        {activeTab === 'dashboard' && (
          <UserDashboard
            isDarkMode={isDarkMode}
            savedItineraries={savedItineraries}
            onOpenItinerary={(itinerary) => {
              setActiveItinerary(itinerary);
              setActiveTab('ai-planner');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            currentUser={currentUser}
            onUpdateProfile={(updated) => setCurrentUser(updated)}
            onLogout={() => {
              localStorage.removeItem('tripnova_token');
              localStorage.removeItem('tripnova_user');
              setCurrentUser(null);
            }}
            onOpenAuthModal={() => openAuthModal('signin')}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard 
            isDarkMode={isDarkMode} 
            currentUser={currentUser}
            onNavigate={setActiveTab}
            onOpenAuth={openAuthModal}
          />
        )}
      </main>

      {/* Destination Modal Guide */}
      <DestinationModal
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
        onPlanTrip={handlePlanDestinationDirect}
        onSearchFlights={(destName) => handleSearchFlights('BOM', getAirportCodeForDest(destName))}
        isDarkMode={isDarkMode}
      />

      {/* Saved Wishlist Drawer */}
      {wishlistDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-md">
          <div className={`w-full max-w-md h-full p-6 border-l shadow-2xl flex flex-col justify-between ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  <h3 className="font-extrabold text-base">Saved Wishlist ({wishlist.length})</h3>
                </div>
                <button onClick={() => setWishlistDrawerOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {wishlist.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-600 dark:text-slate-400 font-medium">Your wishlist is currently empty.</div>
                ) : (
                  wishlist.map((id) => {
                    const destMatch = POPULAR_DESTINATIONS.find(d => d.id === id);
                    if (destMatch) {
                      return (
                        <div key={id} className="p-3 rounded-2xl border border-slate-300 dark:border-slate-800 flex gap-3 items-center">
                          <img src={destMatch.heroImage} alt={destMatch.name} className="w-14 h-14 rounded-xl object-cover" />
                          <div className="flex-1">
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white">{destMatch.name}</h4>
                            <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">{destMatch.state}</p>
                          </div>
                          <button
                            onClick={() => {
                              setWishlistDrawerOpen(false);
                              handlePlanDestinationDirect(destMatch.name);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Plan
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })
                )}
              </div>
            </div>

            <button
              onClick={() => setWishlistDrawerOpen(false)}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              Close Drawer
            </button>
          </div>
        </div>
      )}

      {/* Auth / Profile Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        isDarkMode={isDarkMode}
        currentUser={currentUser}
        initialMode={authModalInitialMode}
        onLoginSuccess={(user, redirectTab) => {
          setCurrentUser(user);
          if (redirectTab) {
            setActiveTab(redirectTab);
          } else if (user.role === 'ADMIN') {
            setActiveTab('admin');
          }
        }}
        onLogout={() => {
          localStorage.removeItem('tripnova_token');
          localStorage.removeItem('tripnova_user');
          setCurrentUser(null);
        }}
      />

      {/* About Us Info Modal */}
      <AboutUsModal
        isOpen={aboutUsOpen}
        onClose={() => setAboutUsOpen(false)}
        isDarkMode={isDarkMode}
      />

      {/* Universal Footer */}
      <Footer
        isDarkMode={isDarkMode}
        onNavigate={setActiveTab}
        onOpenAboutUs={() => setAboutUsOpen(true)}
      />
    </div>
  );
}

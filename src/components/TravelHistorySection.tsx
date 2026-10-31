import React, { useState } from 'react';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Clock, 
  Sparkles, 
  Award, 
  ShieldCheck, 
  Navigation, 
  Hotel, 
  Plane, 
  Plus, 
  CheckCircle2, 
  Star, 
  ChevronRight, 
  Heart, 
  Camera, 
  TrendingUp,
  X,
  FileText
} from 'lucide-react';
import { TravelHistoryItem, UserProfile } from '../types';

interface TravelHistoryProps {
  isDarkMode: boolean;
  currentUser: UserProfile | null;
  onPlanDestination: (destName: string) => void;
  onOpenItinerary?: (itinerary: any) => void;
}

const SEED_TRAVEL_HISTORY: TravelHistoryItem[] = [
  {
    id: 'th-1',
    title: 'Sunsets & Coastal Shacks in North Goa',
    destination: 'Goa',
    origin: 'Mumbai',
    routeTaken: 'Mumbai ➔ Pune ➔ Kolhapur ➔ Belgaum ➔ Panaji (NH 48 & Chorla Ghat)',
    startDate: '2025-12-18',
    endDate: '2025-12-22',
    durationDays: 4,
    budgetINR: 16500,
    travelStyle: 'couple',
    rating: 5,
    placesVisited: ['Calangute Beach', 'Aguada Fort', 'Chapora Cliff', 'Anjuna Flea Market'],
    hotelStayed: 'Taj Fort Aguada Resort & Heritage Shack',
    flightOrTrain: 'IndiGo 6E-241 (BOM ➔ GOI)',
    photoUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    notes: 'Amazing seafood thali at Vinayak. Chorla Ghat route had light fog in morning. Roads were smooth.',
    safetyReportsContributed: 2
  },
  {
    id: 'th-2',
    title: 'Royal Palaces & Fortresses Heritage Tour',
    destination: 'Jaipur',
    origin: 'Delhi',
    routeTaken: 'Delhi ➔ Gurugram ➔ Shahpura ➔ Jaipur (Delhi-Mumbai Expressway / NH 48)',
    startDate: '2025-11-04',
    endDate: '2025-11-07',
    durationDays: 3,
    budgetINR: 12800,
    travelStyle: 'family',
    rating: 5,
    placesVisited: ['Amber Palace', 'Hawa Mahal', 'City Palace', 'Nahargarh Sunset Point'],
    hotelStayed: 'The Raj Palace Heritage Hotel',
    flightOrTrain: 'Self-Drive Express Highway (3h 30m)',
    photoUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
    notes: 'Expressway makes Delhi-Jaipur super comfortable. Reported road construction near Shahpura toll on TripNova.',
    safetyReportsContributed: 1
  },
  {
    id: 'th-3',
    title: 'Tea Plantations & Mist in Nilgiris',
    destination: 'Ooty & Coonoor',
    origin: 'Bengaluru',
    routeTaken: 'Bengaluru ➔ Mysuru ➔ Bandipur Tiger Reserve ➔ Masinagudi 36 Hairpin Bends ➔ Ooty',
    startDate: '2025-08-12',
    endDate: '2025-08-16',
    durationDays: 4,
    budgetINR: 14200,
    travelStyle: 'adventure',
    rating: 4,
    placesVisited: ['Doddabetta Peak', 'Pykara Lake', 'Botanical Gardens', 'Dolphin Nose Coonoor'],
    hotelStayed: 'Savoy - IHCL SeleQtions Ooty',
    photoUrl: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80',
    notes: 'Bandipur morning safari was lucky with elephant sightings. Hairpin bends require alert driving in monsoon.',
    safetyReportsContributed: 2
  }
];

export const TravelHistorySection: React.FC<TravelHistoryProps> = ({
  isDarkMode,
  currentUser,
  onPlanDestination,
  onOpenItinerary
}) => {
  const [historyItems, setHistoryItems] = useState<TravelHistoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tripnova_travel_history');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return SEED_TRAVEL_HISTORY;
        }
      }
    }
    return SEED_TRAVEL_HISTORY;
  });

  const [activeTab, setActiveTab] = useState<'trips' | 'destinations' | 'routes' | 'reports'>('trips');
  const [addTripModalOpen, setAddTripModalOpen] = useState(false);
  const [selectedTripDetails, setSelectedTripDetails] = useState<TravelHistoryItem | null>(null);

  // Form state for adding past trip
  const [formTitle, setFormTitle] = useState('');
  const [formDestination, setFormDestination] = useState('');
  const [formOrigin, setFormOrigin] = useState('Mumbai');
  const [formRoute, setFormRoute] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formDuration, setFormDuration] = useState(3);
  const [formBudget, setFormBudget] = useState(12000);
  const [formNotes, setFormNotes] = useState('');
  const [formPlaces, setFormPlaces] = useState('');

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formDestination) return;

    const newTrip: TravelHistoryItem = {
      id: `th-${Date.now()}`,
      title: formTitle.trim(),
      destination: formDestination.trim(),
      origin: formOrigin.trim() || 'Mumbai',
      routeTaken: formRoute.trim() || `${formOrigin} to ${formDestination}`,
      startDate: formStartDate || new Date().toISOString().split('T')[0],
      endDate: formStartDate || new Date().toISOString().split('T')[0],
      durationDays: Number(formDuration) || 3,
      budgetINR: Number(formBudget) || 10000,
      travelStyle: 'couple',
      rating: 5,
      placesVisited: formPlaces ? formPlaces.split(',').map(p => p.trim()) : [formDestination],
      photoUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      notes: formNotes.trim(),
      safetyReportsContributed: 0
    };

    const updated = [newTrip, ...historyItems];
    setHistoryItems(updated);
    localStorage.setItem('tripnova_travel_history', JSON.stringify(updated));
    setAddTripModalOpen(false);

    // Reset
    setFormTitle('');
    setFormDestination('');
    setFormRoute('');
    setFormNotes('');
    setFormPlaces('');
  };

  // Stats calculation
  const totalTrips = historyItems.length;
  const uniqueDestinations: string[] = Array.from(new Set(historyItems.map(h => h.destination)));
  const totalDaysTraveled = historyItems.reduce((acc, h) => acc + h.durationDays, 0);
  const totalBudgetSpent = historyItems.reduce((acc, h) => acc + h.budgetINR, 0);
  const totalSafetyReports = historyItems.reduce((acc, h) => acc + (h.safetyReportsContributed || 0), 0);

  // Personalized recommendations deduced from travel history
  const personalizedRecommendations = [
    {
      title: 'Because you loved Goa & Coastal Konkan',
      destination: 'Gokarna & Murudeshwar',
      tagline: 'Pristine quiet beaches, cliff shacks, and temple coastlines',
      avgCost: '₹14,000 for 4 days',
      matchScore: '96% Preference Match',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Because you visited Jaipur heritage sites',
      destination: 'Udaipur - The Lake City',
      tagline: 'Lake Pichola sunset boat rides and magnificent royal Mewar palaces',
      avgCost: '₹16,500 for 3 days',
      matchScore: '94% Preference Match',
      image: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Weekend getaway matching your 3-day history',
      destination: 'Munnar & Alleppey',
      tagline: 'Lush green misty tea estates, backwaters houseboat cruise',
      avgCost: '₹18,000 for 4 days',
      matchScore: '91% Preference Match',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`p-6 sm:p-8 rounded-3xl border ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border-slate-800' 
          : 'bg-gradient-to-br from-white via-indigo-50/40 to-emerald-50/40 border-indigo-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 mb-3">
              <Compass className="w-3.5 h-3.5" />
              Travel Memory & Intelligence 📍
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif-editorial">
              My Travel History & Personalized Insights
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Explore your past destinations, corridors traveled, itineraries, and crowdsourced safety contributions. 
              TripNova uses your verified travel history to continually sharpen personalized AI recommendations.
            </p>
          </div>

          <button
            onClick={() => setAddTripModalOpen(true)}
            className="px-5 py-3 rounded-2xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all shrink-0 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Past Trip Memory
          </button>
        </div>

        {/* Academic / Presentation Callout */}
        <div className="mt-5 p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-900 dark:text-indigo-200 font-medium italic">
            <strong>Monitoring-II Demonstration:</strong> “Travel History tracks past trips, corridors taken, dates, bookings, and submitted safety alerts to build high-precision personalized recommendations.”
          </p>
        </div>

        {/* Aggregate Stats Badges */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
            <span className="text-xs text-slate-500 font-semibold uppercase">Trips Completed</span>
            <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
              {totalTrips} Trips
            </div>
          </div>
          <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
            <span className="text-xs text-slate-500 font-semibold uppercase">Destinations Visited</span>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {uniqueDestinations.length} Cities
            </div>
          </div>
          <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
            <span className="text-xs text-slate-500 font-semibold uppercase">Days On Road</span>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
              {totalDaysTraveled} Days
            </div>
          </div>
          <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
            <span className="text-xs text-slate-500 font-semibold uppercase">Total Traveled</span>
            <div className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
              ₹{(totalBudgetSpent).toLocaleString('en-IN')}
            </div>
          </div>
          <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
            <span className="text-xs text-slate-500 font-semibold uppercase">Safety Reports</span>
            <div className="text-xl sm:text-2xl font-extrabold text-cyan-600 dark:text-cyan-400 mt-1">
              {totalSafetyReports} Alerts
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-1">
        {[
          { id: 'trips', label: 'Previous Trips & Itineraries' },
          { id: 'destinations', label: 'Destinations Visited' },
          { id: 'routes', label: 'Corridors & Routes Taken' },
          { id: 'reports', label: 'My Safety Reports' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 font-bold text-sm rounded-t-2xl whitespace-nowrap transition-all border-b-2 ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Previous Trips */}
      {activeTab === 'trips' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {historyItems.map(trip => (
              <div
                key={trip.id}
                className={`rounded-3xl border overflow-hidden transition-all flex flex-col justify-between ${
                  isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={trip.photoUrl || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80'}
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-900/80 backdrop-blur-md text-white flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      {trip.rating}.0
                    </div>
                    <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-md">
                      {trip.durationDays} Days • {trip.startDate}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                      {trip.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-bold">
                      <MapPin className="w-3.5 h-3.5" />
                      {trip.destination} (From {trip.origin})
                    </div>

                    {/* Route taken */}
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-1">
                        <Navigation className="w-3 h-3 text-indigo-500" />
                        Route Corridor:
                      </span>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                        {trip.routeTaken}
                      </p>
                    </div>

                    {/* Places Visited Tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {trip.placesVisited.slice(0, 3).map((place, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {place}
                        </span>
                      ))}
                      {trip.placesVisited.length > 3 && (
                        <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold text-slate-400">
                          +{trip.placesVisited.length - 3} more
                        </span>
                      )}
                    </div>

                    {trip.notes && (
                      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 italic line-clamp-2">
                        "{trip.notes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Budget Spent</span>
                    <strong className="text-slate-900 dark:text-white font-extrabold text-sm">
                      ₹{trip.budgetINR.toLocaleString('en-IN')}
                    </strong>
                  </div>

                  <button
                    onClick={() => onPlanDestination(trip.destination)}
                    className="px-3.5 py-1.5 rounded-xl font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 flex items-center gap-1 transition-colors"
                  >
                    <span>Revisit with AI</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Destinations Visited */}
      {activeTab === 'destinations' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {uniqueDestinations.map(dest => {
            const tripsInDest = historyItems.filter(h => h.destination === dest);
            const totalDays = tripsInDest.reduce((acc, h) => acc + h.durationDays, 0);

            return (
              <div
                key={dest}
                className={`p-5 rounded-3xl border flex items-center justify-between ${
                  isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-extrabold text-lg">
                    {dest.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{dest}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tripsInDest.length} Trip{tripsInDest.length > 1 ? 's' : ''} • {totalDays} Days total
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onPlanDestination(dest)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                >
                  Plan Next Trip
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Corridors & Routes Taken */}
      {activeTab === 'routes' && (
        <div className="space-y-4">
          {historyItems.map(trip => (
            <div
              key={trip.id}
              className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {trip.origin} ➔ {trip.destination}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono">
                    {trip.routeTaken}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                    <span>Travel Date: {trip.startDate}</span>
                    <span>•</span>
                    <span>Vehicle / Mode: {trip.flightOrTrain || 'Road Transit'}</span>
                  </div>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 self-start sm:self-center shrink-0">
                Route Verified
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: My Safety Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h4 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              Your Community Safety Impact
            </h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              You have submitted <strong>{totalSafetyReports} travel condition alerts</strong> which were confirmed by over 45 other travelers on Indian highways!
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <span className="text-xs font-bold text-amber-600">Road Construction Alert</span>
                <p className="font-semibold text-sm mt-0.5">Flyover work near Khandala Ghat</p>
                <p className="text-xs text-slate-500 mt-1">14 fellow travelers confirmed • Status: Verified</p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <span className="text-xs font-bold text-cyan-600">Flood / Waterlogging Alert</span>
                <p className="font-semibold text-sm mt-0.5">Baga underpass water accumulation</p>
                <p className="text-xs text-slate-500 mt-1">28 fellow travelers confirmed • Status: Verified</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Personalized Recommendations Section Based on Past History */}
      <div className={`p-6 sm:p-8 rounded-3xl border ${
        isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50 border-indigo-100 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
              Personalized Recommendations (Powered by Travel History)
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
            AI Pattern Match
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          Our machine intelligence correlates your visited destinations, budget tiers, and favorite routes to suggest destinations you'll genuinely enjoy.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {personalizedRecommendations.map((rec, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-4 flex flex-col justify-between ${
                isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div>
                <img
                  src={rec.image}
                  alt={rec.destination}
                  className="w-full h-36 object-cover rounded-xl mb-3"
                />
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                  {rec.title}
                </span>
                <h4 className="font-bold text-base text-slate-900 dark:text-white mt-1">
                  {rec.destination}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {rec.tagline}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Estimate</span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{rec.avgCost}</div>
                </div>
                <button
                  onClick={() => onPlanDestination(rec.destination)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-xs"
                >
                  Plan Trip
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Past Trip Modal */}
      {addTripModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-lg rounded-3xl border shadow-2xl p-6 my-8 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-extrabold text-lg">Add Past Trip to History</h3>
              <button onClick={() => setAddTripModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTrip} className="space-y-3.5 mt-4 text-xs">
              <div>
                <label className="block font-bold mb-1 uppercase tracking-wide">Trip Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Goa Monsoon Getaway, Jaipur Royal Palaces"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 uppercase tracking-wide">Destination *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Goa, Jaipur, Manali"
                    value={formDestination}
                    onChange={e => setFormDestination(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase tracking-wide">Origin City</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, Delhi"
                    value={formOrigin}
                    onChange={e => setFormOrigin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase tracking-wide">Route Corridor Taken</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai ➔ Pune ➔ Belgaum ➔ Goa via NH 48"
                  value={formRoute}
                  onChange={e => setFormRoute(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1 uppercase tracking-wide">Start Date</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={e => setFormStartDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase tracking-wide">Days</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={formDuration}
                    onChange={e => setFormDuration(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase tracking-wide">Budget (₹)</label>
                  <input
                    type="number"
                    value={formBudget}
                    onChange={e => setFormBudget(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase tracking-wide">Places / Attractions Visited (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Calangute, Aguada Fort, Chapora"
                  value={formPlaces}
                  onChange={e => setFormPlaces(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase tracking-wide">Trip Notes & Travel Tips</label>
                <textarea
                  rows={2}
                  placeholder="Notes about food, hotel, or driving condition..."
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddTripModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md"
                >
                  Save to History
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

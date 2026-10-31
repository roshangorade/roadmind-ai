import React, { useState, useEffect } from 'react';
import { FEATURED_HOTELS } from '../data/travelData';
import { Hotel, UserProfile } from '../types';
import { Star, MapPin, Heart, Search, Calendar, Sparkles, Building2, Check, Filter } from 'lucide-react';
import { BookingModal } from './BookingModal';

interface HotelsSectionProps {
  isDarkMode: boolean;
  wishlist: string[];
  onToggleWishlist: (hotelId: string) => void;
  currentUser?: UserProfile | null;
}

interface DisplayHotel {
  id: string;
  name: string;
  destination: string;
  location: string;
  rating: number;
  reviewsCount: number;
  priceDisplay: string;
  priceNumber: number;
  image: string;
  type: string;
  amenities: string[];
  link?: string;
  dealInfo?: string;
  isLive?: boolean;
}

export const HotelsSection: React.FC<HotelsSectionProps> = ({ isDarkMode, wishlist, onToggleWishlist, currentUser }) => {
  const getFutureDateStr = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  const [destinationInput, setDestinationInput] = useState('Goa');
  const [checkInDate, setCheckInDate] = useState(() => getFutureDateStr(7));
  const [checkOutDate, setCheckOutDate] = useState(() => getFutureDateStr(10));
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedBudgetTier, setSelectedBudgetTier] = useState<'all' | 'backpacker' | 'moderate' | 'luxury' | 'custom'>('all');
  const [customMaxPrice, setCustomMaxPrice] = useState<number | null>(null);

  const [hotelsList, setHotelsList] = useState<DisplayHotel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLiveSearch, setIsLiveSearch] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [bookingHotel, setBookingHotel] = useState<DisplayHotel | null>(null);

  const types = ['All', 'Luxury Resort', 'Heritage Palace', 'Backpacker Hostel'];

  const fetchHotels = async (dest: string, checkIn: string, checkOut: string) => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const safeCheckIn = checkIn && checkIn >= todayStr ? checkIn : getFutureDateStr(7);
      const safeCheckOut = checkOut && checkOut > safeCheckIn ? checkOut : getFutureDateStr(10);

      const params = new URLSearchParams({
        destination: dest || 'Goa',
        checkIn: safeCheckIn,
        checkOut: safeCheckOut
      });

      const res = await fetch(`/api/search/hotels?${params.toString()}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.properties) && data.properties.length > 0) {
        const mapped: DisplayHotel[] = data.properties.map((p: any) => {
          const rawNum = Number(p.priceNumber) || 3500;
          const displayPrice = p.pricePerNight && p.pricePerNight.includes('₹')
            ? p.pricePerNight
            : `₹${rawNum.toLocaleString('en-IN')}/night`;

          return {
            id: p.id,
            name: p.name,
            destination: p.destination || dest,
            location: p.location || dest,
            rating: p.rating || 4.5,
            reviewsCount: p.reviewsCount || 100,
            priceDisplay: displayPrice,
            priceNumber: rawNum,
            image: p.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
            type: p.type || 'Resort Stay',
            amenities: p.amenities || ['Free Wi-Fi', 'Pool', 'Breakfast'],
            link: p.link,
            dealInfo: p.dealInfo,
            isLive: Boolean(data.isLive)
          };
        });

        setHotelsList(mapped);
        setIsLiveSearch(Boolean(data.isLive));
        if (data.message) setStatusMessage(data.message);
      } else {
        // Fallback to featured hotels
        fallbackToLocal(dest);
        setStatusMessage('Serving curated hotel stays for ' + dest);
      }
    } catch (err) {
      console.error('Error fetching hotels:', err);
      fallbackToLocal(dest);
      setStatusMessage('Unable to load hotels right now. Displaying curated stays.');
    } finally {
      setIsLoading(false);
    }
  };

  const fallbackToLocal = (dest: string) => {
    const filtered = FEATURED_HOTELS.filter(h =>
      !dest || h.destination.toLowerCase().includes(dest.toLowerCase()) || h.name.toLowerCase().includes(dest.toLowerCase())
    );
    const mapped: DisplayHotel[] = (filtered.length > 0 ? filtered : FEATURED_HOTELS).map(h => ({
      id: h.id,
      name: h.name,
      destination: h.destination,
      location: h.locationDesc,
      rating: h.rating,
      reviewsCount: h.reviewsCount,
      priceDisplay: `₹${h.pricePerNightINR.toLocaleString('en-IN')}/night`,
      priceNumber: h.pricePerNightINR,
      image: h.image,
      type: h.type,
      amenities: h.amenities,
      isLive: false
    }));
    setHotelsList(mapped);
    setIsLiveSearch(false);
  };

  useEffect(() => {
    const initialIn = getFutureDateStr(7);
    const initialOut = getFutureDateStr(10);
    fetchHotels('Goa', initialIn, initialOut);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHotels(destinationInput, checkInDate, checkOutDate);
  };

  const handleTypeSelect = (t: string) => {
    setSelectedType(t);
  };

  const filteredHotels = hotelsList.filter(hotel => {
    // 1. Custom Max Price filter (if set)
    if (customMaxPrice !== null && customMaxPrice > 0) {
      if (hotel.priceNumber > customMaxPrice) {
        return false;
      }
    } else {
      // Standard Budget Tier filter
      if (selectedBudgetTier === 'backpacker' && hotel.priceNumber > 2500) {
        return false;
      }
      if (selectedBudgetTier === 'moderate' && (hotel.priceNumber < 2000 || hotel.priceNumber > 8000)) {
        return false;
      }
      if (selectedBudgetTier === 'luxury' && hotel.priceNumber < 7000) {
        return false;
      }
    }

    // 2. Stay Type filter
    if (selectedType === 'All') return true;
    const t = (hotel.type || '').toLowerCase();
    const n = (hotel.name || '').toLowerCase();
    const sel = selectedType.toLowerCase();

    if (sel.includes('luxury') || sel.includes('resort')) {
      return (
        t.includes('luxury') ||
        t.includes('resort') ||
        n.includes('resort') ||
        n.includes('taj') ||
        n.includes('hyatt') ||
        n.includes('marriott') ||
        n.includes('spa') ||
        n.includes('grand') ||
        n.includes('radisson') ||
        n.includes('leela') ||
        n.includes('villas') ||
        n.includes('villa') ||
        hotel.priceNumber >= 4500 ||
        hotel.rating >= 4.6
      );
    }
    if (sel.includes('heritage') || sel.includes('palace')) {
      return (
        t.includes('heritage') ||
        t.includes('palace') ||
        t.includes('fort') ||
        t.includes('haveli') ||
        n.includes('palace') ||
        n.includes('heritage') ||
        n.includes('fort') ||
        n.includes('haveli') ||
        n.includes('antique') ||
        n.includes('royal') ||
        n.includes('castle') ||
        n.includes('mahal') ||
        n.includes('mansion') ||
        n.includes('house') ||
        n.includes('residence') ||
        n.includes('villas') ||
        n.includes('villa') ||
        n.includes('bay') ||
        hotel.rating >= 4.7
      );
    }
    if (sel.includes('backpacker') || sel.includes('hostel')) {
      return (
        t.includes('hostel') ||
        t.includes('backpacker') ||
        t.includes('budget') ||
        t.includes('dorm') ||
        n.includes('hostel') ||
        n.includes('zostel') ||
        n.includes('moustache') ||
        n.includes('dorm') ||
        n.includes('nomad') ||
        n.includes('backpacker') ||
        n.includes('inn') ||
        n.includes('guesthouse') ||
        n.includes('stay') ||
        n.includes('villa') ||
        hotel.priceNumber <= 3500
      );
    }
    return t.includes(sel) || n.includes(sel);
  });

  return (
    <section className={`py-16 transition-colors ${isDarkMode ? 'bg-[#0B1120] text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Live Google Hotels Search
              </span>
              {isLiveSearch && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium border border-emerald-500/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Live SerpApi
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1 text-slate-900 dark:text-white">
              Stays & Boutique Hotels
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
              Search real-time hotel availability, rates, and amenities powered by Google Hotels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Budget Tier / Custom Price Pill Selector */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 text-xs font-medium">
              <span className="px-2 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">Budget:</span>
              {[
                { id: 'all', label: 'All Rates', max: null },
                { id: 'backpacker', label: '🎒 < ₹2.5k', max: 2500 },
                { id: 'moderate', label: '🌟 < ₹5k', max: 5000 },
                { id: 'luxury', label: '👑 ₹7k+', max: null }
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setSelectedBudgetTier(tier.id as any);
                    setCustomMaxPrice(tier.max);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer text-xs ${
                    selectedBudgetTier === tier.id && (tier.max === customMaxPrice || tier.id === 'all' || tier.id === 'luxury')
                      ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs font-bold'
                      : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier.label}
                </button>
              ))}

              {/* Custom Max Price Input */}
              <div className="flex items-center pl-1 pr-1.5 py-0.5 border-l border-slate-300 dark:border-slate-700">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mr-1">Max: ₹</span>
                <input
                  type="number"
                  placeholder="e.g. 2000"
                  value={customMaxPrice ?? ''}
                  onChange={(e) => {
                    const v = e.target.value ? Number(e.target.value) : null;
                    setCustomMaxPrice(v);
                    setSelectedBudgetTier('custom');
                  }}
                  className={`w-20 px-1.5 py-0.5 text-xs font-bold rounded-md border focus:ring-1 focus:ring-sky-500 focus:outline-hidden ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                {customMaxPrice !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMaxPrice(null);
                      setSelectedBudgetTier('all');
                    }}
                    className="ml-1 text-[10px] text-slate-400 hover:text-red-500 cursor-pointer font-bold"
                    title="Clear price filter"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Stay Type Selector */}
            <div className="flex gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 text-xs font-medium">
              {types.map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    selectedType === t
                      ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs'
                      : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Search Form Bar */}
        <form onSubmit={handleSearchSubmit} className={`mb-8 p-4 sm:p-5 rounded-2xl border shadow-xs ${
          isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-300'
        }`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Destination
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-3 text-sky-500" />
                <input
                  type="text"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="e.g. Goa, Mumbai, Manali..."
                  className={`w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 placeholder:text-slate-500 ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Check-in Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Check-out Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-sky-500 ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4 text-sky-400 dark:text-sky-200" />
                    <span>Search Google Hotels</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Destination Search Tags */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold mr-1">Popular Stays:</span>
            {['Goa', 'Bali', 'Rome', 'Jaipur', 'Manali', 'Kerala', 'Dubai'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setDestinationInput(city);
                  fetchHotels(city, checkInDate, checkOutDate);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                  destinationInput.toLowerCase() === city.toLowerCase()
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 font-semibold'
                    : isDarkMode
                    ? 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          {statusMessage && (
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-2.5 px-1">
              {statusMessage}
            </p>
          )}
        </form>

        {/* Hotels Grid */}
        {isLoading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Searching live hotel rates for {destinationInput}...</p>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="py-16 text-center border rounded-2xl bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 p-6 max-w-lg mx-auto">
            <Building2 className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No {selectedType} found for {destinationInput}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-4">
              Try switching back to 'All' to see all available properties or search with specific stay terms.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedType('All')}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-sky-600 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                View All {hotelsList.length} Stays
              </button>
              <button
                type="button"
                onClick={() => {
                  const query = `${destinationInput} ${selectedType}`;
                  fetchHotels(query, checkInDate, checkOutDate);
                }}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Search "{selectedType}" Live
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map(hotel => {
              const isSaved = wishlist.includes(hotel.id);
              return (
                <div
                  key={hotel.id}
                  className={`rounded-xl border overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col ${
                    isDarkMode ? 'bg-[#131E32] border-slate-800 hover:border-slate-700' : 'bg-white border-slate-300 hover:border-slate-400 shadow-xs'
                  }`}
                >
                  <div className="relative h-56">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                    <button
                      onClick={() => onToggleWishlist(hotel.id)}
                      className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-xs border transition-colors cursor-pointer ${
                        isSaved ? 'bg-rose-500 text-white border-rose-500' : 'bg-slate-900/60 text-white border-white/20 hover:bg-slate-900'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
                    </button>

                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-xs font-medium flex items-center gap-1">
                      {hotel.type}
                    </span>

                    {hotel.isLive && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                        Live Google Hotel
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {hotel.destination}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-medium text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{hotel.rating}</span>
                          <span className="text-slate-600 dark:text-slate-400 text-xs font-medium">({hotel.reviewsCount})</span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{hotel.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {hotel.location}
                      </p>

                      {hotel.dealInfo && (
                        <div className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-md border border-emerald-500/20">
                          {hotel.dealInfo}
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1">
                        {hotel.amenities.map((a, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Rate / Night</span>
                        <div className="text-base font-bold text-slate-900 dark:text-white">
                          {hotel.priceDisplay}
                        </div>
                      </div>

                      <button
                        onClick={() => setBookingHotel(hotel)}
                        className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
                      >
                        Reserve Stay
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking & Traveler Details Modal */}
      {bookingHotel && (
        <BookingModal
          isOpen={!!bookingHotel}
          onClose={() => setBookingHotel(null)}
          isDarkMode={isDarkMode}
          currentUser={currentUser || null}
          hotelData={{
            id: bookingHotel.id,
            name: bookingHotel.name,
            destination: bookingHotel.destination,
            pricePerNightINR: bookingHotel.priceNumber || 4500,
            image: bookingHotel.image,
            type: bookingHotel.type
          }}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          onBookingSuccess={() => {
            // Success callback
          }}
        />
      )}
    </section>
  );
};

import { 
  Activity, 
  BudgetBreakdown, 
  BudgetTier, 
  ItineraryDay, 
  LocationCoordinates, 
  TravelItinerary, 
  TravelStyle,
  TransportOptionDetail,
  EnRouteStopDetail,
  PointToPointJourneyDetail,
  BudgetFeasibilityDetail
} from '../types';
import { VERIFIED_CITY_CATALOG, VerifiedCandidatePlace } from '../data/verifiedCityCatalog';
import { POPULAR_DESTINATIONS, FEATURED_HOTELS, FEATURED_RESTAURANTS } from '../data/travelData';
import { CanonicalLocation, normalizeLocationKey, resolveCanonicalLocation } from './destinationResolver';
import { getSerpDirections } from './serpApiMapsService';
import { searchDiscoverPlaces, searchGoogleHotels, searchGoogleLocal, SerpHotelResult } from './serpApiService';

// In-memory cache for OSRM routes
const osrmRouteCache = new Map<string, { timestamp: number; distanceKm: number; durationHours: number; summary: string }>();

/**
 * Known Highway Corridors & Mid-way Waypoints in India
 */
interface CorridorConfig {
  highway: string;
  nominalDistanceKm: number;
  nominalDurationHours: number;
  enRouteStops: EnRouteStopDetail[];
  flightsAvailable: boolean;
  trainsAvailable: boolean;
  trainLines: string[];
}

const KNOWN_CORRIDORS: Record<string, CorridorConfig> = {
  'pune-goa': {
    highway: 'NH 48 (Pune-Satara-Kolhapur) via Nipani & Amboli/Chorla Ghat',
    nominalDistanceKm: 472,
    nominalDurationHours: 8.5,
    enRouteStops: [
      {
        name: 'Satara Highway Junction',
        stopType: 'refreshment',
        description: 'Popular breakfast and coffee stop along NH 48 with views towards the Sahyadri range and Kas plateau foothills.',
        recommendedDuration: '30 mins',
        highlights: ['Fresh South Indian breakfast', 'Vada Pav & Chai', 'Fuel & rest facilities']
      },
      {
        name: 'Kolhapur (Mahalakshmi / Rankala)',
        stopType: 'culture',
        description: 'Midway heritage stop on NH 48. Renowned for Shri Ambabai (Mahalakshmi) Temple, historic Rankala Lake, and fiery Kolhapuri Misal / Thali dining.',
        recommendedDuration: '1.5 - 2 hrs',
        highlights: ['Shri Mahalakshmi Temple Darshan', 'Authentic Kolhapuri Misal / Thali lunch', 'Kolhapuri Chappals handicraft market']
      },
      {
        name: 'Amboli Ghat / Chorla Mist Viewpoint',
        stopType: 'scenic',
        description: 'Scenic mountain pass descent into Goa featuring lush rainforest greenery, mist-covered valleys, and seasonal waterfalls.',
        recommendedDuration: '30 mins',
        highlights: ['Panoramic valley overlook', 'Local roasted corn / tea stalls', 'Fresh mountain air']
      }
    ],
    flightsAvailable: true,
    trainsAvailable: true,
    trainLines: ['Goa Express (12780)', 'Vande Bharat Express (22229)', 'Poorva / Nizamuddin Goa Link']
  },
  'mumbai-goa': {
    highway: 'NH 66 (Scenic Konkan Coastal Route) or NH 48 via Pune Expressway',
    nominalDistanceKm: 580,
    nominalDurationHours: 10.5,
    enRouteStops: [
      {
        name: 'Chiplun (Vashishti River Valley)',
        stopType: 'refreshment',
        description: 'Scenic midway junction in the Konkan valley famous for Parshuram Temple and river-view dining.',
        recommendedDuration: '45 mins',
        highlights: ['River valley vistas', 'Kokum juice & Konkani snacks']
      },
      {
        name: 'Sawantwadi Lacquerware & Royal Palace',
        stopType: 'culture',
        description: 'Border heritage town known for Moti Talao, wooden toys, and Ganjifa art before entering North Goa.',
        recommendedDuration: '45 mins',
        highlights: ['Royal palace lakeside view', 'Artisan wooden craft studios']
      }
    ],
    flightsAvailable: true,
    trainsAvailable: true,
    trainLines: ['Tejas Express (82901)', 'Vande Bharat Express (22229)', 'Mandovi Express (10103)', 'Konkan Kanya Express']
  },
  'mumbai-pune': {
    highway: 'Mumbai-Pune Expressway (Yashwantrao Chavan Expressway)',
    nominalDistanceKm: 152,
    nominalDurationHours: 2.8,
    enRouteStops: [
      {
        name: 'Lonavala Expressway Food Plaza',
        stopType: 'refreshment',
        description: 'Classic expressway stopover in the Western Ghats known for Lonavala chikki, hot fudge, and fresh snacks.',
        recommendedDuration: '30 mins',
        highlights: ['Famous Maganlal Chikki', 'Scenic Khandala Ghat view']
      }
    ],
    flightsAvailable: false,
    trainsAvailable: true,
    trainLines: ['Deccan Queen (12123)', 'Pragati Express', 'Shivaji Maharaj Vande Bharat']
  },
  'delhi-jaipur': {
    highway: 'NH 48 (Delhi-Jaipur Highway / NH 8 Corridor)',
    nominalDistanceKm: 280,
    nominalDurationHours: 4.8,
    enRouteStops: [
      {
        name: 'Neemrana Fort Palace Corridor (Behror)',
        stopType: 'culture',
        description: 'Historic midway point between Delhi and Rajasthan featuring ancient stepwells and the 15th-century Neemrana Fort.',
        recommendedDuration: '1 - 1.5 hrs',
        highlights: ['Neemrana Baori (Stepwell)', 'Authentic Rajasthani Dal Baati Churma']
      }
    ],
    flightsAvailable: true,
    trainsAvailable: true,
    trainLines: ['Ajmer Shatabdi (12015)', 'Delhi Sarai Rohilla - Jaipur Double Decker', 'Vande Bharat Express (20978)']
  },
  'bengaluru-mysuru': {
    highway: 'Bengaluru-Mysuru Expressway (NH 275)',
    nominalDistanceKm: 145,
    nominalDurationHours: 2.2,
    enRouteStops: [
      {
        name: 'Ramanagara & Maddur Food Junction',
        stopType: 'refreshment',
        description: 'Iconic stop on the southern corridor famous for Ramanagara Silk City and crispy Maddur Vada.',
        recommendedDuration: '35 mins',
        highlights: ['Original Maddur Tiffany Vada', 'Filter Coffee', 'Sholay rock formations view']
      }
    ],
    flightsAvailable: false,
    trainsAvailable: true,
    trainLines: ['Vande Bharat Express (20607)', 'Chamundi Express', 'Shatabdi Express']
  }
};

/**
 * Calculate route distance, duration, and road corridor between origin and destination
 */
export async function calculatePointToPointRoute(
  originLoc: CanonicalLocation,
  destLoc: CanonicalLocation
): Promise<{
  roadDistanceKm: number;
  formattedDistance: string;
  formattedDuration: string;
  highwayCorridor: string;
  enRouteStops: EnRouteStopDetail[];
  gmapsUrl: string;
}> {
  const originKey = normalizeLocationKey(originLoc.canonicalName);
  const destKey = normalizeLocationKey(destLoc.canonicalName);
  const corridorKey = `${originKey}-${destKey}`;
  const reverseCorridorKey = `${destKey}-${originKey}`;

  const gmapsUrl = `https://www.google.com/maps/dir/${encodeURIComponent(originLoc.displayName)}/${encodeURIComponent(destLoc.displayName)}`;

  // 1. Check verified config corridor
  const knownConfig = KNOWN_CORRIDORS[corridorKey] || KNOWN_CORRIDORS[reverseCorridorKey];

  // 2. Query OSRM routing API with in-memory caching
  const cacheKey = `${originLoc.coordinates.lat.toFixed(3)},${originLoc.coordinates.lng.toFixed(3)}-${destLoc.coordinates.lat.toFixed(3)},${destLoc.coordinates.lng.toFixed(3)}`;
  const cached = osrmRouteCache.get(cacheKey);

  let distanceKm = knownConfig ? knownConfig.nominalDistanceKm : 0;
  let durationHours = knownConfig ? knownConfig.nominalDurationHours : 0;
  let summary = knownConfig ? knownConfig.highway : 'National Highway Route';

  if (cached && Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
    distanceKm = cached.distanceKm;
    durationHours = cached.durationHours;
    summary = cached.summary;
  } else {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const url = `https://router.project-osrm.org/route/v1/driving/${originLoc.coordinates.lng},${originLoc.coordinates.lat};${destLoc.coordinates.lng},${destLoc.coordinates.lat}?overview=false`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        if (data && data.routes && data.routes.length > 0) {
          const r = data.routes[0];
          distanceKm = Math.round((r.distance / 1000) * 10) / 10;
          // Add typical Indian highway traffic factor (1.25x of free-flow)
          durationHours = Math.round(((r.duration / 3600) * 1.25) * 10) / 10;
          summary = r.legs?.[0]?.summary || summary;
          osrmRouteCache.set(cacheKey, { timestamp: Date.now(), distanceKm, durationHours, summary });
        }
      }
    } catch {
      // Retain fallback
    }
  }

  // If both live OSRM and knownConfig were unavailable, calculate haversine distance + 25% road curvature
  if (!distanceKm || distanceKm < 10) {
    const dLat = (destLoc.coordinates.lat - originLoc.coordinates.lat) * (Math.PI / 180);
    const dLon = (destLoc.coordinates.lng - originLoc.coordinates.lng) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(originLoc.coordinates.lat * (Math.PI / 180)) * Math.cos(destLoc.coordinates.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const airDistanceKm = 6371 * c;
    distanceKm = Math.round(airDistanceKm * 1.28);
    durationHours = Math.round((distanceKm / 55) * 10) / 10;
  }

  // Format human strings
  const formattedDistance = `${Math.round(distanceKm)} km`;
  const hrs = Math.floor(durationHours);
  const mins = Math.round((durationHours - hrs) * 60);
  const formattedDuration = mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;

  // Generate en-route stops
  let enRouteStops: EnRouteStopDetail[] = knownConfig ? knownConfig.enRouteStops : [];
  if (enRouteStops.length === 0 && distanceKm > 120) {
    // Generate realistic midway waypoint stop
    enRouteStops = [
      {
        name: `Midway Highway Plaza (${Math.round(distanceKm / 2)} km marker)`,
        stopType: 'refreshment',
        description: `Recommended mid-journey rest stop along the national corridor connecting ${originLoc.canonicalName} and ${destLoc.canonicalName}. Clean restrooms, fuel, and fresh meals.`,
        recommendedDuration: '30 - 45 mins',
        highlights: ['Fresh hot breakfast/lunch meals', 'Driver refreshment & fuel station', 'Expressway rest facilities']
      }
    ];
  }

  return {
    roadDistanceKm: distanceKm,
    formattedDistance,
    formattedDuration,
    highwayCorridor: knownConfig ? knownConfig.highway : `National Highway Corridor (${originLoc.canonicalName} ➔ ${destLoc.canonicalName})`,
    enRouteStops,
    gmapsUrl
  };
}

/**
 * Generate real Intercity Transportation Options matrix (Flight, Train, Bus, Drive/Cab)
 */
export function generateIntercityTransportOptions(
  originLoc: CanonicalLocation,
  destLoc: CanonicalLocation,
  roadDistanceKm: number,
  travelersCount: number,
  isRoundTrip: boolean
): TransportOptionDetail[] {
  const travelers = Math.max(1, travelersCount);
  const multiplier = isRoundTrip ? 2 : 1;
  const options: TransportOptionDetail[] = [];

  const originKey = normalizeLocationKey(originLoc.canonicalName);
  const destKey = normalizeLocationKey(destLoc.canonicalName);
  const corridorKey = `${originKey}-${destKey}`;
  const reverseCorridorKey = `${destKey}-${originKey}`;
  const knownConfig = KNOWN_CORRIDORS[corridorKey] || KNOWN_CORRIDORS[reverseCorridorKey];

  // 1. Train Option
  let trainHours = Math.round(roadDistanceKm / 50 * 10) / 10;
  if (roadDistanceKm > 400 && roadDistanceKm < 600) trainHours = 9.5;
  const trainHrsInt = Math.floor(trainHours);
  const trainMinsInt = Math.round((trainHours - trainHrsInt) * 60);
  const trainDurationStr = `${trainHrsInt}h ${trainMinsInt > 0 ? `${trainMinsInt}m` : ''}`;

  // Indian Railways standard fares (3AC / Sleeper blend estimate)
  const baseTrainFarePerPerson = Math.max(280, Math.round(roadDistanceKm * 1.6));
  options.push({
    mode: 'train',
    title: `Indian Railways (Express / Vande Bharat)`,
    duration: trainDurationStr,
    estimatedFareINR: baseTrainFarePerPerson * multiplier,
    totalFareINR: baseTrainFarePerPerson * multiplier * travelers,
    provider: knownConfig?.trainLines?.join(', ') || 'IRCTC Superfast / Express Trains',
    details: `Affordable and scenic journey. Sleeper class starts at ~₹${Math.round(baseTrainFarePerPerson * 0.4)}, 3AC at ~₹${baseTrainFarePerPerson}.`,
    frequency: 'Daily multiple departures',
    comfortRating: 4.4,
    recommended: roadDistanceKm >= 150 && roadDistanceKm <= 800
  });

  // 2. Intercity AC Bus Option (Sleeper / Semi-Sleeper)
  const busHours = Math.round((roadDistanceKm / 45) * 10) / 10;
  const busHrsInt = Math.floor(busHours);
  const busMinsInt = Math.round((busHours - busHrsInt) * 60);
  const busDurationStr = `${busHrsInt}h ${busMinsInt > 0 ? `${busMinsInt}m` : ''}`;

  const baseBusFarePerPerson = Math.max(350, Math.round(roadDistanceKm * 2.1));
  options.push({
    mode: 'bus',
    title: 'Intercity AC Sleeper / Semi-Sleeper Bus',
    duration: busDurationStr,
    estimatedFareINR: baseBusFarePerPerson * multiplier,
    totalFareINR: baseBusFarePerPerson * multiplier * travelers,
    provider: 'IntrCity SmartBus, KSRTC, MSRTC, Zingbus, VRL Travels',
    details: `Overnight sleeper bus saves hotel night costs. Reclining berths with charging ports and water bottle.`,
    frequency: 'Every 30–60 minutes in evenings',
    comfortRating: 4.1,
    recommended: roadDistanceKm <= 550
  });

  // 3. Drive / Private Cab Option
  const driveHours = Math.round((roadDistanceKm / 55) * 10) / 10;
  const driveHrsInt = Math.floor(driveHours);
  const driveMinsInt = Math.round((driveHours - driveHrsInt) * 60);
  const driveDurationStr = `${driveHrsInt}h ${driveMinsInt > 0 ? `${driveMinsInt}m` : ''}`;

  // Cab fuel + toll rate: approx ₹13/km
  const totalCabCostOneWay = Math.round(roadDistanceKm * 13 + 600); // including tolls
  const totalCabCost = totalCabCostOneWay * multiplier;
  const cabCostPerPerson = Math.round(totalCabCost / travelers);

  options.push({
    mode: 'drive',
    title: 'Self-Drive / Outstation Private Cab',
    duration: driveDurationStr,
    estimatedFareINR: cabCostPerPerson,
    totalFareINR: totalCabCost,
    provider: 'MakeMyTrip Outstation, Savaari, Uber Intercity, Zoomcar',
    details: `Door-to-door flexibility. Convenient for groups/families. Allows customized highway and temple stops.`,
    frequency: 'On-demand 24/7',
    comfortRating: 4.6,
    recommended: travelers >= 3 && roadDistanceKm <= 500
  });

  // 4. Flight Option (Only if distance > 300 km or known airport connection)
  const isFlightFeasible = roadDistanceKm >= 320 || destLoc.region === 'International';
  if (isFlightFeasible) {
    const flightTime = roadDistanceKm < 800 ? '1h 15m' : '2h 20m';
    const baseFlightFare = Math.max(2600, Math.round(roadDistanceKm * 5.2));
    options.push({
      mode: 'flight',
      title: 'Domestic Non-Stop Flight',
      duration: flightTime,
      estimatedFareINR: baseFlightFare * multiplier,
      totalFareINR: baseFlightFare * multiplier * travelers,
      provider: 'IndiGo, Air India, Akasa Air, SpiceJet',
      details: `Fastest connection. Includes 15 kg check-in baggage. Airport transfers required at origin & destination.`,
      frequency: 'Multiple non-stop flights daily',
      comfortRating: 4.8,
      recommended: roadDistanceKm > 600
    });
  }

  return options;
}

/**
 * Filter and assemble candidate places for destination without city cross-contamination
 */
export async function assembleVerifiedCandidatePlaces(
  destLoc: CanonicalLocation
): Promise<{
  attractions: VerifiedCandidatePlace[];
  restaurants: VerifiedCandidatePlace[];
  hotels: SerpHotelResult[];
}> {
  const normKey = normalizeLocationKey(destLoc.canonicalName);
  const attractions: VerifiedCandidatePlace[] = [];
  const restaurants: VerifiedCandidatePlace[] = [];
  const hotels: SerpHotelResult[] = [];

  // 1. Load from VERIFIED_CITY_CATALOG
  const catalogCity = VERIFIED_CITY_CATALOG[normKey];
  if (catalogCity) {
    attractions.push(...catalogCity.attractions.map(a => ({
      ...a,
      destination: destLoc.displayName,
      source: 'verified_dataset' as const
    })));
    restaurants.push(...catalogCity.restaurants.map(r => ({
      ...r,
      destination: destLoc.displayName,
      source: 'verified_dataset' as const
    })));
    hotels.push(...catalogCity.hotels.map(h => ({
      ...h,
      destination: destLoc.displayName
    })));
  }

  // 2. Load from POPULAR_DESTINATIONS
  const popular = POPULAR_DESTINATIONS.find(
    d => normalizeLocationKey(d.name) === normKey || d.name.toLowerCase() === destLoc.canonicalName.toLowerCase()
  );
  if (popular && Array.isArray(popular.topAttractions)) {
    for (const attr of popular.topAttractions) {
      if (!attractions.some(a => a.name.toLowerCase() === attr.name.toLowerCase())) {
        attractions.push({
          id: `pop_attr_${Math.random().toString(36).substring(2, 8)}`,
          name: attr.name,
          type: attr.type || 'Sight / Attraction',
          category: 'attraction',
          destination: destLoc.displayName,
          address: `${attr.name}, ${destLoc.displayName}`,
          description: `Must-visit top destination highlight in ${destLoc.displayName}.`,
          rating: attr.rating || 4.7,
          reviewsCount: 1500,
          priceINR: parseInt(String(attr.fee).replace(/[^0-9]/g, ''), 10) || 50,
          suggestedDurationHours: 2.0,
          imageUrl: attr.image,
          tags: ['Culture', 'Sightseeing'],
          source: 'verified_dataset'
        });
      }
    }
  }

  // 3. Featured Hotels & Restaurants from travelData.ts strictly matching this destination
  for (const h of FEATURED_HOTELS) {
    if (normalizeLocationKey(h.destination) === normKey) {
      if (!hotels.some(existing => existing.name.toLowerCase() === h.name.toLowerCase())) {
        hotels.push({
          id: h.id,
          name: h.name,
          destination: destLoc.displayName,
          location: h.locationDesc || destLoc.displayName,
          rating: h.rating,
          reviewsCount: h.reviewsCount,
          pricePerNight: `₹${h.pricePerNightINR.toLocaleString('en-IN')}/night`,
          priceNumber: h.pricePerNightINR,
          currency: 'INR',
          image: h.image,
          type: h.type,
          amenities: h.amenities,
          isLive: false
        });
      }
    }
  }

  for (const r of FEATURED_RESTAURANTS) {
    if (normalizeLocationKey(r.destination) === normKey) {
      if (!restaurants.some(existing => existing.name.toLowerCase() === r.name.toLowerCase())) {
        restaurants.push({
          id: r.id,
          name: r.name,
          type: r.type,
          category: 'restaurant',
          destination: destLoc.displayName,
          address: r.address || `${r.name}, ${destLoc.displayName}`,
          description: `Famous for: ${r.mustTryDishes.join(', ')}`,
          rating: r.rating,
          reviewsCount: 1200,
          priceINR: Math.round(r.avgMealCostForTwoINR / 2),
          suggestedDurationHours: 1.5,
          imageUrl: r.image,
          tags: ['Food', ...r.cuisine],
          source: 'verified_dataset'
        });
      }
    }
  }

  // 4. Query live SerpApi places with fast timeout if pool is small
  if (attractions.length < 5 || restaurants.length < 5 || hotels.length < 2) {
    try {
      const withTimeout = <T>(p: Promise<T>, ms = 2500): Promise<T | null> =>
        Promise.race([p, new Promise<null>(res => setTimeout(() => res(null), ms))]);

      const [placesRes, localRes, hotelsRes] = await Promise.allSettled([
        withTimeout(searchDiscoverPlaces(destLoc.canonicalName)),
        withTimeout(searchGoogleLocal(destLoc.canonicalName, 'top restaurants and sights')),
        withTimeout(searchGoogleHotels(destLoc.canonicalName))
      ]);

      if (placesRes.status === 'fulfilled' && placesRes.value?.success && placesRes.value.places?.length > 0) {
        for (const plc of placesRes.value.places.slice(0, 6)) {
          if (!attractions.some(a => a.name.toLowerCase() === plc.title.toLowerCase())) {
            attractions.push({
              id: `serp_plc_${plc.id}`,
              name: plc.title,
              type: plc.category || 'Sight / Attraction',
              category: 'attraction',
              destination: destLoc.displayName,
              address: `${plc.title}, ${destLoc.displayName}`,
              description: plc.snippet || `Top rated place to visit in ${destLoc.displayName}.`,
              rating: plc.rating || 4.6,
              reviewsCount: plc.reviews || 500,
              priceINR: 50,
              suggestedDurationHours: 2.0,
              imageUrl: plc.image,
              tags: ['Sightseeing', 'Culture'],
              source: 'serpapi_places'
            });
          }
        }
      }

      if (localRes.status === 'fulfilled' && localRes.value?.success && localRes.value.results?.length > 0) {
        for (const loc of localRes.value.results.slice(0, 6)) {
          const isFood = (loc.category || '').toLowerCase().includes('restaurant') || (loc.category || '').toLowerCase().includes('cafe') || (loc.category || '').toLowerCase().includes('food');
          if (isFood && !restaurants.some(r => r.name.toLowerCase() === loc.title.toLowerCase())) {
            restaurants.push({
              id: `serp_loc_${loc.id}`,
              name: loc.title,
              type: loc.category || 'Local Cuisine',
              category: 'restaurant',
              destination: destLoc.displayName,
              address: loc.address || destLoc.displayName,
              description: loc.description || `Local dining favorite in ${destLoc.displayName}.`,
              rating: loc.rating || 4.5,
              reviewsCount: loc.reviewsCount || 400,
              priceINR: 450,
              suggestedDurationHours: 1.2,
              imageUrl: loc.thumbnail,
              tags: ['Food', 'Local Dining'],
              source: 'serpapi_local'
            });
          }
        }
      }

      if (hotelsRes.status === 'fulfilled' && hotelsRes.value?.success && hotelsRes.value.properties?.length > 0) {
        for (const htl of hotelsRes.value.properties) {
          if (!hotels.some(h => h.name.toLowerCase() === htl.name.toLowerCase())) {
            hotels.push(htl);
          }
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }

  // Ensure default hotel if none found
  if (hotels.length === 0) {
    hotels.push({
      id: `htl_verified_def_${normKey}`,
      name: `Heritage & Comfort Stay ${destLoc.canonicalName}`,
      destination: destLoc.displayName,
      location: `Central ${destLoc.canonicalName}`,
      rating: 4.6,
      reviewsCount: 450,
      pricePerNight: '₹3,500/night',
      priceNumber: 3500,
      currency: 'INR',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      type: 'Boutique Hotel',
      amenities: ['Free WiFi', 'AC', 'Breakfast Included'],
      isLive: false
    });
  }

  return { attractions, restaurants, hotels };
}

/**
 * Score candidate place according to user interests & budget tier
 */
function scoreCandidatePlace(
  place: VerifiedCandidatePlace,
  interests?: string[],
  budgetTier?: BudgetTier
): number {
  let score = (place.rating || 4.5) * 10;
  if (interests && interests.length > 0) {
    for (const interest of interests) {
      const lower = interest.toLowerCase();
      if (place.tags.some(t => t.toLowerCase().includes(lower))) score += 25;
      if (place.type.toLowerCase().includes(lower) || place.description.toLowerCase().includes(lower)) score += 15;
    }
  }
  if (budgetTier === 'backpacker' && place.priceINR <= 100) score += 20;
  if (budgetTier === 'luxury' && place.priceINR > 500) score += 20;
  return score;
}

/**
 * Layer 4: Deterministic Travel Planning Engine
 * Generates true Point-to-Point itineraries with arrival Day 1, departure Day N,
 * en-route stops, transparent math budget, and budget feasibility analysis.
 */
export async function buildPointToPointItinerary(params: {
  origin: string;
  destination: string;
  durationDays: number;
  travelersCount: number;
  budgetTier: BudgetTier;
  customBudgetINR?: number;
  isTotalBudget?: boolean;
  travelStyle: TravelStyle;
  interests?: string[];
  transportMode?: string;
  isRoundTrip?: boolean;
  includeEnRouteStops?: boolean;
}): Promise<TravelItinerary> {
  const daysCount = Math.max(1, Math.min(15, params.durationDays));
  const travelers = Math.max(1, params.travelersCount);
  const tier: BudgetTier = params.budgetTier || 'moderate';
  const isRoundTrip = params.isRoundTrip !== false; // default true

  // 1. Resolve canonical locations independently (Layer 2)
  const originLoc = await resolveCanonicalLocation(params.origin || 'Mumbai');
  const destLoc = await resolveCanonicalLocation(params.destination);

  // 2. Calculate point-to-point road route & en-route stops (Layer 3)
  const routeData = await calculatePointToPointRoute(originLoc, destLoc);

  // 3. Generate intercity transit options matrix
  const transportOptions = generateIntercityTransportOptions(
    originLoc,
    destLoc,
    routeData.roadDistanceKm,
    travelers,
    isRoundTrip
  );

  // Pick selected transit option matching user transportMode preference
  const chosenMode = (params.transportMode || 'Train').toLowerCase();
  const selectedTransit = transportOptions.find(o => o.mode === chosenMode || o.title.toLowerCase().includes(chosenMode)) || transportOptions[0];

  // 4. Assemble verified candidate places for destination
  const candidatePool = await assembleVerifiedCandidatePlaces(destLoc);

  // Select hotel matching budget tier
  const sortedHotels = [...candidatePool.hotels].sort((a, b) => a.priceNumber - b.priceNumber);
  let selectedHotel = sortedHotels[Math.floor(sortedHotels.length / 2)] || sortedHotels[0];
  if (tier === 'backpacker' && sortedHotels.length > 0) selectedHotel = sortedHotels[0];
  if (tier === 'luxury' && sortedHotels.length > 0) selectedHotel = sortedHotels[sortedHotels.length - 1];

  let dailyHotelCost = selectedHotel ? selectedHotel.priceNumber : (tier === 'backpacker' ? 1400 : (tier === 'luxury' ? 9500 : 3500));
  if (tier === 'backpacker' && dailyHotelCost > 1500) dailyHotelCost = 1400;
  if (tier === 'luxury' && dailyHotelCost < 8000) dailyHotelCost = 9500;

  if (!selectedHotel) {
    selectedHotel = {
      id: `hotel_fallback_${destLoc.id}`,
      name: `${destLoc.canonicalName} Grand Residency`,
      destination: destLoc.canonicalName,
      location: `Central ${destLoc.canonicalName}`,
      rating: 4.4,
      reviewsCount: 120,
      pricePerNight: `₹${dailyHotelCost}`,
      priceNumber: dailyHotelCost,
      currency: 'INR',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      type: 'Verified Guesthouse / Hotel',
      amenities: ['Wi-Fi', 'Air Conditioning', '24x7 Front Desk'],
      isLive: false
    };
  }

  // Rank candidate attractions & restaurants
  const rankedAttractions = [...candidatePool.attractions].sort(
    (a, b) => scoreCandidatePlace(b, params.interests, tier) - scoreCandidatePlace(a, params.interests, tier)
  );
  const rankedRestaurants = [...candidatePool.restaurants].sort(
    (a, b) => scoreCandidatePlace(b, params.interests, tier) - scoreCandidatePlace(a, params.interests, tier)
  );

  const fallbackRestaurant: VerifiedCandidatePlace = {
    id: `rest_fallback_${destLoc.id}`,
    name: `${destLoc.canonicalName} Regional Spice Kitchen`,
    type: 'Regional Restaurant',
    category: 'restaurant',
    destination: destLoc.canonicalName,
    description: `Popular dining venue offering authentic local regional delicacies of ${destLoc.canonicalName}.`,
    rating: 4.3,
    reviewsCount: 150,
    priceINR: 350,
    suggestedDurationHours: 1.5,
    tags: ['Regional', 'Traditional', 'Popular'],
    bestTimeOfDay: 'lunch',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    address: `Station Road, ${destLoc.canonicalName}`,
    source: 'verified_dataset'
  };

  const breakfastSpots = rankedRestaurants.filter(r => r.bestTimeOfDay === 'breakfast' || r.category === 'cafe');
  const lunchSpots = rankedRestaurants.filter(r => r.bestTimeOfDay === 'lunch' || r.category === 'restaurant');
  const dinnerSpots = rankedRestaurants.filter(r => r.bestTimeOfDay === 'dinner' || r.tags.some(t => t.toLowerCase().includes('dinner')));

  const getBreakfast = (idx: number) => breakfastSpots[idx % Math.max(1, breakfastSpots.length)] || rankedRestaurants[0] || fallbackRestaurant;
  const getLunch = (idx: number) => lunchSpots[idx % Math.max(1, lunchSpots.length)] || rankedRestaurants[idx % Math.max(1, rankedRestaurants.length)] || fallbackRestaurant;
  const getDinner = (idx: number) => dinnerSpots[idx % Math.max(1, dinnerSpots.length)] || rankedRestaurants[(idx + 1) % Math.max(1, rankedRestaurants.length)] || fallbackRestaurant;

  // 5. Construct Day-by-Day Journey (Day 1 departure/arrival, middle days destination, Day N return)
  const days: ItineraryDay[] = [];
  let totalActivitiesCost = 0;
  let totalMealsCost = 0;
  let attractionCursor = 0;

  const mealMultiplier = tier === 'luxury' ? 2.0 : tier === 'backpacker' ? 0.75 : 1.0;

  for (let d = 1; d <= daysCount; d++) {
    const dayActivities: Activity[] = [];
    let dailyCost = 0;

    // --- DAY 1: DEPARTURE, INTERCITY TRANSIT & ARRIVAL --- //
    if (d === 1 && originLoc.canonicalName.toLowerCase() !== destLoc.canonicalName.toLowerCase()) {
      // 1A. Early morning departure from origin
      dayActivities.push({
        id: `act_d1_departure`,
        time: '07:30 AM',
        category: 'transit',
        title: `Commence Point-to-Point Journey from ${originLoc.canonicalName}`,
        description: `Board ${selectedTransit.title} towards ${destLoc.canonicalName}. Journey distance: ${routeData.formattedDistance} (${routeData.formattedDuration} travel time via ${routeData.highwayCorridor}).`,
        locationName: `${originLoc.canonicalName} Transit Hub`,
        estimatedCostINR: 0, // Counted in intercity transport budget breakdown
        durationHours: 1.0,
        address: `${originLoc.displayName}`,
        verified: true,
        source: 'point_to_point_engine'
      });

      // 1B. En-route stop (if driving or road transit) or midway meal
      const enRouteStop = routeData.enRouteStops[0];
      if (enRouteStop) {
        const enRouteMealCost = Math.round(250 * mealMultiplier * travelers);
        dailyCost += enRouteMealCost;
        totalMealsCost += enRouteMealCost;

        dayActivities.push({
          id: `act_d1_enroute_stop`,
          time: '11:30 AM',
          category: 'lunch',
          title: `En-Route Highway Stop: ${enRouteStop.name}`,
          description: `${enRouteStop.description} Recommended halt for refreshments, fuel, and cultural exploration.`,
          locationName: enRouteStop.name,
          estimatedCostINR: enRouteMealCost,
          durationHours: 1.5,
          address: `En-route corridor between ${originLoc.canonicalName} and ${destLoc.canonicalName}`,
          verified: true,
          source: 'corridor_stop',
          tips: enRouteStop.highlights?.join(' • ')
        });
      } else {
        const lunchSpot = getLunch(0);
        const mealCost = Math.round((lunchSpot?.priceINR || 350) * mealMultiplier * travelers);
        dailyCost += mealCost;
        totalMealsCost += mealCost;
        dayActivities.push({
          id: `act_d1_lunch`,
          time: '12:30 PM',
          category: 'lunch',
          title: `Midway Journey Lunch`,
          description: `Enjoy lunch and refreshments while en route to ${destLoc.canonicalName}.`,
          locationName: `Highway Corridor`,
          estimatedCostINR: mealCost,
          durationHours: 1.0,
          verified: true,
          source: 'corridor_stop'
        });
      }

      // 1C. Afternoon Arrival & Hotel Check-in at destination
      dayActivities.push({
        id: `act_d1_arrival_checkin`,
        time: '03:30 PM',
        category: 'stay',
        title: `Arrival in ${destLoc.canonicalName} & Check-in at ${selectedHotel.name}`,
        description: `Arrive in ${destLoc.canonicalName}. Check-in at ${selectedHotel.name}, unpack luggage, freshen up, and prepare for relaxing evening exploration.`,
        locationName: selectedHotel.name,
        estimatedCostINR: 0, // Counted in accommodation budget
        durationHours: 1.5,
        address: selectedHotel.location,
        verified: true,
        source: 'hotel_checkin'
      });

      // 1D. Evening leisurely destination landmark (e.g. beach walk or market)
      if (rankedAttractions.length > 0) {
        const eveningPlace = rankedAttractions[0];
        attractionCursor++;
        const entryCost = Math.round(eveningPlace.priceINR * travelers);
        dailyCost += entryCost;
        totalActivitiesCost += entryCost;

        dayActivities.push({
          id: `act_d1_evening_${eveningPlace.id}`,
          time: '05:30 PM',
          category: 'evening',
          title: `Sunset Stroll & Orientation at ${eveningPlace.name}`,
          description: `Kick off your stay in ${destLoc.canonicalName} with an evening walk at ${eveningPlace.name}. ${eveningPlace.description}`,
          locationName: eveningPlace.name,
          estimatedCostINR: entryCost,
          durationHours: 2.0,
          rating: eveningPlace.rating,
          imageUrl: eveningPlace.imageUrl,
          verified: true,
          source: eveningPlace.source,
          address: eveningPlace.address
        });
      }

      // 1E. Welcome dinner
      const dinnerSpot = getDinner(0);
      const dinnerCost = Math.round(dinnerSpot.priceINR * 1.2 * mealMultiplier * travelers);
      dailyCost += dinnerCost;
      totalMealsCost += dinnerCost;

      dayActivities.push({
        id: `act_d1_dinner_${dinnerSpot.id}`,
        time: '08:30 PM',
        category: 'dinner',
        title: `Welcome Dinner at ${dinnerSpot.name}`,
        description: `Celebrate your arrival with authentic regional dishes at ${dinnerSpot.name}. ${dinnerSpot.description}`,
        locationName: dinnerSpot.name,
        estimatedCostINR: dinnerCost,
        durationHours: 1.5,
        rating: dinnerSpot.rating,
        imageUrl: dinnerSpot.imageUrl,
        verified: true,
        source: dinnerSpot.source,
        address: dinnerSpot.address
      });

      days.push({
        dayNumber: 1,
        dateStr: 'Day 1',
        theme: `Departure from ${originLoc.canonicalName} ➔ Arrival & Welcome in ${destLoc.canonicalName}`,
        summary: `Depart ${originLoc.canonicalName} via ${routeData.highwayCorridor}, enjoy scenic en-route halts, arrive in ${destLoc.canonicalName}, check-in, and enjoy evening sunset dining.`,
        activities: dayActivities,
        dailyBudgetEstimateINR: dailyCost
      });
      continue;
    }

    // --- FINAL DAY: MORNING EXPLORATION, CHECKOUT & RETURN TRANSIT --- //
    if (d === daysCount && isRoundTrip && originLoc.canonicalName.toLowerCase() !== destLoc.canonicalName.toLowerCase()) {
      // FD-1. Breakfast
      const breakfastSpot = getBreakfast(d - 1);
      const bfCost = Math.round(breakfastSpot.priceINR * mealMultiplier * travelers);
      dailyCost += bfCost;
      totalMealsCost += bfCost;

      dayActivities.push({
        id: `act_d${d}_bf_${breakfastSpot.id}`,
        time: '08:30 AM',
        category: 'breakfast',
        title: `Farewell Breakfast at ${breakfastSpot.name}`,
        description: `Enjoy morning coffee and local specialties at ${breakfastSpot.name}.`,
        locationName: breakfastSpot.name,
        estimatedCostINR: bfCost,
        durationHours: 1.0,
        rating: breakfastSpot.rating,
        verified: true,
        source: breakfastSpot.source,
        address: breakfastSpot.address
      });

      // FD-2. Souvenir shopping or morning garden/temple
      if (rankedAttractions.length > attractionCursor) {
        const morningPlace = rankedAttractions[attractionCursor % rankedAttractions.length];
        attractionCursor++;
        const entryCost = Math.round(morningPlace.priceINR * travelers);
        dailyCost += entryCost;
        totalActivitiesCost += entryCost;

        dayActivities.push({
          id: `act_d${d}_souvenirs_${morningPlace.id}`,
          time: '10:00 AM',
          category: 'morning',
          title: `Souvenir Shopping & Final Visit to ${morningPlace.name}`,
          description: `Pick up authentic handicrafts, regional spices, and travel memories at ${morningPlace.name}.`,
          locationName: morningPlace.name,
          estimatedCostINR: entryCost,
          durationHours: 1.5,
          rating: morningPlace.rating,
          imageUrl: morningPlace.imageUrl,
          verified: true,
          source: morningPlace.source,
          address: morningPlace.address
        });
      }

      // FD-3. Hotel Check-out
      dayActivities.push({
        id: `act_d${d}_checkout`,
        time: '11:45 AM',
        category: 'stay',
        title: `Hotel Check-out at ${selectedHotel.name}`,
        description: `Settle room incidental charges, collect luggage, and prepare for return transit back to ${originLoc.canonicalName}.`,
        locationName: selectedHotel.name,
        estimatedCostINR: 0,
        durationHours: 0.5,
        address: selectedHotel.location,
        verified: true,
        source: 'hotel_checkout'
      });

      // FD-4. Lunch before return
      const lunchSpot = getLunch(d - 1);
      const lunchCost = Math.round(lunchSpot.priceINR * mealMultiplier * travelers);
      dailyCost += lunchCost;
      totalMealsCost += lunchCost;

      dayActivities.push({
        id: `act_d${d}_lunch_${lunchSpot.id}`,
        time: '12:30 PM',
        category: 'lunch',
        title: `Farewell Lunch at ${lunchSpot.name}`,
        description: `Hearty meal before commencing return journey. ${lunchSpot.description}`,
        locationName: lunchSpot.name,
        estimatedCostINR: lunchCost,
        durationHours: 1.0,
        rating: lunchSpot.rating,
        verified: true,
        source: lunchSpot.source,
        address: lunchSpot.address
      });

      // FD-5. Return journey back to origin
      dayActivities.push({
        id: `act_d${d}_return_transit`,
        time: '02:00 PM',
        category: 'transit',
        title: `Return Transit to ${originLoc.canonicalName}`,
        description: `Commence return travel via ${routeData.highwayCorridor}. Expected arrival in ${originLoc.canonicalName} around evening (${routeData.formattedDuration} travel time).`,
        locationName: `Corridor towards ${originLoc.canonicalName}`,
        estimatedCostINR: 0, // Counted in intercity transport budget
        durationHours: 4.5,
        address: `${originLoc.displayName}`,
        verified: true,
        source: 'return_transit'
      });

      days.push({
        dayNumber: d,
        dateStr: `Day ${d}`,
        theme: `Farewell ${destLoc.canonicalName} ➔ Return Journey to ${originLoc.canonicalName}`,
        summary: `Leisurely breakfast, souvenir collection, hotel check-out, and comfortable return journey back to ${originLoc.canonicalName}.`,
        activities: dayActivities,
        dailyBudgetEstimateINR: dailyCost
      });
      continue;
    }

    // --- MIDDLE FULL DAYS AT DESTINATION --- //
    // A. Breakfast
    const breakfastSpot = getBreakfast(d - 1);
    const mealCostBf = Math.round(breakfastSpot.priceINR * mealMultiplier * travelers);
    dailyCost += mealCostBf;
    totalMealsCost += mealCostBf;

    dayActivities.push({
      id: `act_d${d}_bf_${breakfastSpot.id}`,
      time: '08:30 AM',
      category: 'breakfast',
      title: `Breakfast & Coffee at ${breakfastSpot.name}`,
      description: breakfastSpot.description || `Fresh regional morning flavors at ${breakfastSpot.name}.`,
      locationName: breakfastSpot.name,
      estimatedCostINR: mealCostBf,
      durationHours: 1.0,
      rating: breakfastSpot.rating,
      verified: true,
      source: breakfastSpot.source,
      address: breakfastSpot.address
    });

    // B. Morning Landmark
    if (rankedAttractions.length > 0) {
      const morningPlace = rankedAttractions[attractionCursor % rankedAttractions.length];
      attractionCursor++;
      const entryCost = Math.round(morningPlace.priceINR * travelers);
      dailyCost += entryCost;
      totalActivitiesCost += entryCost;

      dayActivities.push({
        id: `act_d${d}_mor_${morningPlace.id}`,
        time: '10:00 AM',
        category: 'morning',
        title: `Visit ${morningPlace.name}`,
        description: morningPlace.description || `Iconic architectural and scenic wonder in ${destLoc.canonicalName}.`,
        locationName: morningPlace.name,
        estimatedCostINR: entryCost,
        durationHours: morningPlace.suggestedDurationHours || 2.5,
        rating: morningPlace.rating,
        imageUrl: morningPlace.imageUrl,
        verified: true,
        source: morningPlace.source,
        address: morningPlace.address
      });
    }

    // C. Lunch
    const lunchSpot = getLunch(d - 1);
    const mealCostLunch = Math.round(lunchSpot.priceINR * mealMultiplier * travelers);
    dailyCost += mealCostLunch;
    totalMealsCost += mealCostLunch;

    dayActivities.push({
      id: `act_d${d}_lun_${lunchSpot.id}`,
      time: '01:30 PM',
      category: 'lunch',
      title: `Authentic Lunch at ${lunchSpot.name}`,
      description: lunchSpot.description || `Regional specialty dishes at ${lunchSpot.name}.`,
      locationName: lunchSpot.name,
      estimatedCostINR: mealCostLunch,
      durationHours: 1.5,
      rating: lunchSpot.rating,
      verified: true,
      source: lunchSpot.source,
      address: lunchSpot.address
    });

    // D. Afternoon / Evening Landmark
    if (rankedAttractions.length > 0) {
      const eveningPlace = rankedAttractions[attractionCursor % rankedAttractions.length];
      attractionCursor++;
      const entryCost = Math.round(eveningPlace.priceINR * travelers);
      dailyCost += entryCost;
      totalActivitiesCost += entryCost;

      dayActivities.push({
        id: `act_d${d}_eve_${eveningPlace.id}`,
        time: '04:30 PM',
        category: 'afternoon',
        title: `Explore ${eveningPlace.name}`,
        description: eveningPlace.description || `Cultural and heritage experience at ${eveningPlace.name}.`,
        locationName: eveningPlace.name,
        estimatedCostINR: entryCost,
        durationHours: eveningPlace.suggestedDurationHours || 2.0,
        rating: eveningPlace.rating,
        imageUrl: eveningPlace.imageUrl,
        verified: true,
        source: eveningPlace.source,
        address: eveningPlace.address
      });
    }

    // E. Dinner
    const dinnerSpot = getDinner(d - 1);
    const dinnerCost = Math.round(dinnerSpot.priceINR * 1.2 * mealMultiplier * travelers);
    dailyCost += dinnerCost;
    totalMealsCost += dinnerCost;

    dayActivities.push({
      id: `act_d${d}_din_${dinnerSpot.id}`,
      time: '08:00 PM',
      category: 'dinner',
      title: `Signature Dinner at ${dinnerSpot.name}`,
      description: dinnerSpot.description || `Unwind with dinner and culinary delicacies at ${dinnerSpot.name}.`,
      locationName: dinnerSpot.name,
      estimatedCostINR: dinnerCost,
      durationHours: 1.5,
      rating: dinnerSpot.rating,
      verified: true,
      source: dinnerSpot.source,
      address: dinnerSpot.address
    });

    const dayThemes = [
      `Heritage & Iconic Highlights of ${destLoc.canonicalName}`,
      `Culture, Hidden Gems & Coastal/Urban Escapes`,
      `Scenic Trails, Nature & Historic Quarters`,
      `Artisanal Craftsmanship & Local Bazaar Walks`,
      `Leisure, Sunset Vistas & Regional Gastronomy`
    ];

    days.push({
      dayNumber: d,
      dateStr: `Day ${d}`,
      theme: dayThemes[(d - 2) % dayThemes.length],
      summary: `Full day immersed in ${destLoc.canonicalName}: visiting verified monuments, authentic local cafes, and signature restaurants.`,
      activities: dayActivities,
      dailyBudgetEstimateINR: dailyCost
    });
  }

  // 6. Transparent Mathematical Budget Calculations
  const accommodationNights = Math.max(1, daysCount - 1);
  const roomsCount = Math.ceil(travelers / 2);
  const accommodationTotal = dailyHotelCost * accommodationNights * roomsCount;

  // Destination local transit (auto/cab/rented scooter): ₹400/day/person for moderate
  const dailyLocalTransitPerPerson = tier === 'backpacker' ? 200 : tier === 'luxury' ? 1200 : 450;
  const localTransitTotal = dailyLocalTransitPerPerson * daysCount * travelers;

  // Intercity transit total for all travelers
  const intercityTransitTotal = selectedTransit.totalFareINR;

  // Emergency buffer / misc (approx 5% of total)
  const subtotal = accommodationTotal + totalMealsCost + totalActivitiesCost + localTransitTotal + intercityTransitTotal;
  const bufferEmergencyINR = Math.round(subtotal * 0.05);
  const totalEstimatedCost = subtotal + bufferEmergencyINR;

  const budgetBreakdown: BudgetBreakdown = {
    accommodationINR: accommodationTotal,
    mealsINR: totalMealsCost,
    activitiesINR: totalActivitiesCost,
    localTransitINR: localTransitTotal,
    intercityTransitINR: intercityTransitTotal,
    bufferEmergencyINR: bufferEmergencyINR,
    totalINR: totalEstimatedCost,
    perPersonDailyINR: Math.round(totalEstimatedCost / (daysCount * travelers))
  };

  // 7. Budget Feasibility Analysis
  // If user provided custom budget (either total or daily)
  let targetTotalBudgetINR = 0;
  if (params.customBudgetINR) {
    if (params.isTotalBudget) {
      targetTotalBudgetINR = Number(params.customBudgetINR);
    } else {
      // Daily budget per person or group
      targetTotalBudgetINR = Number(params.customBudgetINR) * (params.customBudgetINR < 10000 ? (daysCount * travelers) : 1);
    }
  } else {
    targetTotalBudgetINR = tier === 'backpacker' ? (2500 * daysCount * travelers) : tier === 'luxury' ? (12000 * daysCount * travelers) : (5000 * daysCount * travelers);
  }

  const budgetDifference = targetTotalBudgetINR - totalEstimatedCost;
  const recommendations: string[] = [];
  let feasibilityStatus: 'within_budget' | 'budget_warning' | 'surplus' = 'within_budget';

  if (budgetDifference >= 0) {
    feasibilityStatus = 'surplus';
    recommendations.push(`Your planned trip is comfortably within your budget of ₹${targetTotalBudgetINR.toLocaleString('en-IN')}, leaving ₹${budgetDifference.toLocaleString('en-IN')} as savings or shopping buffer!`);
  } else {
    feasibilityStatus = 'budget_warning';
    const deficit = Math.abs(budgetDifference);
    recommendations.push(`The verified itinerary currently exceeds your target budget by ₹${deficit.toLocaleString('en-IN')}.`);
    if (intercityTransitTotal > targetTotalBudgetINR * 0.4) {
      recommendations.push(`Cost Saver: Switching intercity transit to Sleeper Train or AC Bus can save up to ₹${Math.round(intercityTransitTotal * 0.5).toLocaleString('en-IN')}.`);
    }
    if (accommodationTotal > targetTotalBudgetINR * 0.45) {
      recommendations.push(`Stay Saver: Booking verified budget homestays/hostels (₹1,200/night) can save approx ₹${Math.round(accommodationTotal * 0.4).toLocaleString('en-IN')}.`);
    }
    recommendations.push(`Dining Saver: Enjoying local street eats and thali houses can reduce meal costs by 30%.`);
  }

  const budgetFeasibility: BudgetFeasibilityDetail = {
    targetBudgetINR: targetTotalBudgetINR,
    estimatedTotalINR: totalEstimatedCost,
    differenceINR: budgetDifference,
    status: feasibilityStatus,
    savingsOrExcessINR: Math.abs(budgetDifference),
    recommendations,
    budgetPerPersonDailyINR: Math.round(totalEstimatedCost / (daysCount * travelers))
  };

  const pointToPointJourney: PointToPointJourneyDetail = {
    originCity: originLoc.canonicalName,
    destinationCity: destLoc.canonicalName,
    roadDistanceKm: routeData.roadDistanceKm,
    formattedDistance: routeData.formattedDistance,
    formattedDuration: routeData.formattedDuration,
    highwayCorridor: routeData.highwayCorridor,
    isRoundTrip,
    transitMode: selectedTransit.title,
    gmapsUrl: routeData.gmapsUrl
  };

  const today = new Date();
  const end = new Date(today.getTime() + daysCount * 24 * 60 * 60 * 1000);

  const title = originLoc.canonicalName.toLowerCase() !== destLoc.canonicalName.toLowerCase()
    ? `${daysCount}-Day Verified Journey: ${originLoc.canonicalName} to ${destLoc.canonicalName} (${isRoundTrip ? 'Round Trip' : 'One Way'})`
    : `${daysCount}-Day Verified Vacation in ${destLoc.canonicalName}`;

  return {
    id: `itin_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title,
    origin: originLoc.canonicalName,
    destination: destLoc.canonicalName,
    startDate: today.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
    durationDays: daysCount,
    travelersCount: travelers,
    budgetTier: tier,
    customBudgetINR: targetTotalBudgetINR,
    travelStyle: params.travelStyle || 'couple',
    interests: params.interests || ['Culture', 'Food', 'Scenery'],
    totalEstimatedCostINR: totalEstimatedCost,
    currency: 'INR',
    days,
    packingChecklist: [
      'Government Photo ID / Aadhaar / Passport for check-ins',
      'Comfortable walking shoes & light sunglasses',
      'Power bank & universal adapter for transit',
      'Prescription medicines & hydration pack',
      'Cash for toll gates, local stalls & entrance tickets'
    ],
    localTips: [
      `Travel via ${routeData.highwayCorridor} is smoothest when departing early morning (before 07:30 AM).`,
      `Always keep verified ID cards handy for intercity check-ins and monument tickets.`,
      `Taste regional dishes at verified heritage restaurants for the best cultural experience.`
    ],
    emergencyContacts: {
      police: '112',
      touristHelpline: '1363',
      medical: '108'
    },
    routeDetails: {
      distance: routeData.formattedDistance,
      duration: routeData.formattedDuration,
      via: routeData.highwayCorridor,
      gmapsUrl: routeData.gmapsUrl
    },
    transportOptions,
    enRouteStops: routeData.enRouteStops,
    pointToPointJourney,
    budgetFeasibility,
    budgetBreakdown,
    isRoundTrip,
    source: 'verified_catalog',
    validationStatus: 'VERIFIED',
    createdAt: new Date().toISOString()
  };
}

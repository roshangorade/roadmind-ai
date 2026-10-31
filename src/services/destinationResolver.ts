import { LocationCoordinates } from '../types';

export interface CanonicalLocation {
  id: string;
  canonicalName: string;
  displayName: string;
  state: string;
  country: string;
  region: string;
  coordinates: LocationCoordinates;
  isVerified: boolean;
  source: 'verified_catalog' | 'osm_nominatim';
}

// Canonical database of verified Indian & international hubs with verified coordinates
const KNOWN_CANONICAL_LOCATIONS: Record<string, Omit<CanonicalLocation, 'id' | 'isVerified' | 'source'>> = {
  'pune': {
    canonicalName: 'Pune',
    displayName: 'Pune, Maharashtra',
    state: 'Maharashtra',
    country: 'India',
    region: 'West',
    coordinates: { lat: 18.5204, lng: 73.8567 }
  },
  'goa': {
    canonicalName: 'Goa',
    displayName: 'Goa',
    state: 'Goa',
    country: 'India',
    region: 'West',
    coordinates: { lat: 15.2993, lng: 74.1240 }
  },
  'mumbai': {
    canonicalName: 'Mumbai',
    displayName: 'Mumbai, Maharashtra',
    state: 'Maharashtra',
    country: 'India',
    region: 'West',
    coordinates: { lat: 19.0760, lng: 72.8777 }
  },
  'chhatrapati sambhajinagar': {
    canonicalName: 'Chhatrapati Sambhajinagar',
    displayName: 'Chhatrapati Sambhajinagar, Maharashtra',
    state: 'Maharashtra',
    country: 'India',
    region: 'West',
    coordinates: { lat: 19.8762, lng: 75.3433 }
  },
  'jaipur': {
    canonicalName: 'Jaipur',
    displayName: 'Jaipur, Rajasthan',
    state: 'Rajasthan',
    country: 'India',
    region: 'North',
    coordinates: { lat: 26.9124, lng: 75.7873 }
  },
  'delhi': {
    canonicalName: 'Delhi',
    displayName: 'New Delhi, NCR',
    state: 'Delhi',
    country: 'India',
    region: 'North',
    coordinates: { lat: 28.6139, lng: 77.2090 }
  },
  'bengaluru': {
    canonicalName: 'Bengaluru',
    displayName: 'Bengaluru, Karnataka',
    state: 'Karnataka',
    country: 'India',
    region: 'South',
    coordinates: { lat: 12.9716, lng: 77.5946 }
  },
  'hyderabad': {
    canonicalName: 'Hyderabad',
    displayName: 'Hyderabad, Telangana',
    state: 'Telangana',
    country: 'India',
    region: 'South',
    coordinates: { lat: 17.3850, lng: 78.4867 }
  },
  'udaipur': {
    canonicalName: 'Udaipur',
    displayName: 'Udaipur, Rajasthan',
    state: 'Rajasthan',
    country: 'India',
    region: 'North',
    coordinates: { lat: 24.5854, lng: 73.7125 }
  },
  'varanasi': {
    canonicalName: 'Varanasi',
    displayName: 'Varanasi, Uttar Pradesh',
    state: 'Uttar Pradesh',
    country: 'India',
    region: 'North',
    coordinates: { lat: 25.3176, lng: 82.9739 }
  },
  'manali': {
    canonicalName: 'Manali',
    displayName: 'Manali, Himachal Pradesh',
    state: 'Himachal Pradesh',
    country: 'India',
    region: 'North',
    coordinates: { lat: 32.2432, lng: 77.1892 }
  },
  'leh ladakh': {
    canonicalName: 'Leh Ladakh',
    displayName: 'Leh, Ladakh',
    state: 'Ladakh',
    country: 'India',
    region: 'North',
    coordinates: { lat: 34.1526, lng: 77.5771 }
  },
  'kochi': {
    canonicalName: 'Kochi',
    displayName: 'Kochi, Kerala',
    state: 'Kerala',
    country: 'India',
    region: 'South',
    coordinates: { lat: 9.9312, lng: 76.2673 }
  },
  'chennai': {
    canonicalName: 'Chennai',
    displayName: 'Chennai, Tamil Nadu',
    state: 'Tamil Nadu',
    country: 'India',
    region: 'South',
    coordinates: { lat: 13.0827, lng: 80.2707 }
  },
  'kolkata': {
    canonicalName: 'Kolkata',
    displayName: 'Kolkata, West Bengal',
    state: 'West Bengal',
    country: 'India',
    region: 'East',
    coordinates: { lat: 22.5726, lng: 88.3639 }
  },
  'ahmedabad': {
    canonicalName: 'Ahmedabad',
    displayName: 'Ahmedabad, Gujarat',
    state: 'Gujarat',
    country: 'India',
    region: 'West',
    coordinates: { lat: 23.0225, lng: 72.5714 }
  },
  'agra': {
    canonicalName: 'Agra',
    displayName: 'Agra, Uttar Pradesh',
    state: 'Uttar Pradesh',
    country: 'India',
    region: 'North',
    coordinates: { lat: 27.1767, lng: 78.0081 }
  },
  'shimla': {
    canonicalName: 'Shimla',
    displayName: 'Shimla, Himachal Pradesh',
    state: 'Himachal Pradesh',
    country: 'India',
    region: 'North',
    coordinates: { lat: 31.1048, lng: 77.1734 }
  },
  'ooty': {
    canonicalName: 'Ooty',
    displayName: 'Ooty (Udhagamandalam), Tamil Nadu',
    state: 'Tamil Nadu',
    country: 'India',
    region: 'South',
    coordinates: { lat: 11.4100, lng: 76.6950 }
  },
  'rishikesh': {
    canonicalName: 'Rishikesh',
    displayName: 'Rishikesh, Uttarakhand',
    state: 'Uttarakhand',
    country: 'India',
    region: 'North',
    coordinates: { lat: 30.0869, lng: 78.2676 }
  },
  'mysuru': {
    canonicalName: 'Mysuru',
    displayName: 'Mysuru (Mysore), Karnataka',
    state: 'Karnataka',
    country: 'India',
    region: 'South',
    coordinates: { lat: 12.2958, lng: 76.6394 }
  },
  'dubai': {
    canonicalName: 'Dubai',
    displayName: 'Dubai, UAE',
    state: 'Dubai',
    country: 'United Arab Emirates',
    region: 'International',
    coordinates: { lat: 25.2048, lng: 55.2708 }
  },
  'singapore': {
    canonicalName: 'Singapore',
    displayName: 'Singapore',
    state: 'Singapore',
    country: 'Singapore',
    region: 'International',
    coordinates: { lat: 1.3521, lng: 103.8198 }
  },
  'bangkok': {
    canonicalName: 'Bangkok',
    displayName: 'Bangkok, Thailand',
    state: 'Bangkok',
    country: 'Thailand',
    region: 'International',
    coordinates: { lat: 13.7563, lng: 100.5018 }
  }
};

// Aliases mapping
const ALIASES: Record<string, string> = {
  'aurangabad': 'chhatrapati sambhajinagar',
  'sambhajinagar': 'chhatrapati sambhajinagar',
  'chhatrapati sambhaji nagar': 'chhatrapati sambhajinagar',
  'poona': 'pune',
  'punecity': 'pune',
  'bombay': 'mumbai',
  'navi mumbai': 'mumbai',
  'bombay city': 'mumbai',
  'panaji': 'goa',
  'panjim': 'goa',
  'north goa': 'goa',
  'south goa': 'goa',
  'calangute': 'goa',
  'baga': 'goa',
  'new delhi': 'delhi',
  'delhi ncr': 'delhi',
  'ncr': 'delhi',
  'bangalore': 'bengaluru',
  'bengaluru city': 'bengaluru',
  'secunderabad': 'hyderabad',
  'mysore': 'mysuru',
  'banaras': 'varanasi',
  'kashi': 'varanasi',
  'cochin': 'kochi',
  'kerala backwaters': 'kochi',
  'kerala': 'kochi',
  'alleppey': 'kochi',
  'alappuzha': 'kochi',
  'madras': 'chennai',
  'calcutta': 'kolkata',
  'baroda': 'ahmedabad',
  'ladakh': 'leh ladakh',
  'leh': 'leh ladakh',
  'kullu': 'manali',
  'kullu manali': 'manali'
};

// Cache for OpenStreetMap Nominatim responses
const nominatimCache = new Map<string, { timestamp: number; location: CanonicalLocation }>();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Normalizes input city strings to a standard canonical identifier
 */
export function normalizeLocationKey(raw: string): string {
  if (!raw) return '';
  const clean = raw.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, ' ');
  if (ALIASES[clean]) {
    return ALIASES[clean];
  }
  for (const [alias, canonical] of Object.entries(ALIASES)) {
    if (clean === alias || clean.startsWith(alias + ' ') || clean.endsWith(' ' + alias)) {
      return canonical;
    }
  }
  return clean;
}

/**
 * Resolves a city/location into a verified CanonicalLocation
 */
export async function resolveCanonicalLocation(cityName: string): Promise<CanonicalLocation> {
  const rawClean = (cityName || '').trim();
  if (!rawClean) {
    return {
      id: 'loc_unknown',
      canonicalName: 'Unknown',
      displayName: 'Unknown Location',
      state: '',
      country: 'India',
      region: 'Central',
      coordinates: { lat: 20.5937, lng: 78.9629 },
      isVerified: false,
      source: 'verified_catalog'
    };
  }

  const normKey = normalizeLocationKey(rawClean);

  // 1. Direct hit in verified catalog
  if (KNOWN_CANONICAL_LOCATIONS[normKey]) {
    const item = KNOWN_CANONICAL_LOCATIONS[normKey];
    return {
      id: `loc_${normKey.replace(/\s+/g, '_')}`,
      ...item,
      isVerified: true,
      source: 'verified_catalog'
    };
  }

  // 2. Check in-memory Nominatim cache
  const cached = nominatimCache.get(normKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.location;
  }

  // 3. Query OpenStreetMap Nominatim with strict timeout & error handling
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(rawClean)}&format=json&limit=1&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TripNovaTravelPlanner/1.0 (academic-project-contact@tripnova.ai)',
        'Accept-Language': 'en'
      }
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const first = data[0];
        const lat = parseFloat(first.lat);
        const lon = parseFloat(first.lon);
        const addr = first.address || {};
        const state = addr.state || addr.province || addr.region || '';
        const country = addr.country || 'India';
        const name = first.name || rawClean.replace(/\b\w/g, c => c.toUpperCase());

        const canonical: CanonicalLocation = {
          id: `loc_osm_${first.osm_id || Math.random().toString(36).substring(2, 8)}`,
          canonicalName: name,
          displayName: first.display_name ? first.display_name.split(',').slice(0, 3).join(', ') : `${name}, ${state}`,
          state,
          country,
          region: country.toLowerCase() === 'india' ? 'Domestic' : 'International',
          coordinates: { lat, lng: lon },
          isVerified: true,
          source: 'osm_nominatim'
        };

        nominatimCache.set(normKey, { timestamp: Date.now(), location: canonical });
        return canonical;
      }
    }
  } catch (err) {
    // Non-fatal, fallback to formatted record
  }

  // 4. Fallback formatted canonical record
  const fallbackFormatted = rawClean.replace(/\b\w/g, c => c.toUpperCase());
  const fallbackLocation: CanonicalLocation = {
    id: `loc_fallback_${normKey.replace(/\s+/g, '_')}`,
    canonicalName: fallbackFormatted,
    displayName: `${fallbackFormatted}`,
    state: '',
    country: 'India',
    region: 'Domestic',
    coordinates: { lat: 20.5937, lng: 78.9629 }, // Center of India fallback
    isVerified: false,
    source: 'verified_catalog'
  };

  nominatimCache.set(normKey, { timestamp: Date.now(), location: fallbackLocation });
  return fallbackLocation;
}

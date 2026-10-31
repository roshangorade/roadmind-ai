export type BudgetTier = 'backpacker' | 'moderate' | 'luxury' | 'custom';
export type TravelStyle = 'solo' | 'couple' | 'family' | 'friends' | 'business' | 'adventure';

export interface LocationCoordinates {
  lat: number;
  lng: number;
}

export interface Activity {
  id: string;
  time: string; // e.g. "09:00 AM"
  category: 'breakfast' | 'morning' | 'lunch' | 'afternoon' | 'evening' | 'dinner' | 'night' | 'stay' | 'transit';
  title: string;
  description: string;
  locationName: string;
  estimatedCostINR: number;
  durationHours: number;
  rating?: number;
  imageUrl?: string;
  travelTimeFromPrev?: string;
  tips?: string;
  coordinates?: LocationCoordinates;
  verified?: boolean;
  source?: string;
  address?: string;
  openingHours?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  dateStr?: string;
  theme: string;
  summary: string;
  activities: Activity[];
  dailyBudgetEstimateINR: number;
  weatherForecast?: {
    tempC: number;
    condition: string;
    icon: string;
  };
}

export interface SerpHotelResult {
  id: string;
  name: string;
  destination: string;
  location: string;
  rating: number;
  reviewsCount: number;
  pricePerNight: string;
  priceNumber: number;
  currency: string;
  image: string;
  type: string;
  amenities: string[];
  link?: string;
  dealInfo?: string;
  isLive: boolean;
}

export interface TransportOptionDetail {
  mode: 'flight' | 'train' | 'bus' | 'drive';
  title: string;
  duration: string;
  estimatedFareINR: number;
  totalFareINR: number;
  provider: string;
  details: string;
  frequency?: string;
  comfortRating?: number;
  recommended?: boolean;
}

export interface EnRouteStopDetail {
  name: string;
  stopType: 'refreshment' | 'culture' | 'scenic' | 'temple' | 'fuel';
  description: string;
  recommendedDuration: string;
  coordinates?: LocationCoordinates;
  highlights?: string[];
}

export interface PointToPointJourneyDetail {
  originCity: string;
  destinationCity: string;
  roadDistanceKm: number;
  formattedDistance: string;
  formattedDuration: string;
  highwayCorridor: string;
  isRoundTrip: boolean;
  transitMode: string;
  gmapsUrl?: string;
}

export interface BudgetFeasibilityDetail {
  targetBudgetINR: number;
  estimatedTotalINR: number;
  differenceINR: number;
  status: 'within_budget' | 'budget_warning' | 'surplus';
  savingsOrExcessINR: number;
  recommendations: string[];
  budgetPerPersonDailyINR: number;
}

export interface BudgetBreakdown {
  accommodationINR: number;
  mealsINR: number;
  activitiesINR: number;
  localTransitINR: number;
  intercityTransitINR?: number;
  bufferEmergencyINR?: number;
  totalINR: number;
  perPersonDailyINR: number;
}

export interface TravelItinerary {
  id: string;
  title: string;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travelersCount: number;
  budgetTier: BudgetTier;
  customBudgetINR?: number;
  travelStyle: TravelStyle;
  interests: string[];
  totalEstimatedCostINR: number;
  currency: string;
  days: ItineraryDay[];
  packingChecklist: string[];
  localTips: string[];
  emergencyContacts: {
    police: string;
    touristHelpline: string;
    medical: string;
  };
  routeDetails?: {
    distance: string;
    duration: string;
    via: string;
    gmapsUrl?: string;
  };
  weatherSummary?: {
    tempC: number;
    condition: string;
    bestSeason?: string;
    temperature?: string;
  };
  budgetBreakdown?: BudgetBreakdown;
  transportOptions?: TransportOptionDetail[];
  enRouteStops?: EnRouteStopDetail[];
  pointToPointJourney?: PointToPointJourneyDetail;
  budgetFeasibility?: BudgetFeasibilityDetail;
  isRoundTrip?: boolean;
  source?: 'ai_generated' | 'verified_catalog';
  validationStatus?: 'VERIFIED' | 'PASS';
  createdAt: string;
}

export interface Destination {
  id: string;
  name: string;
  state: string;
  country: string;
  region: 'North' | 'South' | 'West' | 'East' | 'Central' | 'Northeast' | 'Islands' | 'International';
  tagline: string;
  description: string;
  heroImage: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  bestTimeToVisit: string;
  avgDailyCostINR: number;
  popularCategories: string[];
  coordinates: LocationCoordinates;
  weather: {
    tempC: number;
    condition: string;
    humidity: number;
    windKmH: number;
    uvIndex: number;
    aqi: number;
    airQualityLabel: string;
  };
  entryFeeDetails: string;
  historySummary: string;
  culturalTips: string[];
  dosAndDonts: {
    dos: string[];
    donts: string[];
  };
  topAttractions: {
    name: string;
    type: string;
    rating: number;
    image: string;
    fee: string;
  }[];
}

export interface Hotel {
  id: string;
  name: string;
  destination: string;
  type: 'Luxury Resort' | 'Boutique Hotel' | 'Backpacker Hostel' | 'Heritage Palace' | 'Beach Villa' | 'Homestay';
  rating: number;
  reviewsCount: number;
  pricePerNightINR: number;
  image: string;
  amenities: string[];
  locationDesc: string;
  coordinates: LocationCoordinates;
  isPopular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  destination: string;
  cuisine: string[];
  type: 'Fine Dining' | 'Street Food' | 'Rooftop Cafe' | 'Traditional' | 'Beach Shack' | 'Bakery';
  avgMealCostForTwoINR: number;
  rating: number;
  image: string;
  mustTryDishes: string[];
  dietaryTags: ('Vegetarian' | 'Vegan' | 'Halal' | 'Gluten-Free' | 'Jain')[];
  address: string;
}

export interface TravelCategory {
  id: string;
  name: string;
  iconName: string;
  description: string;
  image: string;
  popularSpots: string[];
  color: string;
}

export interface WeatherData {
  city: string;
  tempC: number;
  condition: string;
  humidity: number;
  windKmH: number;
  uvIndex: number;
  aqi: number;
  aqiText: string;
  hourlyForecast: { time: string; tempC: number; icon: string; rainProb: number }[];
  sevenDayForecast: { day: string; highC: number; lowC: number; condition: string }[];
  rainAlert?: string;
  recommendations: string[];
}

export interface TransportOption {
  mode: 'flight' | 'train' | 'bus' | 'taxi' | 'rental_car' | 'bike';
  provider: string;
  duration: string;
  estimatedFareINR: number;
  frequency: string;
  co2EmissionsKg: number;
  comfortRating: number;
  speedRating: number;
}

export interface UserTripSummary {
  id: string;
  destination: string;
  dates: string;
  status: 'Upcoming' | 'Completed' | 'Draft';
  image: string;
  budgetTotalINR: number;
  daysCount: number;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  name?: string;
  username: string;
  email: string;
  phone: string;
  profileImage: string;
  avatar?: string;
  gender: string;
  dateOfBirth: string;
  country: string;
  state: string;
  city: string;
  preferredLanguage: string;
  currency: string;
  timeZone: string;
  bio: string;
  memberSince: string;
  verified: boolean;
  role: 'USER' | 'ADMIN' | 'PRO Nomad Member' | string;
  visitedDestinationsCount?: number;
  totalKmTraveled?: number;
  savedTripsCount?: number;
  wishlistCount?: number;
  badges?: string[];
}

export interface AdminStats {
  totalUsers: number;
  activeUsers?: number;
  suspendedUsers?: number;
  totalTripsCreated: number;
  totalBookings: number;
  confirmedBookings?: number;
  pendingBookings?: number;
  cancelledBookings?: number;
  totalRevenueINR: number;
  totalRefundedINR?: number;
  openTickets: number;
  activeAlerts?: number;
  revenueThisMonthUSD?: number;
  activeTripGenerationsToday?: number;
  topSearchedDestinations?: { name: string; searches: number }[];
  aiModelLatencyMs?: number;
  systemStatus?: 'Operational' | 'Degraded' | 'Maintenance';
}

export interface AdminDashboardData {
  metrics: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    totalItineraries: number;
    totalBookings: number;
    confirmedBookings: number;
    pendingBookings: number;
    cancelledBookings: number;
    totalRevenueINR: number;
    totalRefundedINR: number;
    openTickets: number;
    activeAlerts: number;
  };
  revenueTrends: { date: string; amountINR: number; bookingsCount: number }[];
  bookingsByType: { type: string; count: number; totalINR: number }[];
  topDestinations: { destination: string; count: number; totalINR: number }[];
  recentBookings: any[];
  recentTickets: any[];
  recentAuditLogs: any[];
  recentAlerts: any[];
  systemHealth: {
    database: { connected: boolean; latencyMs: number; poolSize: number };
    geminiAI: { status: 'CONFIGURED' | 'MISSING_KEY'; model: string };
    razorpay: { configured: boolean; mode: string };
    weatherAPI: { status: string };
    serpAPI: { status: string };
  };
}

export interface AdminUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  phone?: string;
  city?: string;
  state?: string;
  country?: string;
  role: 'USER' | 'ADMIN' | 'SUPPORT' | 'OPERATIONS' | 'CONTENT_MANAGER' | 'FINANCE' | 'ANALYST';
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  bookingsCount?: number;
  itinerariesCount?: number;
  totalSpentINR?: number;
}

export interface AdminBooking {
  id: number;
  bookingCode: string;
  userId?: number;
  userEmail: string;
  userName?: string;
  bookingType: string;
  itemType?: string;
  itemName: string;
  destination: string;
  provider?: string;
  checkIn?: string;
  checkOut?: string;
  roomsCount?: number;
  guestsCount?: number;
  totalAmountINR: number;
  currency?: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED';
  paymentStatus: 'UNPAID' | 'PENDING' | 'PAID' | 'REFUNDED';
  paymentMethod?: string;
  specialRequests?: string;
  createdAt: string;
  passengers?: any[];
  payment?: any;
}

export interface AdminPayment {
  id: number;
  bookingId: number;
  bookingCode?: string;
  userId?: number;
  transactionId: string;
  amountINR: number;
  currency?: string;
  provider: string;
  providerOrderId?: string;
  providerPaymentId?: string;
  providerRefundId?: string;
  status: 'CREATED' | 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUND_PENDING' | 'REFUNDED';
  failureReason?: string;
  signatureVerified: string;
  paidAt?: string;
  refundedAt?: string;
  createdAt: string;
}

export interface AdminSupportTicket {
  id: number;
  ticketCode: string;
  userId?: number;
  userEmail: string;
  userName?: string;
  bookingId?: number;
  paymentId?: number;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  subject?: string;
  message: string;
  rating?: number;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'RESOLVED' | 'CLOSED';
  assignedTo?: string | number;
  assignedToEmail?: string;
  adminNotes?: string;
  resolutionNotes?: string;
  internalNotes?: any[];
  resolvedAt?: string;
  createdAt: string;
}

export interface AdminAuditLog {
  id: number;
  actorUserId?: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  previousValue?: any;
  newValue?: any;
  metadata?: any;
  ipAddress?: string;
  createdAt: string;
}

export interface AdminAlertItem {
  id: number;
  code: string;
  title: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  location: string;
  date: string;
  status: 'Active' | 'Resolved' | 'Acknowledged';
  summary: string;
  metadata?: any;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
}

export interface FlightAirport {
  id: string;
  name: string;
  time: string;
}

export interface FlightSegment {
  departure_airport: FlightAirport;
  arrival_airport: FlightAirport;
  duration: number; // in minutes
  formatted_duration: string;
  airplane?: string;
  airline: string;
  airline_logo?: string;
  travel_class?: string;
  flight_number: string;
  legroom?: string;
  extensions?: string[];
  overnight?: boolean;
}

export interface FlightLayover {
  airport_id: string;
  airport_name: string;
  duration: number; // minutes
  formatted_duration: string;
}

export interface FlightCarbonEmissions {
  this_flight?: number;
  typical_for_this_route?: number;
  difference_percent?: number;
}

export interface FlightItem {
  id: string;
  airline: string;
  airline_logo?: string;
  flight_number: string;
  departure_airport: FlightAirport;
  arrival_airport: FlightAirport;
  departure_time: string;
  arrival_time: string;
  duration: number; // total duration in minutes
  formatted_duration: string;
  stops: number; // 0 = Non-stop, 1 = 1 stop, 2 = 2+ stops
  stops_label: 'Non-stop' | '1 stop' | 'Multiple stops';
  layovers?: FlightLayover[];
  price: number;
  formatted_price: string;
  currency: string;
  travel_class: string;
  airplane?: string;
  booking_link?: string;
  booking_token?: string;
  carbon_emissions?: FlightCarbonEmissions;
  is_best_flight?: boolean;
  overnight?: boolean;
  extensions?: string[];
  segments: FlightSegment[];
}

export interface FlightPriceInsights {
  lowest_price?: number;
  price_level?: string;
  typical_price_range?: [number, number];
  price_history?: [number, number][];
}

export interface FlightSearchMetadata {
  id?: string;
  status?: string;
  created_at?: string;
  google_flights_url?: string;
  total_time_taken?: number;
}

export interface FlightSearchResponse {
  success: boolean;
  best_flights: FlightItem[];
  other_flights: FlightItem[];
  total_count: number;
  search_metadata: FlightSearchMetadata;
  price_insights?: FlightPriceInsights;
  airports?: any[];
  error?: string | null;
  cached?: boolean;
  query?: {
    departure_id: string;
    arrival_id: string;
    outbound_date: string;
    return_date?: string;
    type: string;
    currency: string;
    travel_class?: string;
    adults?: number;
    stops?: string;
  };
}

export type CommunityAlertCategory = 
  | 'road_construction' 
  | 'traffic' 
  | 'flood' 
  | 'accident' 
  | 'unsafe_area' 
  | 'other';

export interface CommunityAlert {
  id: string | number;
  code: string;
  category: CommunityAlertCategory;
  title: string;
  description: string;
  location: string;
  route?: string;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  imageUrl?: string;
  reporterName: string;
  reporterEmail?: string;
  confirmationsCount: number;
  userConfirmed?: boolean;
  status: 'Active' | 'Verified' | 'Resolved';
  coordinates?: { lat: number; lng: number };
  createdAt: string;
  resolvedAt?: string;
}

export interface TravelHistoryItem {
  id: string | number;
  title: string;
  destination: string;
  origin: string;
  routeTaken: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  budgetINR: number;
  travelStyle: string;
  rating: number;
  placesVisited: string[];
  hotelStayed?: string;
  flightOrTrain?: string;
  photoUrl?: string;
  notes?: string;
  safetyReportsContributed?: number;
}

export interface GuardianLink {
  id: string | number;
  familyCode: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  dependentName: string;
  dependentPhone?: string;
  consentActive: boolean;
  currentStatus: string;
  lastLocation: string;
  lastCheckInTime: string;
  batteryLevel: number;
  sosActive: boolean;
  sosTriggeredAt?: string;
  activeTripName: string;
  routeAlertsCount: number;
}

export interface TravelConnection {
  id: string | number;
  name: string;
  email: string;
  avatar: string;
  status: 'CONNECTED' | 'SUGGESTED';
  discoveryOptIn: boolean;
  currentCity: string;
  proximityAlert?: string;
  mutualDestinations: string[];
  travelStyleMatch: string;
  compatibilityScore: number;
}


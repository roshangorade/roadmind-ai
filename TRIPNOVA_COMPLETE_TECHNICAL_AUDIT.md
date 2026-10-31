# TripNova AI (RoamMind AI) — Comprehensive Technical & Architecture Audit

> **Document Classification:** System Engineering Architecture & Technical Audit  
> **Target Audience:** System Architects, Lead Engineers, AI Integration Specialists  
> **Audit Date:** March 2026  
> **Environment Status:** Monolithic Full-Stack (React 18 SPA + Node.js/Express 4 + PostgreSQL via Drizzle ORM + Google GenAI SDK + SerpApi Suite)

---

## Executive Summary & System Overview

TripNova AI (internally referencing both TripNova and RoamMind travel intelligence engines) is a production full-stack travel planner and booking web application tailored for domestic and international travel with deep India-first localization. The system is designed to synthesize AI-driven day-by-day itineraries, live hotel availability, multi-leg flight schedules, local point-of-interest discovery, transit routing, weather intelligence, and simulated transactional booking pipelines.

### Core Stack & Framework Footprint
- **Frontend Layer:** React 18 with TypeScript, Vite build toolchain, Tailwind CSS v4 utility architecture, Lucide-React iconographic suite, Leaflet & OpenStreetMap geospatial visualizer.
- **Backend Service Layer:** Express.js 4 server running under Node.js runtime with `tsx` development execution and `esbuild` production CJS bundle compilation (`dist/server.cjs`).
- **Database Engine & ORM:** Google Cloud SQL PostgreSQL instance managed through Drizzle ORM schema migrations and connection pooling (`pg.Pool`).
- **AI / LLM Engine:** Google GenAI TypeScript SDK (`@google/genai`) invoking model `gemini-3.6-flash` with structured JSON schema enforcement.
- **External Data Providers:** SerpApi (Google Flights Engine, Google Hotels Engine, Google Local Search, Google Events Direct, Google Travel Explore, Google Maps Navigation), WeatherAPI (forecast & UV index), and Razorpay Test Sandbox.

---

## 1. Project Directory & File Inventory

```
.
├── .env.example                       # Documented environment secrets & runtime config
├── drizzle.config.ts                  # Drizzle ORM schema path & migration configuration
├── metadata.json                      # AI Studio platform capabilities & permissions
├── package.json                       # Full-stack dependencies & scripts (Express, React, Vite, Drizzle)
├── server.ts                          # Unified API Gateway, Route Handlers, Seeding, & Vite Middleware
├── tsconfig.json                      # TypeScript root compiler configuration
├── tsconfig.node.json                 # Node TypeScript config
├── vite.config.ts                     # Vite bundler configuration & Tailwind integration
├── public/                            # Static media and favicons
└── src/
    ├── App.tsx                        # Root orchestrator: global state, tabs, drawers, and modal views
    ├── main.tsx                       # React DOM entrypoint
    ├── index.css                      # Tailwind CSS v4 root stylesheet
    ├── types.ts                       # Universal TypeScript interfaces and domain models
    ├── components/
    │   ├── AboutUsModal.tsx           # Company story, platform mission, and developer profile
    │   ├── AIFoodDiscovery.tsx        # Cuisine discovery engine with regional food cards
    │   ├── AIPlannerChat.tsx          # Conversational & parameter-driven itinerary generator
    │   ├── AdminDashboard.tsx         # Executive RBAC administrative console with CRUD modules
    │   ├── AuthModal.tsx              # Multi-mode Sign-In, Sign-Up, and Admin Key Escalation modal
    │   ├── BookingModal.tsx           # Multi-step checkout, passenger records, and voucher generator
    │   ├── DestinationModal.tsx       # Destination deep-dive modal (attractions, dos/donts, tips)
    │   ├── FeedbackForm.tsx           # User feedback ticket submission component
    │   ├── FlightsSection.tsx         # Live & fallback SerpApi Google Flights search UI
    │   ├── FoodSection.tsx            # Curated and AI-recommended dining directory
    │   ├── Footer.tsx                 # Universal footer with tab routing and developer acknowledgments
    │   ├── GoogleNewsSection.tsx      # Real-time travel industry and tourism news via SerpApi
    │   ├── HeroSection.tsx            # Dynamic travel search hero with instant itinerary prompt triggers
    │   ├── HotelsSection.tsx          # Google Hotels explorer with live SerpApi & fallback stays
    │   ├── LocalIntelligenceSection.tsx # State alerts, regional events, and smart insights
    │   ├── MapView.tsx                # Interactive destination map view
    │   ├── Navbar.tsx                 # Sticky navigation with horizontal scroll and auth popovers
    │   ├── OpenStreetMapLeaflet.tsx   # Leaflet-based dynamic geospatial map wrapper
    │   ├── PopularDestinations.tsx    # High-impact destination showcase with wishlist triggers
    │   ├── SerpEventsAndPlaces.tsx    # Live events and places feed powered by SerpApi
    │   ├── SmartRouteRecommendation.tsx # Highway transit, toll, and scenic route advisor
    │   ├── TransportSection.tsx       # Commute advisor (Cab, Bus, Train, Flight comparisons)
    │   ├── TravelCategories.tsx       # Archetype category badges (Beach, Mountains, Luxury, etc.)
    │   ├── TripItineraryView.tsx      # Rich day-wise itinerary visualizer with PDF download & sharing
    │   ├── UserDashboard.tsx          # Traveler dashboard (Saved trips, bookings, wishlist, profile)
    │   └── WeatherWidget.tsx          # Multi-day WeatherAPI forecast and curated fallback widget
    ├── data/
    │   └── travelData.ts              # Curated fallback datasets (Destinations, Hotels, Food, Defaults)
    ├── db/
    │   ├── index.ts                   # PostgreSQL pool connection and Drizzle client initialization
    │   └── schema.ts                  # Drizzle relational schema definitions & table constraints
    ├── lib/
    │   └── firebase-admin.ts          # Optional Firebase Admin SDK initialization for hybrid token auth
    ├── middleware/
    │   └── auth.ts                    # JWT verification, Firebase token verification, and RBAC guards
    └── services/
        ├── localIntelligence.ts       # Curated domain knowledge (Events, Alerts, State food, Routes)
        ├── serpApiFlightsService.ts   # Google Flights API adapter & mock fallback routes
        ├── serpApiMapsService.ts      # Google Maps Routing API adapter & mock directions
        └── serpApiService.ts          # Google Hotels, Local, Events, News, and Discovery adapters
```

---

## 2. Complete Database Schema Architecture (PostgreSQL / Drizzle ORM)

The application utilizes PostgreSQL managed through Drizzle ORM. All schema declarations reside in `/src/db/schema.ts`.

### Table Inventory & Field Definitions

```
┌─────────────────────────┐       ┌─────────────────────────┐       ┌─────────────────────────┐
│         users           │       │       itineraries       │       │        bookings         │
├─────────────────────────┤       ├─────────────────────────┤       ├─────────────────────────┤
│ id (PK, Serial)         │◄──┐   │ id (PK, Serial)         │       │ id (PK, Serial)         │◄──┐
│ uid (VarChar, Unique)   │   └───│ userId (FK -> users.id) │       │ bookingCode (VarChar)   │   │
│ email (VarChar, Unique) │       │ title (VarChar)         │       │ userId (FK -> users.id) │   │
│ passwordHash (Text)     │       │ destination (VarChar)   │       │ userEmail (VarChar)     │   │
│ role (USER | ADMIN)     │       │ startDate (VarChar)     │       │ itemType (hotel|flight) │   │
│ name, username, phone   │       │ totalEstimatedCostINR   │       │ totalAmountINR (Int)    │   │
│ city, state, country    │       │ data (JSONB)            │       │ status (CONFIRMED|etc)  │   │
└─────────────────────────┘       └─────────────────────────┘       └─────────────────────────┘   │
             ▲                                                                                    │
             │                    ┌─────────────────────────┐       ┌─────────────────────────┐   │
             │                    │        payments         │       │       passengers        │   │
             │                    ├─────────────────────────┤       ├─────────────────────────┤   │
             ├────────────────────│ userId (FK -> users.id) │       │ id (PK, Serial)         │   │
             │                    │ bookingId (FK -> book.) ├───────│ bookingId (FK -> book.) ├───┘
             │                    │ transactionId (VarChar) │       │ fullName, age, gender   │
             │                    │ amountINR, status       │       │ idType, idNumber        │
             │                    └─────────────────────────┘       └─────────────────────────┘
             │
             │  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
             └──┤ favorites            │  │ admin_destinations   │  │ admin_hotels         │
                ├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
                │ support_tickets      │  │ admin_restaurants    │  │ admin_events/alerts  │
                └──────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

1. **`users` Table:**
   - `id`: Serial Primary Key.
   - `uid`: Unique identifier string (`usr_...`).
   - `email`: Normalized unique email string.
   - `passwordHash`: Bcrypt-hashed password.
   - `firstName`, `lastName`, `name`, `username`, `phone`, `city`, `state`, `country`, `bio`.
   - `role`: Role string (`'USER'` or `'ADMIN'`), default `'USER'`.
   - `avatar`, `profileImage`: Remote image URLs.
   - `createdAt`, `updatedAt`: Timestamps with default now.

2. **`itineraries` Table:**
   - `id`: Serial Primary Key.
   - `userId`: Foreign Key referencing `users.id` (Nullable for guest sessions).
   - `title`: Itinerary descriptive title.
   - `destination`, `startDate`, `endDate`.
   - `totalEstimatedCostINR`: Calculated aggregate expense in INR.
   - `data`: Complete structured JSON payload containing day-by-day activities, checklists, coordinates, and local tips.
   - `createdAt`: Timestamp.

3. **`bookings` Table:**
   - `id`: Serial Primary Key.
   - `bookingCode`: Unique alpha-numeric voucher code (`TRIP-NOV-XXXXX`).
   - `userId`: Nullable foreign key referencing `users.id`.
   - `userEmail`, `userName`.
   - `itemType`: Target entity (`'hotel'`, `'flight'`, `'package'`, `'transport'`).
   - `itemId`, `itemName`, `destination`.
   - `checkIn`, `checkOut`, `roomsCount`, `roomType`, `guestsCount`.
   - `totalAmountINR`: Final billable amount.
   - `currency`: Default `'INR'`.
   - `status`: Reservation status (`'CONFIRMED'`, `'PENDING'`, `'CANCELLED'`).
   - `paymentStatus`: Status (`'PAID'`, `'REFUNDED'`, `'PENDING'`).
   - `paymentMethod`: Method identifier (`'Razorpay Test Sandbox'`, `'UPI'`, etc.).
   - `specialRequests`: Text instructions.
   - `metadata`: Flexible JSON metadata.

4. **`passengers` Table:**
   - `id`: Serial Primary Key.
   - `bookingId`: Foreign Key referencing `bookings.id` on delete cascade.
   - `fullName`, `email`, `phone`, `age`, `gender`, `idType`, `idNumber`.
   - `isPrimary`: String flag (`'true'` / `'false'`).

5. **`payments` Table:**
   - `id`: Serial Primary Key.
   - `bookingId`: Foreign Key referencing `bookings.id`.
   - `userId`: Nullable foreign key referencing `users.id`.
   - `transactionId`: Unique transaction tracking string (`TXN_RAZOR_...`).
   - `amountINR`, `currency`.
   - `provider`: Gateway provider (`'RAZORPAY_TEST'`, `'UPI_SANDBOX'`).
   - `providerOrderId`, `providerPaymentId`.
   - `status`: Transaction status (`'PAID'`, `'FAILED'`, `'REFUNDED'`).
   - `signatureVerified`: Cryptographic verification flag.

6. **`favorites` Table:**
   - `id`: Serial Primary Key.
   - `userId`: Nullable foreign key referencing `users.id`.
   - `userEmail`: Email index for unauthenticated or synchronized cross-device access.
   - `itemType`: `'destination'` | `'hotel'` | `'restaurant'`.
   - `itemId`, `itemName`.
   - `itemData`: JSON snapshot of the favorited entity.

7. **`supportTickets` Table:**
   - `id`: Serial Primary Key.
   - `ticketCode`: Reference code (`TCK-XXXX`).
   - `userId`: Nullable FK to `users.id`.
   - `userEmail`, `userName`, `category`, `subject`, `message`, `rating`, `status`.

8. **Admin Dynamic Catalog Tables (`adminDestinations`, `adminHotels`, `adminRestaurants`, `adminEvents`, `adminAlerts`):**
   - Provide persistent PostgreSQL storage for CRUD operations triggered via the Admin Dashboard.
   - Auto-seeded on boot if empty from `/src/data/travelData.ts`.

---

## 3. API Inventory & Endpoints Reference

All API routes are served under `/api/*` in `server.ts` and bounded by IP-based rate limiters (`express-rate-limit`).

### Authentication & User Identity Routes
| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public (Rate Limited) | Registers a new user. Supports ADMIN escalation via `adminKey`. |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticates user via email/username + bcrypt password hash. Generates JWT. |
| `POST` | `/api/auth/verify-admin-key` | Public | Validates administrative secret key against server whitelist. |
| `GET` | `/api/auth/me` | Authenticated (`requireAuth`) | Retrieves authenticated user profile from PostgreSQL. |
| `PUT` | `/api/auth/profile` | Authenticated (`requireAuth`) | Updates user details, avatar, bio, and location. |

### Itinerary & AI Planning Routes
| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `POST` | `/api/planner/generate` | Public / Optional Auth | Invokes Gemini 3.6 Flash with travel parameters; fallback to curated engine. |
| `GET` | `/api/itineraries` | Public / Optional Auth | Fetches user's saved itineraries or public highlights. |
| `POST` | `/api/itineraries` | Public / Optional Auth | Persists custom or AI itinerary into PostgreSQL `itineraries` table. |
| `DELETE` | `/api/itineraries/:id` | Authenticated (`requireAuth`) | Deletes an itinerary by numeric ID. |
| `POST` | `/api/expense/calculate` | Public | Calculates estimated expense breakdown (stays, food, transit, buffer) across currencies. |

### SerpApi & Live Data Exploration Routes
| Method | Endpoint | Query Parameters | Description |
|---|---|---|---|
| `GET` | `/api/search/hotels` | `destination`, `checkIn`, `checkOut` | Searches Google Hotels via SerpApi; falls back to curated database stays. |
| `GET` | `/api/search/local` | `location`, `q` | Searches local places and restaurants via SerpApi Google Local. |
| `GET` | `/api/events` | `location`, `q` | Retrieves events via SerpApi Google Events engine. |
| `GET` | `/api/discover-places` | `location`, `q` | Discovers top tourist spots and attractions via SerpApi. |
| `GET` | `/api/flights/search` | `departure_id`, `arrival_id`, `outbound_date`, `return_date`, `type`, `travel_class` | Retrieves live flights via SerpApi Google Flights engine. |
| `GET` | `/api/maps/directions` | `origin`, `destination`, `mode` | Fetches navigation route, distance, duration, and steps via SerpApi Maps. |
| `POST` | `/api/maps/directions` | Body: `{ origin, destination, mode }` | POST variant for routing calculations. |
| `GET` | `/api/serp/flights-autocomplete` | `q` | Airport and city autocomplete suggestions. |
| `GET` | `/api/serp/hotels-autocomplete` | `q` | Hotel name and location autocomplete. |
| `GET` | `/api/serp/news` | `q`, `gl`, `hl` | Real-time tourism and travel news via Google News. |
| `GET` | `/api/serp/events` | `q`, `gl`, `hl` | Direct engine search for regional events. |
| `GET` | `/api/serp/maps-autocomplete` | `q`, `ll` | Place autocomplete for maps. |
| `GET` | `/api/serp/travel-explore` | `departure_id`, `currency`, `type` | Destination discovery based on origin flight hubs. |
| `GET` | `/api/serp/google-search` | `q`, `location`, `google_domain` | General web queries for travel insights. |

### Booking & Transactional Routes
| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `POST` | `/api/bookings/create` | Public / Optional Auth | Atomically creates booking record, passenger rows, and payment receipt in PostgreSQL. |
| `GET` | `/api/bookings/my-bookings` | Public / Optional Auth | Retrieves bookings associated with current session email. |
| `GET` | `/api/bookings/:idOrCode` | Public | Fetches detailed booking voucher with passengers and payment breakdown. |
| `PATCH`| `/api/bookings/:id/cancel`| Authenticated (`requireAuth`) | Cancels booking and flags payment status as REFUNDED. |
| `POST` | `/api/payments/create-order` | Public | Generates test Razorpay order payload with calculated paise amounts. |
| `POST` | `/api/payments/verify` | Public | Verifies payment transaction status. |

### Local Intelligence & Catalog Routes
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/destinations` | Fetches all destinations from PostgreSQL `adminDestinations` or static fallback. |
| `GET` | `/api/hotels` | Fetches hotels filtered by destination and accommodation type. |
| `GET` | `/api/restaurants` | Fetches restaurants filtered by destination. |
| `POST`| `/api/weather` | Fetches 7-day forecast from WeatherAPI or returns localized climatological data. |
| `GET` | `/api/intelligence/events` | Returns regional festivals and events. |
| `GET` | `/api/intelligence/alerts` | Returns travel advisories, monsoon alerts, and permits. |
| `POST`| `/api/food/ai-recommend` | Returns AI food recommendations based on dietary preferences. |
| `POST`| `/api/route/smart-recommend`| Recommends highway transit options, scenic stopovers, and toll info. |
| `GET` | `/api/food/state-wise` | Returns traditional signature dishes for any Indian state/city. |
| `POST`| `/api/feedback` | Creates a new customer support ticket in PostgreSQL. |
| `GET` | `/api/support/my-tickets` | Retrieves support tickets by user email. |

### Admin Operations & Catalog Management Routes
| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `GET` | `/api/admin/stats` | Admin Only | System-wide analytics (user counts, trips created, bookings, system health). |
| `GET` | `/api/admin/users` | Admin Only | Lists registered users with roles, locations, and joined dates. |
| `GET` | `/api/admin/trips` | Admin Only | Lists generated travel itineraries saved in database. |
| `GET` | `/api/admin/bookings` | Admin Only | Lists all hotel and package reservations. |
| `GET` | `/api/admin/destinations` | Admin Only | Lists destination records. |
| `POST`| `/api/admin/destinations` | Admin Only | Adds a new destination to database. |
| `PUT` | `/api/admin/destinations/:id` | Admin Only | Modifies destination details. |
| `GET` | `/api/admin/hotels` | Admin Only | Lists hotel catalog entries. |
| `POST`| `/api/admin/hotels` | Admin Only | Adds a new hotel to catalog. |
| `GET` | `/api/admin/restaurants` | Admin Only | Lists restaurant catalog entries. |
| `POST`| `/api/admin/restaurants` | Admin Only | Adds a new restaurant to catalog. |
| `GET` | `/api/admin/events` | Admin Only | Lists active and upcoming events. |
| `POST`| `/api/admin/events` | Admin Only | Creates an official event entry. |
| `GET` | `/api/admin/alerts` | Admin Only | Lists active travel advisories. |
| `POST`| `/api/admin/alerts` | Admin Only | Publishes a travel alert or weather advisory. |
| `GET` | `/api/admin/feedback` | Admin Only | Reviews user feedback submissions and ratings. |
| `GET` | `/api/admin/db-overview` | Admin Only | Live row count and status across all 10 PostgreSQL tables. |

---

## 4. AI & Gemini Integration Architecture

### Model Configuration & Client Initialization
- **SDK:** `@google/genai` (v0.1.1+).
- **Target Model:** `gemini-3.6-flash` (updated from legacy aliases).
- **Client Configuration:**
  ```typescript
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
  ```
- **Generation Parameters:**
  - `responseMimeType: 'application/json'` to enforce structured, parseable schema responses.
  - Zero hallucination prompt constraints requiring structured keys: `title`, `destination`, `origin`, `durationDays`, `travelersCount`, `totalEstimatedCostINR`, `currency`, `days` array, `packingChecklist`, `localTips`, and `emergencyContacts`.

---

## 5. Root Cause Analysis: Generic / Static Itineraries (Mumbai/Goa Fallback)

During our codebase inspection, we conducted a rigorous tracing of how itineraries and search results are generated. The root causes behind "generic" or recurring default itineraries (e.g., Mumbai to Goa) are identified as follows:

### 1. Default Frontend Form State Pre-population
In `src/components/AIPlannerChat.tsx` (lines 40-45) and `src/components/HeroSection.tsx`, the component state initializes with hardcoded values:
- `destination`: `'Goa'`
- `origin`: `'Mumbai'`
- `days`: `3`
- `travelers`: `2`
- `budget`: `'moderate'`

When a user submits the free-form text input without altering the structured dropdowns, or when a generic prompt is sent, `AIPlannerChat.tsx` (line 121) executes:
```typescript
destination: userText.length < 30 ? userText : 'Goa'
```
If `userText` exceeds 30 characters and is not recognized as a standalone city name, it defaults to `'Goa'`.

### 2. Missing or Rate-Limited External API Keys (`GEMINI_API_KEY` & `SERPAPI_API_KEY`)
- If `GEMINI_API_KEY` is not present in the runtime environment or encounters a quota limit, `server.ts` (lines 1702-1795) catches the error and executes the **Curated Intelligence Fallback Engine**.
- This fallback engine generates structured mock days using template strings (`"Day ${idx + 1} highlight exploration in ${destination}"`, `"Old Quarter Heritage Café"`, `"Guided Exploration of ${destination} Landmark Fort / Palace"`).
- Similarly, in `serpApiService.ts` and `serpApiFlightsService.ts`, when `SERPAPI_API_KEY` is absent, the services execute `getFallbackHotels()`, `getFallbackPlaces()`, and `getFallbackFlights()`, which return fixed sets of Goa, Mumbai, and Delhi venues.

---

## 6. Authentication, Security & RBAC Architecture

The platform features a dual-layer security model combining local JWT hashing with optional Firebase Admin SDK token validation.

```
                  ┌──────────────────────────────┐
                  │      Incoming Request        │
                  │ (Authorization: Bearer <tok>)│
                  └──────────────┬───────────────┘
                                 │
                     ┌───────────▼───────────┐
                     │ /src/middleware/auth  │
                     └───────────┬───────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         │                                               │
┌────────▼────────┐                             ┌────────▼────────┐
│  Standard JWT   │                             │ Firebase Admin  │
│ (jwt.verify)    │                             │ (verifyIdToken) │
└────────┬────────┘                             └────────┬────────┘
         │                                               │
         └───────────────────────┬───────────────────────┘
                                 │
                     ┌───────────▼───────────┐
                     │ Attach req.user       │
                     │ (uid, email, role)    │
                     └───────────┬───────────┘
                                 │
                     ┌───────────▼───────────┐
                     │ requireAdmin Guard    │
                     │ (Checks role==='ADMIN'│
                     └───────────────────────┘
```

1. **Password Security:** Passwords are encrypted using `bcryptjs` with salt rounds = 10.
2. **JWT Tokens:** Signed using `JWT_SECRET` (falling back to a secure runtime seed) with a 7-day validity duration.
3. **Role-Based Access Control (RBAC):**
   - **`USER` Role:** Standard travelers. Can create bookings, manage wishlists, submit feedback, and view their own itineraries.
   - **`ADMIN` Role:** Access to `/api/admin/*` and the Admin Dashboard.
   - **Escalation Security:** Administrative accounts cannot be registered without presenting a valid `ADMIN_SECRET_KEY` verified against server-side secret stores (`VALID_ADMIN_KEYS`).
4. **Rate Limiting:**
   - General API limiter: 180 requests/minute.
   - AI Planner limiter: 40 requests/15 minutes.
   - Search & Autocomplete limiter: 80 requests/minute.
   - Auth limiter: 50 requests/15 minutes.

---

## 7. Frontend Architecture & Component Interaction Flow

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                       App.tsx                                          │
│  (Global State: activeTab, isDarkMode, currency, wishlist, currentUser, savedTrips)    │
└──────┬──────────────────┬──────────────────┬──────────────────┬─────────────────┬──────┘
       │                  │                  │                  │                 │
┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐   ┌──────▼──────┐
│   Navbar    │    │ HeroSection │    │ AIPlanner   │    │Hotels/Flight│   │Admin/User   │
│(Scroll Tabs)│    │(Instant Gen)│    │(Gemini Chat)│    │(SerpSearch) │   │ Dashboards  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘   └─────────────┘
```

- **Universal Tab Controller (`activeTab`):** Supports `'home'`, `'map'`, `'ai-planner'`, `'categories'`, `'hotels'`, `'flights'`, `'food'`, `'transport'`, `'news'`, `'weather'`, `'dashboard'`, and `'admin'`.
- **Theme Engine:** Fully responsive Dark/Light mode synchronized with `localStorage` (`tripnova_theme`) and Tailwind's `.dark` class.
- **Wishlist Engine:** Dual synchronization with local state and PostgreSQL `favorites` table.
- **Booking Flow Modal:** Multi-step wizard validating travel dates, passenger identities, Aadhaar/Passport IDs, payment mode selection, and rendering printable HTML booking vouchers.

---

## 8. Key Findings, Technical Debt & Strategic Recommendations

### Strengths
1. **Resilient Fallback Design:** The application never displays blank or crashed states when third-party APIs (Gemini, SerpApi, WeatherAPI) are unconfigured or depleted; it seamlessly delivers curated fallback data.
2. **Complete Full-Stack Schema:** Drizzle ORM and PostgreSQL are properly wired for end-to-end persistent workflows across users, itineraries, bookings, passengers, and admin entities.
3. **Clean Component Modularity:** Frontend views and API endpoints are cleanly separated into dedicated modules.

### Recommended Architectural Enhancements for Next AI / Development Phase
1. **Dynamic Prompt Extraction in AI Planner:** Enhance `handleSendMessage` in `AIPlannerChat.tsx` to use regex or lightweight intent extraction to detect destinations, duration, and budgets directly from user text instead of defaulting to `'Goa'`.
2. **Environment Variable Injection:** Ensure `GEMINI_API_KEY`, `SERPAPI_API_KEY`, and `WEATHER_API_KEY` are provided in `.env` for real-time global search.
3. **Admin Token Rotation:** Transition `VALID_ADMIN_KEYS` to database-backed cryptographic roles rather than in-memory sets.

---

*Audit completed and certified by Google AI Studio Senior Systems Engineering Agent.*

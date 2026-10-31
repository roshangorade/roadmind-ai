import React, { useState, useEffect, useRef } from 'react';
import { TravelItinerary, BudgetTier, TravelStyle } from '../types';
import { TripItineraryView } from './TripItineraryView';
import { Sparkles, Send, Bot, User, History, PlusCircle, Calculator, Package, CloudSun, Globe, DollarSign, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

interface AIPlannerChatProps {
  isDarkMode: boolean;
  initialQuery?: any;
  activeItineraryProp?: TravelItinerary | null;
  savedItineraries: TravelItinerary[];
  onSaveItinerary: (itinerary: TravelItinerary) => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  itineraryData?: TravelItinerary;
  timestamp: string;
}

let globalMessageSeq = 0;
const generateUniqueMsgId = (prefix: string = 'msg'): string => {
  globalMessageSeq = (globalMessageSeq + 1) % 1000000;
  const randomSuffix = Math.random().toString(36).substring(2, 9);
  return `${prefix}_${Date.now()}_${globalMessageSeq}_${randomSuffix}`;
};

export const AIPlannerChat: React.FC<AIPlannerChatProps> = ({
  isDarkMode,
  initialQuery,
  activeItineraryProp,
  savedItineraries,
  onSaveItinerary
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome_init',
      sender: 'ai',
      text: 'Namaste & Welcome! I am your AI Travel Concierge. Tell me where you wish to travel (e.g. "Mumbai to Sambhajinagar", "Pune to Goa", "Delhi to Jaipur") or customize your itinerary with verified landmarks, authentic dining, and real-time routes!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState(initialQuery?.destination || '');
  const [origin, setOrigin] = useState(initialQuery?.origin || '');
  const [days, setDays] = useState(initialQuery?.durationDays || 3);
  const [travelers, setTravelers] = useState(initialQuery?.travelersCount || 2);
  const [budget, setBudget] = useState<BudgetTier>(initialQuery?.budgetTier || 'moderate');
  const [customDailyBudgetINR, setCustomDailyBudgetINR] = useState<number>(initialQuery?.customBudgetINR || 4500);

  const [activeViewMode, setActiveViewMode] = useState<'itinerary' | 'chat'>('chat');
  const [currentActiveItinerary, setCurrentActiveItinerary] = useState<TravelItinerary | null>(activeItineraryProp || null);

  const [loadingStep, setLoadingStep] = useState<string>('Finding verified places in destination...');
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  // Guard to prevent duplicate execution in StrictMode or fast re-renders
  const lastExecutedQueryRef = useRef<string>('');

  // Sync activeItineraryProp if passed from parent
  useEffect(() => {
    if (activeItineraryProp) {
      setCurrentActiveItinerary(activeItineraryProp);
      setActiveViewMode('itinerary');
    }
  }, [activeItineraryProp]);

  // Execute trip generation from query parameters
  const executeGenerateTrip = async (params: {
    origin?: string;
    destination: string;
    durationDays?: number;
    travelersCount?: number;
    budgetTier?: BudgetTier;
    customBudgetINR?: number;
    isTotalBudget?: boolean;
    travelStyle?: TravelStyle;
    interests?: string[];
    transportMode?: string;
    isRoundTrip?: boolean;
    includeEnRouteStops?: boolean;
  }) => {
    const cleanDest = params.destination.trim();
    if (!cleanDest) {
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueMsgId('ai_err'),
          sender: 'ai',
          text: "Please specify a destination city (such as Jaipur, Goa, Pune, or Delhi) before generating your itinerary.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    setLoading(true);
    const targetOrigin = (params.origin || origin || 'Pune').trim();
    const targetDays = params.durationDays || days || 4;
    const targetTravelers = params.travelersCount || travelers || 2;
    const targetBudget = params.budgetTier || budget || 'moderate';
    const targetCustomINR = params.customBudgetINR || customDailyBudgetINR || 10000;
    const isTotal = params.isTotalBudget ?? true;
    const targetTransport = params.transportMode || 'Train';
    const isRound = params.isRoundTrip !== false;

    const userMsgText = targetOrigin
      ? `Plan a ${targetDays}-day point-to-point journey from ${targetOrigin} to ${cleanDest} (${isRound ? 'Round Trip' : 'One Way'}) for ${targetTravelers} travelers via ${targetTransport} with budget ₹${targetCustomINR.toLocaleString('en-IN')}.`
      : `Plan a ${targetDays}-day journey to ${cleanDest} for ${targetTravelers} travelers with budget ₹${targetCustomINR.toLocaleString('en-IN')}.`;

    const userMsg: ChatMessage = {
      id: generateUniqueMsgId('user'),
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => (prev.some(m => m.id === userMsg.id) ? prev : [...prev, userMsg]));

    try {
      const res = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: targetOrigin,
          destination: cleanDest,
          durationDays: targetDays,
          travelersCount: targetTravelers,
          budgetTier: targetBudget,
          customBudgetINR: targetCustomINR,
          isTotalBudget: isTotal,
          travelStyle: params.travelStyle || 'couple',
          interests: params.interests || ['Culture', 'Food', 'Scenery'],
          transportMode: targetTransport,
          isRoundTrip: isRound,
          includeEnRouteStops: params.includeEnRouteStops !== false
        })
      });

      const data = await res.json();
      if (data.success && data.itinerary) {
        onSaveItinerary(data.itinerary);
        setCurrentActiveItinerary(data.itinerary);
        setActiveViewMode('itinerary');

        const aiMsg: ChatMessage = {
          id: generateUniqueMsgId('ai'),
          sender: 'ai',
          text: `Here is your verified ${data.itinerary.durationDays}-day itinerary for ${data.itinerary.destination}! Curated with authentic local landmarks, signature dining, and real transit routes.`,
          itineraryData: data.itinerary,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => (prev.some(m => m.id === aiMsg.id) ? prev : [...prev, aiMsg]));
      } else {
        const errorMsg = data.message || "We couldn't identify that destination. Please enter a city such as Jaipur, Goa, Pune, or Delhi.";
        const aiErrMsg: ChatMessage = {
          id: generateUniqueMsgId('ai_err'),
          sender: 'ai',
          text: errorMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => (prev.some(m => m.id === aiErrMsg.id) ? prev : [...prev, aiErrMsg]));
        setActiveViewMode('chat');
      }
    } catch (err) {
      console.error('Trip generation fetch error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueMsgId('ai_err'),
          sender: 'ai',
          text: 'Network or server error while generating itinerary. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setActiveViewMode('chat');
    } finally {
      setLoading(false);
    }
  };

  // Watch initialQuery prop from hero or map
  useEffect(() => {
    if (initialQuery && initialQuery.destination) {
      const queryKey = `${initialQuery.destination.trim()}_${(initialQuery.origin || '').trim()}_${initialQuery.durationDays || 4}_${initialQuery.travelersCount || 2}_${initialQuery.customBudgetINR || 10000}_${initialQuery.timestamp || ''}`;
      if (lastExecutedQueryRef.current === queryKey) {
        return;
      }
      lastExecutedQueryRef.current = queryKey;

      setDestination(initialQuery.destination);
      if (initialQuery.origin) setOrigin(initialQuery.origin);
      if (initialQuery.durationDays) setDays(initialQuery.durationDays);
      if (initialQuery.travelersCount) setTravelers(initialQuery.travelersCount);
      if (initialQuery.budgetTier) setBudget(initialQuery.budgetTier);
      if (initialQuery.customBudgetINR) setCustomDailyBudgetINR(initialQuery.customBudgetINR);

      executeGenerateTrip({
        origin: initialQuery.origin || '',
        destination: initialQuery.destination,
        durationDays: initialQuery.durationDays || 4,
        travelersCount: initialQuery.travelersCount || 2,
        budgetTier: initialQuery.budgetTier || 'moderate',
        customBudgetINR: initialQuery.customBudgetINR || 10000,
        isTotalBudget: initialQuery.isTotalBudget ?? true,
        travelStyle: initialQuery.travelStyle || 'couple',
        interests: initialQuery.interests || ['Culture', 'Food', 'Scenery'],
        transportMode: initialQuery.transportMode || 'Train',
        isRoundTrip: initialQuery.isRoundTrip !== false,
        includeEnRouteStops: initialQuery.includeEnRouteStops !== false
      });
    }
  }, [initialQuery?.destination, initialQuery?.origin, initialQuery?.timestamp]);

  // Rotate loading steps while generating
  useEffect(() => {
    if (!loading) {
      setLoadingStepIndex(0);
      return;
    }

    const steps = [
      `Finding verified landmarks in ${destination || 'selected destination'}...`,
      `Checking authentic regional restaurants and cafes...`,
      `Calculating live transit route and travel times...`,
      `Checking local seasonal weather and forecasts...`,
      `Structuring day-wise schedule and budget breakdown...`,
      `Verifying recommendations against authentic catalog...`
    ];

    setLoadingStep(steps[0]);
    const interval = setInterval(() => {
      setLoadingStepIndex(prev => {
        const next = (prev + 1) % steps.length;
        setLoadingStep(steps[next]);
        return next;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [loading, destination]);

  // Sidebar Tool Active Tab
  const [activeTool, setActiveTool] = useState<'history' | 'budget' | 'packing' | 'weather'>('history');

  // Currency Converter Quick State
  const [inrAmount, setInrAmount] = useState(10000);

  const handleGenerateTripFromControls = async () => {
    if (!destination || destination.trim().length === 0) {
      const errId = generateUniqueMsgId('ai_err');
      setMessages(prev => [
        ...prev,
        {
          id: errId,
          sender: 'ai',
          text: 'Please specify a destination city or state before generating your itinerary.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    await executeGenerateTrip({
      origin: origin.trim(),
      destination: destination.trim(),
      durationDays: days,
      travelersCount: travelers,
      budgetTier: budget,
      customBudgetINR: customDailyBudgetINR,
      travelStyle: 'couple',
      interests: ['Culture', 'Food', 'Scenery']
    });
  };

  const parseUserPrompt = (prompt: string) => {
    let parsedDest = '';
    let parsedOrigin = '';
    let parsedDays = days;
    let parsedTravelers = travelers;

    const trimmed = prompt.trim();

    // 1. Check pattern: "[From] [City] to [City]" (e.g. "Mumbai to Sambhajinagar", "From Delhi to Jaipur")
    const fromToMatch = trimmed.match(/(?:from\s+)?([A-Za-z\s]+?)\s+to\s+([A-Za-z\s]+?)(?:\s+(?:for|in|with|\d+|-day|days|day)|$|\.)/i);
    if (fromToMatch && fromToMatch[1] && fromToMatch[2]) {
      const p1 = fromToMatch[1].trim().replace(/^(?:plan|craft|create|suggest|generate|a|the|travel|trip)\s+/i, '').trim();
      const p2 = fromToMatch[2].trim();
      if (p1 && p2) {
        parsedOrigin = p1;
        parsedDest = p2;
      }
    }

    // 2. If no destination from pattern 1, check pattern: "[trip to / travel to / in] [City]"
    if (!parsedDest) {
      const toMatch = trimmed.match(/(?:trip to|travel to|visit to|plan a trip to|guide to|vacation in|plan for|in|explore)\s+([A-Za-z\s]+?)(?:\s+(?:for|from|with|\d+|-day|days|day)|$|\.)/i);
      if (toMatch && toMatch[1]) {
        parsedDest = toMatch[1].trim();
      }
    }

    // 3. Check pattern: "from [City]" if origin not yet found
    if (!parsedOrigin) {
      const fromMatch = trimmed.match(/from\s+([A-Za-z\s]+?)(?:\s+(?:to|for|in|with|\d+)|$|\.)/i);
      if (fromMatch && fromMatch[1]) {
        parsedOrigin = fromMatch[1].trim();
      }
    }

    // 4. Check pattern "X days" or "X-day"
    const daysMatch = trimmed.match(/(\d+)\s*(?:days|day|-day)/i);
    if (daysMatch) {
      const d = parseInt(daysMatch[1], 10);
      if (d >= 1 && d <= 15) parsedDays = d;
    }

    // 5. Check pattern "X travelers" or "X people" or "X friends"
    const travelersMatch = trimmed.match(/(\d+)\s*(?:travelers|traveler|people|person|friends|adults)/i);
    if (travelersMatch) {
      const t = parseInt(travelersMatch[1], 10);
      if (t >= 1 && t <= 20) parsedTravelers = t;
    }

    // 6. Parse budget: e.g. "budget ₹10,000", "₹10,000", "budget 10k", "10000 inr", "rs 10000"
    let parsedBudget: number | undefined = undefined;
    const budgetMatch = trimmed.match(/(?:budget|cost|with|for|under)?\s*(?:of)?\s*(?:₹|rs\.?|inr)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(k)?\s*(?:inr|rs|rupees|budget)?/i);
    const directRupeeMatch = trimmed.match(/(?:₹|rs\.?\s*)\s*(\d+(?:,\d+)*)\s*(k)?/i);

    if (directRupeeMatch && directRupeeMatch[1]) {
      const num = parseFloat(directRupeeMatch[1].replace(/,/g, ''));
      const mult = directRupeeMatch[2] ? 1000 : 1;
      if (num > 0) parsedBudget = num * mult;
    } else if (budgetMatch && budgetMatch[1]) {
      const num = parseFloat(budgetMatch[1].replace(/,/g, ''));
      const mult = budgetMatch[2] ? 1000 : 1;
      // Filter out small numbers like 2 or 4 (which are days or travelers)
      if (num >= 500) {
        parsedBudget = num * mult;
      }
    }

    // 7. Parse Transit Mode
    let parsedTransportMode = 'Train';
    const lower = trimmed.toLowerCase();
    if (lower.includes('flight') || lower.includes('plane') || lower.includes('fly') || lower.includes('air')) {
      parsedTransportMode = 'Flight';
    } else if (lower.includes('bus') || lower.includes('sleeper')) {
      parsedTransportMode = 'Bus';
    } else if (lower.includes('drive') || lower.includes('car') || lower.includes('cab') || lower.includes('road')) {
      parsedTransportMode = 'Drive';
    } else if (lower.includes('train') || lower.includes('rail')) {
      parsedTransportMode = 'Train';
    }

    // 8. Parse Round Trip
    const isRoundTrip = !lower.includes('one way') && !lower.includes('one-way');

    // 9. Direct destination string (e.g. "Jaipur", "Sambhajinagar", "Manali", "Goa")
    if (!parsedDest && trimmed.split(/\s+/).length <= 3 && !trimmed.toLowerCase().includes('help') && !trimmed.toLowerCase().includes('hi') && !trimmed.toLowerCase().includes('hello')) {
      parsedDest = trimmed;
    }

    return {
      destination: parsedDest,
      origin: parsedOrigin,
      durationDays: parsedDays,
      travelersCount: parsedTravelers,
      budget: parsedBudget,
      transportMode: parsedTransportMode,
      isRoundTrip
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || loading) return;

    const userText = inputPrompt;
    setInputPrompt('');

    const parsed = parseUserPrompt(userText);
    const targetDest = parsed.destination || destination;

    if (!targetDest || targetDest.trim().length === 0) {
      const uId = generateUniqueMsgId('user');
      const aiReqId = generateUniqueMsgId('ai_dest_req');
      setMessages(prev => [
        ...prev,
        {
          id: uId,
          sender: 'user',
          text: userText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          id: aiReqId,
          sender: 'ai',
          text: 'Please mention which destination city or point-to-point journey you would like to plan (e.g. "Pune to Goa 4 days budget ₹10,000 for 2 travelers", "Delhi to Jaipur")!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    if (parsed.destination && parsed.destination !== destination) {
      setDestination(parsed.destination);
    }
    if (parsed.origin && parsed.origin !== origin) {
      setOrigin(parsed.origin);
    }
    if (parsed.durationDays && parsed.durationDays !== days) {
      setDays(parsed.durationDays);
    }
    if (parsed.travelersCount && parsed.travelersCount !== travelers) {
      setTravelers(parsed.travelersCount);
    }
    if (parsed.budget) {
      setCustomDailyBudgetINR(parsed.budget);
    }

    await executeGenerateTrip({
      origin: parsed.origin || origin || 'Pune',
      destination: targetDest,
      durationDays: parsed.durationDays || days || 4,
      travelersCount: parsed.travelersCount || travelers || 2,
      budgetTier: budget,
      customBudgetINR: parsed.budget || customDailyBudgetINR || 10000,
      isTotalBudget: true,
      travelStyle: 'couple',
      interests: ['Culture', 'Food', 'Scenery'],
      transportMode: parsed.transportMode,
      isRoundTrip: parsed.isRoundTrip
    });
  };

  return (
    <div className={`min-h-[85vh] grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 transition-colors ${
      isDarkMode ? 'bg-[#0B1120] text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Left Sidebar Tools & History */}
      <div className={`lg:col-span-4 rounded-2xl p-5 border flex flex-col justify-between ${
        isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
      }`}>
        <div>
          {/* Sidebar Navigation Buttons */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-500" />
              <h3 className="font-bold text-sm">Planner Toolbox</h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Live
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 mb-5 text-xs font-medium">
            <button
              onClick={() => setActiveTool('history')}
              className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTool === 'history' ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs' : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-semibold'
              }`}
            >
              Saved
            </button>
            <button
              onClick={() => setActiveTool('budget')}
              className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTool === 'budget' ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs' : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-semibold'
              }`}
            >
              Budget
            </button>
            <button
              onClick={() => setActiveTool('packing')}
              className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTool === 'packing' ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs' : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-semibold'
              }`}
            >
              Packing
            </button>
            <button
              onClick={() => setActiveTool('weather')}
              className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTool === 'weather' ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs' : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-semibold'
              }`}
            >
              Weather
            </button>
          </div>

          {/* Tool Panels */}
          {activeTool === 'history' && (
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider">
                Saved Itineraries ({savedItineraries.length})
              </div>
              {savedItineraries.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400 font-medium">
                  No saved trips yet. Generate one to see it listed here!
                </div>
              ) : (
                savedItineraries.map((trip, idx) => (
                  <div
                    key={`${trip.id || 'trip'}_${idx}`}
                    onClick={() => {
                      setCurrentActiveItinerary(trip);
                      setDestination(trip.destination);
                      if (trip.origin) setOrigin(trip.origin);
                      setDays(trip.durationDays);
                      setActiveViewMode('itinerary');
                      const msg: ChatMessage = {
                        id: generateUniqueMsgId(`trip_load_${trip.id || 'item'}`),
                        sender: 'ai',
                        text: `Loaded saved itinerary for ${trip.destination} (${trip.durationDays} Days • ₹${trip.totalEstimatedCostINR.toLocaleString('en-IN')}):`,
                        itineraryData: trip,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      };
                      setMessages(prev => [...prev, msg]);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer hover:border-sky-500 transition-colors ${
                      currentActiveItinerary?.id === trip.id
                        ? 'border-sky-500 bg-sky-500/10'
                        : isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{trip.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">{trip.durationDays} Days • ₹{trip.totalEstimatedCostINR.toLocaleString('en-IN')}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTool === 'budget' && (
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Budget Tier Breakdown</span>
                  <span className="text-[10px] text-sky-600 dark:text-sky-400 font-bold uppercase">Per Person / Day</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <button
                    type="button"
                    onClick={() => setBudget('backpacker')}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      budget === 'backpacker'
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold'
                        : isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] opacity-75">🎒 Backpacker</div>
                    <div className="font-bold text-xs mt-0.5">₹1.8k</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudget('moderate')}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      budget === 'moderate'
                        ? 'bg-blue-500/15 border-blue-500/50 text-blue-700 dark:text-blue-300 font-bold'
                        : isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] opacity-75">🌟 Moderate</div>
                    <div className="font-bold text-xs mt-0.5">₹4.5k</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudget('luxury')}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      budget === 'luxury'
                        ? 'bg-purple-500/15 border-purple-500/50 text-purple-700 dark:text-purple-300 font-bold'
                        : isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] opacity-75">👑 Luxury</div>
                    <div className="font-bold text-xs mt-0.5">₹12.5k+</div>
                  </button>
                </div>
              </div>

              {/* Tier Details Card */}
              <div className={`p-3 rounded-xl border space-y-1.5 text-[11px] ${
                isDarkMode ? 'bg-slate-900/80 border-slate-700/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <div className="flex justify-between font-bold pb-1 border-b border-slate-200 dark:border-slate-800">
                  <span>Selected Tier:</span>
                  <span className="capitalize text-slate-900 dark:text-white">{budget}</span>
                </div>
                <div className="flex justify-between">
                  <span>🏨 Stay:</span>
                  <span className="font-medium">{budget === 'backpacker' ? 'Hostel / Dorm (₹600 - ₹1.2k)' : budget === 'moderate' ? '3-4★ Hotel (₹2.5k - ₹4k)' : '5★ Luxury Resort (₹10k+)'}</span>
                </div>
                <div className="flex justify-between">
                  <span>🍲 Food:</span>
                  <span className="font-medium">{budget === 'backpacker' ? 'Street Food & Cafes (₹400/day)' : budget === 'moderate' ? 'Boutique Dining (₹1.2k/day)' : 'Fine Dining & Chef Tastings'}</span>
                </div>
                <div className="flex justify-between">
                  <span>🚕 Local Transit:</span>
                  <span className="font-medium">{budget === 'backpacker' ? 'Public / Shared (₹300/day)' : budget === 'moderate' ? 'Private Cabs / Rentals' : 'Chauffeur Driven'}</span>
                </div>
              </div>

              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Global Currency Preview</div>
                <label className="text-[11px] text-slate-700 dark:text-slate-300 font-semibold mb-1 block">Custom Amount in INR (₹)</label>
                <input
                  type="number"
                  value={inrAmount}
                  onChange={(e) => setInrAmount(Number(e.target.value))}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900 font-medium'}`}
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <div className="flex justify-between"><span>USD ($):</span> <span className="font-semibold">${(inrAmount * 0.012).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>EUR (€):</span> <span className="font-semibold">€{(inrAmount * 0.011).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>AED (Dirham):</span> <span className="font-semibold">{(inrAmount * 0.044).toFixed(2)} AED</span></div>
              </div>
            </div>
          )}

          {activeTool === 'packing' && (
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-200">Essential Travel Kit</div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 space-y-1.5">
                <div>✓ Universal Power Adapter</div>
                <div>✓ Sunscreen SPF 50 & Sunglasses</div>
                <div>✓ 20,000 mAh Fast Charging Power Bank</div>
                <div>✓ Govt Photo ID & Digital Ticket Copies</div>
                <div>✓ Reusable Thermal Water Flask</div>
              </div>
            </div>
          )}

          {activeTool === 'weather' && (
            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">Weather Insights</div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5 text-slate-800 dark:text-slate-200 font-medium">
                <div className="flex justify-between"><span className="text-slate-700 dark:text-slate-300">Goa Coastal:</span> <span className="font-bold text-emerald-700 dark:text-emerald-400">29°C Sunny</span></div>
                <div className="flex justify-between"><span className="text-slate-700 dark:text-slate-300">Leh Ladakh:</span> <span className="font-bold text-sky-700 dark:text-sky-400">16°C Clear</span></div>
                <div className="flex justify-between"><span className="text-slate-700 dark:text-slate-300">Jaipur Pink City:</span> <span className="font-bold text-amber-700 dark:text-amber-400">28°C Pleasant</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Generator Panel on Sidebar */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-4 space-y-2.5">
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Quick Generator Controls</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-[10px] text-slate-500 font-semibold mb-0.5 block">Destination</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Destination"
                className={`w-full px-2.5 py-1.5 rounded-lg border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 font-semibold mb-0.5 block">Days</label>
              <input
                type="number"
                value={days}
                min={1}
                max={15}
                onChange={(e) => setDays(Number(e.target.value))}
                placeholder="Days"
                className={`w-full px-2.5 py-1.5 rounded-lg border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">Budget Choice & Amount</label>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">
                ₹{(customDailyBudgetINR * days * travelers).toLocaleString('en-IN')} total
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 text-[10px] mb-1.5">
              {(['backpacker', 'moderate', 'luxury'] as BudgetTier[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setBudget(t);
                    if (t === 'backpacker') setCustomDailyBudgetINR(1800);
                    else if (t === 'moderate') setCustomDailyBudgetINR(4500);
                    else if (t === 'luxury') setCustomDailyBudgetINR(12500);
                  }}
                  className={`py-1 rounded-md border text-center font-bold capitalize transition-colors cursor-pointer ${
                    budget === t
                      ? 'bg-slate-900 text-white dark:bg-sky-600 border-transparent shadow-2xs'
                      : isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Custom Amount Field & Quick Chips */}
            <div className={`p-2 rounded-lg border ${isDarkMode ? 'bg-slate-900/90 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="text-[10px] text-slate-500 font-bold">Daily / Person:</span>
                <div className="relative flex items-center">
                  <span className="absolute left-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">₹</span>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={customDailyBudgetINR}
                    onChange={(e) => {
                      const v = Math.max(500, Number(e.target.value) || 0);
                      setCustomDailyBudgetINR(v);
                      if (v <= 2200) setBudget('backpacker');
                      else if (v <= 8000) setBudget('moderate');
                      else setBudget('luxury');
                    }}
                    className={`w-20 pl-4 pr-1 py-0.5 text-xs font-bold rounded border ${
                      isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Quick Freedom Preset Chips */}
              <div className="flex items-center gap-1 flex-wrap">
                {[1000, 2000, 3500, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setCustomDailyBudgetINR(amt);
                      if (amt <= 2200) setBudget('backpacker');
                      else if (amt <= 8000) setBudget('moderate');
                      else setBudget('luxury');
                    }}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer border ${
                      customDailyBudgetINR === amt
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    ₹{amt >= 1000 ? `${amt / 1000}k` : amt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerateTripFromControls}
            disabled={loading}
            className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 mt-1"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-sky-400 dark:text-sky-200" />}
            <span>Generate Plan (₹{customDailyBudgetINR.toLocaleString('en-IN')}/d)</span>
          </button>
        </div>
      </div>

      {/* Right Content Area: Itinerary Plan or Chat Stream */}
      <div className={`lg:col-span-8 rounded-2xl p-5 border flex flex-col justify-between ${
        isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
      }`}>
        {/* Top Header & View Tabs */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveViewMode('chat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeViewMode === 'chat'
                  ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Travel Concierge Chat</span>
            </button>

            {currentActiveItinerary && (
              <button
                onClick={() => setActiveViewMode('itinerary')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeViewMode === 'itinerary'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Itinerary Plan ({currentActiveItinerary.destination})</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 font-extrabold">
                  {currentActiveItinerary.durationDays}D
                </span>
              </button>
            )}
          </div>

          {currentActiveItinerary && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                ₹{currentActiveItinerary.totalEstimatedCostINR.toLocaleString('en-IN')}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-[10px] uppercase border border-sky-500/20">
                Verified Data
              </span>
            </div>
          )}
        </div>

        {/* View Content: Full Itinerary View or Chat Stream */}
        {activeViewMode === 'itinerary' && currentActiveItinerary ? (
          <div className="flex-1 overflow-y-auto pr-1 max-h-[68vh] mb-4">
            <TripItineraryView
              itinerary={currentActiveItinerary}
              isDarkMode={isDarkMode}
              onUpdateItinerary={(updated) => {
                setCurrentActiveItinerary(updated);
                onSaveItinerary(updated);
              }}
            />
          </div>
        ) : (
          /* Chat Stream Area */
          <div className="flex-1 overflow-y-auto space-y-6 pr-2 mb-4 max-h-[65vh]">
            {messages.map((msg, idx) => (
              <div
                key={`${msg.id || 'msg'}_${idx}`}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-sky-600 flex items-center justify-center text-white shrink-0 shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[88%] ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 text-white font-medium rounded-tr-none'
                      : isDarkMode
                        ? 'bg-slate-800/90 text-slate-100 border border-slate-700 rounded-tl-none'
                        : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>

                  {/* Render Itinerary if attached */}
                  {msg.itineraryData && (
                    <div className="mt-4">
                      <TripItineraryView
                        itinerary={msg.itineraryData}
                        isDarkMode={isDarkMode}
                        onUpdateItinerary={(updated) => onSaveItinerary(updated)}
                      />
                    </div>
                  )}

                  <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium mt-1 px-1">
                    {msg.timestamp}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-white shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs transition-all ${
                isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}>
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin text-sky-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900 dark:text-white">Curating Real-Data Itinerary</span>
                    <span className="text-[10px] text-sky-600 dark:text-sky-400 font-bold uppercase tracking-wider">Step {loadingStepIndex + 1}/6</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium animate-pulse">
                    {loadingStep}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask anything e.g. 'Plan a 4-day budget food tour of Jaipur' or 'What are top cafes in North Goa?'"
            className={`flex-1 px-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500 ${
              isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

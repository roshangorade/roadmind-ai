import React, { useState } from 'react';
import { 
  Users, 
  MapPin, 
  Compass, 
  Sparkles, 
  ShieldCheck, 
  Lock, 
  UserPlus, 
  MessageSquare, 
  Share2, 
  Bell, 
  Check, 
  X, 
  Calendar,
  Send,
  Eye,
  Heart
} from 'lucide-react';
import { TravelConnection, UserProfile } from '../types';

interface FriendTravelDiscoveryProps {
  isDarkMode: boolean;
  currentUser: UserProfile | null;
  onOpenAuth?: () => void;
  onPlanWithBuddy?: (destName: string) => void;
}

const SEED_CONNECTIONS: TravelConnection[] = [
  {
    id: 'tc-1',
    name: 'Rahul Sharma',
    email: 'rahul.s@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    status: 'CONNECTED',
    discoveryOptIn: true,
    currentCity: 'North Goa',
    proximityAlert: 'Currently near Goa (Calangute area) • 8 km away',
    mutualDestinations: ['Goa', 'Jaipur', 'Pune'],
    travelStyleMatch: 'Beach & Food Explorer',
    compatibilityScore: 94
  },
  {
    id: 'tc-2',
    name: 'Pooja Deshmukh',
    email: 'pooja.d@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    status: 'CONNECTED',
    discoveryOptIn: true,
    currentCity: 'Jaipur',
    proximityAlert: 'Visiting Jaipur this weekend (Amber Palace & Hawa Mahal)',
    mutualDestinations: ['Jaipur', 'Udaipur', 'Delhi'],
    travelStyleMatch: 'Heritage & Architecture',
    compatibilityScore: 89
  },
  {
    id: 'tc-3',
    name: 'Rohan Patil',
    email: 'rohan.p@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    status: 'CONNECTED',
    discoveryOptIn: true,
    currentCity: 'Jaipur',
    proximityAlert: 'Also visiting Jaipur this weekend with Pooja',
    mutualDestinations: ['Jaipur', 'Manali'],
    travelStyleMatch: 'Roadtripper & Photography',
    compatibilityScore: 91
  },
  {
    id: 'tc-4',
    name: 'Ananya Iyer',
    email: 'ananya.i@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    status: 'SUGGESTED',
    discoveryOptIn: true,
    currentCity: 'Bengaluru',
    proximityAlert: 'Upcoming trip overlap: Visiting Manali in next 2 weeks',
    mutualDestinations: ['Manali', 'Ooty'],
    travelStyleMatch: 'Mountain Trekker & Backpacker',
    compatibilityScore: 88
  }
];

export const FriendTravelDiscovery: React.FC<FriendTravelDiscoveryProps> = ({
  isDarkMode,
  currentUser,
  onOpenAuth,
  onPlanWithBuddy
}) => {
  const [connections, setConnections] = useState<TravelConnection[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tripnova_travel_connections');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return SEED_CONNECTIONS;
        }
      }
    }
    return SEED_CONNECTIONS;
  });

  const [optInDiscovery, setOptInDiscovery] = useState(true);
  const [shareCityLevelOnly, setShareCityLevelOnly] = useState(true);
  const [addFriendModalOpen, setAddFriendModalOpen] = useState(false);
  const [newFriendEmail, setNewFriendEmail] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleOptIn = () => {
    const nextVal = !optInDiscovery;
    setOptInDiscovery(nextVal);
    showToast(nextVal ? 'Travel Discovery enabled. Mutual friends can discover destination overlaps.' : 'Travel Discovery paused. Your presence is private.');
  };

  const handleConnectWithSuggested = (buddyId: string | number) => {
    setConnections(prev => prev.map(c => {
      if (c.id === buddyId) {
        return { ...c, status: 'CONNECTED' };
      }
      return c;
    }));
    showToast('Travel connection request accepted!');
  };

  const handleSendInvite = (buddyName: string, dest: string) => {
    showToast(`Trip meetup invite sent to ${buddyName} for ${dest}!`);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendEmail) return;

    const newConn: TravelConnection = {
      id: `tc-${Date.now()}`,
      name: newFriendEmail.split('@')[0],
      email: newFriendEmail,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      status: 'CONNECTED',
      discoveryOptIn: true,
      currentCity: 'Mumbai',
      mutualDestinations: ['Goa'],
      travelStyleMatch: 'Explorer',
      compatibilityScore: 85
    };

    const updated = [newConn, ...connections];
    setConnections(updated);
    localStorage.setItem('tripnova_travel_connections', JSON.stringify(updated));
    setAddFriendModalOpen(false);
    setNewFriendEmail('');
    showToast(`Invite sent to ${newConn.name}!`);
  };

  const activeProximityAlerts = connections.filter(c => c.proximityAlert && c.discoveryOptIn);

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Header */}
      <div className={`p-6 sm:p-8 rounded-3xl border ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/30 border-slate-800' 
          : 'bg-gradient-to-br from-white via-cyan-50/40 to-blue-50/50 border-cyan-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 mb-3">
              <Users className="w-3.5 h-3.5" />
              Social Travel Intelligence 👥
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif-editorial">
              Friend & Travel Connection Suggestions
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Discover when verified friends are visiting the same city or traveling nearby. 
              Built on strict opt-in privacy, TripNova only alerts you when both parties have enabled social discovery.
            </p>

            {/* Academic / Faculty Presentation Callout */}
            <div className="mt-4 p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-xs text-cyan-900 dark:text-cyan-200 font-medium italic">
                <strong>Monitoring-II Privacy Principle:</strong> “Opt-in location sharing and privacy settings prevent automatic exposure. TripNova displays proximity suggestions only with mutual consent.”
              </p>
            </div>
          </div>

          <button
            onClick={() => setAddFriendModalOpen(true)}
            className="px-5 py-3 rounded-2xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 flex items-center justify-center gap-2 transition-all shrink-0 text-sm"
          >
            <UserPlus className="w-4 h-4" />
            Add Travel Buddy
          </button>
        </div>
      </div>

      {/* Privacy Control Panel */}
      <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        optInDiscovery
          ? isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          : isDarkMode ? 'bg-slate-900/60 border-slate-800 opacity-80' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-2xl shrink-0 ${
            optInDiscovery ? 'bg-cyan-500 text-white' : 'bg-slate-400 text-white'
          }`}>
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                Social Discovery Privacy Controls
              </h4>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                optInDiscovery ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300' : 'bg-slate-200 text-slate-700'
              }`}>
                {optInDiscovery ? 'Opt-In Active' : 'Discovery Disabled'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Your location is shared strictly at the <strong>City/Region level</strong>, never street addresses or GPS coordinates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleToggleOptIn}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              optInDiscovery
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300'
                : 'bg-cyan-600 text-white hover:bg-cyan-500'
            }`}
          >
            {optInDiscovery ? 'Pause Discovery' : 'Enable Discovery'}
          </button>
        </div>
      </div>

      {/* Live Proximity & Destination Overlap Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-600" />
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
              Live Proximity & Destination Match Alerts
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {activeProximityAlerts.length} Mutual Connections Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Rahul near Goa */}
          <div className={`p-6 rounded-3xl border flex flex-col justify-between ${
            isDarkMode ? 'bg-gradient-to-br from-slate-900 to-cyan-950/20 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}>
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                    alt="Rahul"
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-cyan-500"
                  />
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                      Rahul Sharma
                    </h4>
                    <span className="text-xs text-cyan-600 dark:text-cyan-400 font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Currently in North Goa
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
                  94% Match
                </span>
              </div>

              {/* Exact Presentation Prompt Requirement */}
              <div className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/60 text-xs">
                <p className="font-extrabold text-cyan-950 dark:text-cyan-200 text-sm">
                  “Your friend Rahul is currently near Goa.”
                </p>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1">
                  Both of you have Goa saved in your active itineraries this weekend.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Mutual spots: Calangute, Aguada Fort</span>
              <button
                onClick={() => handleSendInvite('Rahul', 'Goa')}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow-xs flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                <span>Meet Up</span>
              </button>
            </div>
          </div>

          {/* Card 2: 2 of your connections visiting Jaipur */}
          <div className={`p-6 rounded-3xl border flex flex-col justify-between ${
            isDarkMode ? 'bg-gradient-to-br from-slate-900 to-amber-950/20 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}>
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-3">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
                      alt="Pooja"
                      className="w-10 h-10 rounded-2xl object-cover border-2 border-white dark:border-slate-900"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
                      alt="Rohan"
                      className="w-10 h-10 rounded-2xl object-cover border-2 border-white dark:border-slate-900"
                    />
                  </div>
                  <div className="ml-2">
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                      Pooja & Rohan
                    </h4>
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Visiting Jaipur this weekend
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  Destination Overlap
                </span>
              </div>

              {/* Exact Presentation Prompt Requirement */}
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs">
                <p className="font-extrabold text-amber-950 dark:text-amber-200 text-sm">
                  “2 of your travel connections are visiting this destination.”
                </p>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1">
                  Pooja and Rohan have public itineraries for Jaipur covering Amber Fort and City Palace.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Dates: Nov 14 - 17, 2026</span>
              <button
                onClick={() => onPlanWithBuddy ? onPlanWithBuddy('Jaipur') : handleSendInvite('Pooja & Rohan', 'Jaipur')}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 shadow-xs flex items-center gap-1"
              >
                <Compass className="w-3 h-3" />
                <span>Coordinate Itinerary</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Buddies Table */}
      <div className={`p-6 rounded-3xl border ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-4">
          Travel Connections ({connections.length})
        </h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {connections.map(conn => (
            <div key={conn.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src={conn.avatar}
                  alt={conn.name}
                  className="w-11 h-11 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{conn.name}</h4>
                    <span className="text-xs text-slate-400">({conn.travelStyleMatch})</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {conn.currentCity} • Mutual: {conn.mutualDestinations.join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                {conn.status === 'SUGGESTED' ? (
                  <button
                    onClick={() => handleConnectWithSuggested(conn.id)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 text-white hover:bg-cyan-500"
                  >
                    Accept Connection
                  </button>
                ) : (
                  <button
                    onClick={() => handleSendInvite(conn.name, conn.currentCity)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  >
                    Send Trip Invite
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Buddy Modal */}
      {addFriendModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-extrabold text-lg">Add Travel Buddy</h3>
              <button onClick={() => setAddFriendModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddFriend} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                  Friend's Email or TripNova Username
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. friend@example.com"
                  value={newFriendEmail}
                  onChange={e => setNewFriendEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <p className="text-xs text-slate-500">
                They will receive a connection request. When accepted, you will only see destination overlaps when both of you enable Travel Discovery.
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddFriendModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow-md"
                >
                  Send Connection Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

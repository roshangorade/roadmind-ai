import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Users, 
  Heart, 
  MapPin, 
  Phone, 
  Battery, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Share2, 
  Key, 
  Lock, 
  Eye, 
  EyeOff, 
  Radio, 
  Sparkles, 
  Bell, 
  Check, 
  X,
  Compass,
  ArrowRightLeft
} from 'lucide-react';
import { GuardianLink, UserProfile } from '../types';

interface GuardianTravelSafetyProps {
  isDarkMode: boolean;
  currentUser: UserProfile | null;
  onOpenAuth?: () => void;
}

const INITIAL_GUARDIAN_LINK: GuardianLink = {
  id: 'g-link-101',
  familyCode: 'TRIP-7492',
  guardianName: 'Sunita Gorade (Mother)',
  guardianPhone: '+91 9823012345',
  guardianEmail: 'sunita.g@gmail.com',
  dependentName: 'Rohan Gorade (Student Traveler)',
  dependentPhone: '+91 9876543210',
  consentActive: true,
  currentStatus: 'Safe & En Route to Destination',
  lastLocation: 'Old Manali Cafe Junction, Manali',
  lastCheckInTime: '8 minutes ago',
  batteryLevel: 82,
  sosActive: false,
  activeTripName: 'College Trekking Expedition - Himachal',
  routeAlertsCount: 2
};

export const GuardianTravelSafety: React.FC<GuardianTravelSafetyProps> = ({
  isDarkMode,
  currentUser,
  onOpenAuth
}) => {
  // Toggle between Dependent view and Guardian view for faculty presentation
  const [activeRole, setActiveRole] = useState<'dependent' | 'guardian'>('dependent');
  const [guardianLink, setGuardianLink] = useState<GuardianLink>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tripnova_guardian_link');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return INITIAL_GUARDIAN_LINK;
        }
      }
    }
    return INITIAL_GUARDIAN_LINK;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [customCheckInLocation, setCustomCheckInLocation] = useState('');
  const [pairingCodeInput, setPairingCodeInput] = useState('');
  const [pairingModalOpen, setPairingModalOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const updateLink = (updated: Partial<GuardianLink>) => {
    const next = { ...guardianLink, ...updated };
    setGuardianLink(next);
    localStorage.setItem('tripnova_guardian_link', JSON.stringify(next));
  };

  const handleToggleConsent = () => {
    const nextVal = !guardianLink.consentActive;
    updateLink({ consentActive: nextVal });
    showToast(nextVal ? 'Location & trip sharing resumed.' : 'Location sharing paused by dependent.');
  };

  const handleSendSafePing = () => {
    const loc = customCheckInLocation.trim() || 'Cafe 1947, Old Manali';
    updateLink({
      lastLocation: loc,
      lastCheckInTime: 'Just now',
      batteryLevel: Math.max(15, guardianLink.batteryLevel - 1),
      currentStatus: 'Safe & Checked In'
    });
    setCustomCheckInLocation('');
    showToast(`✓ "I am Safe" check-in ping sent to ${guardianLink.guardianName}!`);
  };

  const handleTriggerSos = () => {
    // Start 3 second countdown for safety
    setSosCountdown(3);
    const interval = setInterval(() => {
      setSosCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          updateLink({
            sosActive: true,
            sosTriggeredAt: new Date().toLocaleTimeString(),
            currentStatus: 'EMERGENCY SOS TRIGGERED 🚨'
          });
          showToast('🚨 SOS Emergency broadcasted to Guardian & emergency services!');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancelSosCountdown = () => {
    setSosCountdown(null);
    showToast('SOS trigger cancelled.');
  };

  const handleResolveSos = () => {
    updateLink({
      sosActive: false,
      currentStatus: 'All Safe - Resolved',
      lastCheckInTime: 'Just now'
    });
    showToast('SOS cleared. Guardian notified that you are safe.');
  };

  const handleRequestPingFromGuardian = () => {
    showToast(`Check-in request notification sent to ${guardianLink.dependentName}!`);
  };

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Hero Header */}
      <div className={`p-6 sm:p-8 rounded-3xl border relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border-slate-800' 
          : 'bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/50 border-emerald-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              Family Travel Safety 👨‍👩‍👧
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif-editorial">
              Consent-Based Guardian Mode
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Designed specifically for family and dependent travelers. The traveler retains full transparency and consent over when their location, 
              route milestones, and SOS emergency state are shared with parents or guardians.
            </p>

            {/* Academic Presentation Point Card */}
            <div className="mt-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-900 dark:text-emerald-200 font-medium italic">
                <strong>Monitoring-II Privacy Principle:</strong> “Optional, consent-based Guardian Mode for dependent travelers — not secret tracking. The dependent traveler knows sharing is active and retains visible controls.”
              </p>
            </div>
          </div>

          {/* Interactive Role Switcher for Faculty Demo */}
          <div className={`p-2 rounded-2xl border flex flex-col gap-2 shrink-0 ${
            isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-100 border-slate-200'
          }`}>
            <span className="text-[11px] font-extrabold text-slate-500 text-center uppercase tracking-wider">
              Interactive Demo Role
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveRole('dependent')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  activeRole === 'dependent'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>Traveler (Dependent)</span>
              </button>
              <button
                onClick={() => setActiveRole('guardian')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  activeRole === 'guardian'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>Parent / Guardian</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SOS Alert Banner if Active */}
      {guardianLink.sosActive && (
        <div className="p-5 rounded-3xl bg-red-600 text-white shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 shrink-0 fill-white text-red-600" />
            <div>
              <h3 className="font-extrabold text-lg">EMERGENCY SOS BROADCAST ACTIVE</h3>
              <p className="text-xs text-red-100">
                Exact coordinates and alert broadcasted to {guardianLink.guardianName} and tourist emergency services (112).
              </p>
            </div>
          </div>
          <button
            onClick={handleResolveSos}
            className="px-5 py-2.5 rounded-xl font-bold bg-white text-red-600 hover:bg-red-50 text-xs shrink-0 self-start sm:self-center shadow-md"
          >
            I am Safe - Cancel SOS
          </button>
        </div>
      )}

      {/* ROLE 1: DEPENDENT / TRAVELER VIEW */}
      {activeRole === 'dependent' && (
        <div className="space-y-6">
          {/* Transparency & Consent Banner */}
          <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            guardianLink.consentActive
              ? isDarkMode ? 'bg-emerald-950/20 border-emerald-900/60' : 'bg-emerald-50/60 border-emerald-200'
              : isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-300'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-2xl shrink-0 ${
                guardianLink.consentActive ? 'bg-emerald-500 text-white' : 'bg-slate-400 text-white'
              }`}>
                {guardianLink.consentActive ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {guardianLink.consentActive ? 'Location Sharing is ACTIVE' : 'Location Sharing is PAUSED'}
                  </h4>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    guardianLink.consentActive ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-300 text-slate-700'
                  }`}>
                    {guardianLink.consentActive ? 'Consent Granted' : 'Paused by You'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Linked Guardian: <strong>{guardianLink.guardianName}</strong> ({guardianLink.guardianPhone}). 
                  Only active during your registered trip.
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleConsent}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 self-start sm:self-center ${
                guardianLink.consentActive
                  ? 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {guardianLink.consentActive ? 'Pause Location Sharing' : 'Resume Sharing'}
            </button>
          </div>

          {/* Dependent Action Hub: I'm Safe Check-In & Emergency SOS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Card: 1-Tap "I Am Safe" Check-In */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            }`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                      ✓
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                        "I am Safe" Check-In
                      </h3>
                      <p className="text-xs text-slate-500">Send instant peace of mind to guardian</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
                    <Battery className="w-4 h-4 text-emerald-500" />
                    <span>{guardianLink.batteryLevel}%</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Current Active Trip:</span>
                    <strong className="text-slate-900 dark:text-white">{guardianLink.activeTripName}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Last Check-In Time:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{guardianLink.lastCheckInTime}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Reported Location:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {guardianLink.lastLocation}
                    </span>
                  </div>
                </div>

                {/* Optional Custom Landmark Input */}
                <div className="mt-4">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                    Update Landmark / Activity (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Arrived at Solang Valley, Having lunch at cafe..."
                    value={customCheckInLocation}
                    onChange={(e) => setCustomCheckInLocation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={handleSendSafePing}
                  className="w-full py-3.5 rounded-2xl font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all active:scale-98"
                >
                  <Check className="w-5 h-5" />
                  <span>Send "I'm Safe" Ping to Guardian</span>
                </button>
              </div>
            </div>

            {/* Right Card: Instant SOS Emergency Trigger */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-red-950/20 border-red-900/60' : 'bg-red-50/40 border-red-200 shadow-xs'
            }`}>
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold">
                    SOS
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-red-900 dark:text-red-200">
                      Emergency SOS Broadcast
                    </h3>
                    <p className="text-xs text-red-700 dark:text-red-300">Instant multi-channel emergency distress</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  Pressing the SOS button instantly alerts your guardian with real-time GPS coordinates, notifies registered emergency contacts, 
                  and provides direct dials to the Tourist Police and 112 helpline.
                </p>

                {/* Quick Helplines Box */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">National Helpline</span>
                    <a href="tel:112" className="font-extrabold text-red-600 text-sm flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" /> 112 (Police)
                    </a>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Tourist Helpline</span>
                    <a href="tel:1363" className="font-extrabold text-indigo-600 text-sm flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" /> 1363 (24x7)
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {sosCountdown !== null ? (
                  <div className="space-y-2 text-center">
                    <div className="text-2xl font-extrabold text-red-600 animate-bounce">
                      Broadcasting SOS in {sosCountdown}s...
                    </div>
                    <button
                      onClick={handleCancelSosCountdown}
                      className="w-full py-3 rounded-2xl font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-300"
                    >
                      Cancel SOS
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleTriggerSos}
                    className="w-full py-4 rounded-2xl font-extrabold text-white bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95 text-base"
                  >
                    <ShieldAlert className="w-5 h-5" />
                    <span>TRIGGER EMERGENCY SOS</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROLE 2: PARENT / GUARDIAN VIEW */}
      {activeRole === 'guardian' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Dependent Status Card */}
            <div className={`lg:col-span-2 p-6 rounded-3xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-200 dark:border-slate-800 gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-extrabold text-lg">
                    RG
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                      {guardianLink.dependentName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Family Account Link: <strong className="font-mono text-indigo-600">{guardianLink.familyCode}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    guardianLink.sosActive 
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-current" />
                    {guardianLink.currentStatus}
                  </span>
                </div>
              </div>

              {/* Status details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <span className="text-xs text-slate-500 font-semibold block uppercase">Last Reported Location</span>
                  <div className="mt-1 font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    {guardianLink.lastLocation}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Updated {guardianLink.lastCheckInTime}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <span className="text-xs text-slate-500 font-semibold block uppercase">Device & Battery Status</span>
                  <div className="mt-1 font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Battery className="w-4 h-4 text-emerald-500" />
                    {guardianLink.batteryLevel}% Battery Level
                  </div>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block">
                    Signal Strong • GPS Active
                  </span>
                </div>
              </div>

              {/* Active Trip & Safety Corridors */}
              <div className="mt-6 p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase block mb-1">
                  Current Trip Route
                </span>
                <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {guardianLink.activeTripName} (Manali & Solang Valley)
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>2 Active community road alerts detected along dependent's route</span>
                </div>
              </div>

              {/* Action Buttons for Guardian */}
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleRequestPingFromGuardian}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1.5 shadow-md"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Request Safety Check-In Ping
                </button>

                <a
                  href={`tel:${guardianLink.dependentPhone}`}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-200 flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Dependent ({guardianLink.dependentPhone})
                </a>
              </div>
            </div>

            {/* Right Card: Link New Family Member */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            }`}>
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Key className="w-5 h-5 text-indigo-600" />
                  <h4 className="font-extrabold text-base">Family Connection Code</h4>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Share this 6-digit family invite code with your son, daughter, or dependent traveler to pair devices with mutual consent.
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-center">
                  <span className="text-[11px] font-bold text-indigo-600 uppercase">Your Family Link Code</span>
                  <div className="text-2xl font-black font-mono tracking-widest text-indigo-900 dark:text-indigo-200 mt-1">
                    {guardianLink.familyCode}
                  </div>
                </div>

                <div className="mt-4 text-xs text-slate-500 space-y-1">
                  <p>✓ Dependent must explicitly accept invitation</p>
                  <p>✓ Sharing can be revoked by traveler anytime</p>
                  <p>✓ Zero background tracking when trips are inactive</p>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => showToast('Family code copied to clipboard!')}
                  className="w-full py-2.5 rounded-xl font-bold text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share Pairing Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

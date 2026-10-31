import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  MapPin, 
  Users, 
  Heart, 
  Compass, 
  Copy, 
  Check, 
  ExternalLink, 
  ArrowRight,
  ShieldCheck,
  FileText,
  Sliders,
  Award
} from 'lucide-react';

interface MonitoringPresentationHubProps {
  isDarkMode: boolean;
  onNavigateTab: (tabId: string) => void;
}

export const MonitoringPresentationHub: React.FC<MonitoringPresentationHubProps> = ({
  isDarkMode,
  onNavigateTab
}) => {
  const [copied, setCopied] = useState(false);

  const facultyExplanation = `“In Monitoring-II, we are extending TripNova beyond itinerary generation. Users can contribute real-world travel conditions such as roadblocks, traffic, flooding and unsafe locations. These reports can help other travelers. We are also adding travel history for personalization, an optional guardian mode for dependent travelers, and privacy-controlled friend discovery when friends are visiting the same destination.”`;

  const handleCopyExplanation = () => {
    navigator.clipboard.writeText(facultyExplanation);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const featureTable = [
    {
      icon: '🚨',
      feature: 'Community Safety Reports',
      whatItDemonstrates: 'User-generated real-time travel intelligence',
      keyPoints: 'Manual user-reporting for road construction, traffic, flooding, accidents, and unsafe areas with upvoting & admin verification.',
      targetTab: 'community-alerts',
      badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
    },
    {
      icon: '📍',
      feature: 'Travel History',
      whatItDemonstrates: 'Personalized travel experience',
      keyPoints: 'Tracks completed trips, visited destinations, routes taken, past bookings, and submitted safety alerts to personalize future AI suggestions.',
      targetTab: 'travel-history',
      badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
    },
    {
      icon: '👨‍👩‍👧',
      feature: 'Guardian Mode',
      whatItDemonstrates: 'Family/dependent travel safety',
      keyPoints: 'Consent-based Guardian Mode for dependent travelers. Real-time trip status, shared check-ins with battery level, and 1-tap SOS emergency broadcast.',
      targetTab: 'guardian-mode',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    },
    {
      icon: '👥',
      feature: 'Friend Discovery',
      whatItDemonstrates: 'Social travel experience',
      keyPoints: 'Opt-in travel discovery. Alerts when travel connections are near or visiting the same destination (“Your friend Rahul is near Goa”). Strict privacy.',
      targetTab: 'friend-discovery',
      badgeColor: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300'
    },
    {
      icon: '🤖',
      feature: 'AI Recommendations',
      whatItDemonstrates: 'Personalized planning using available data',
      keyPoints: 'Gemini 3.8 Flash AI planner grounded with verified local data, real distance calculations, and past travel history preferences.',
      targetTab: 'ai-planner',
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Slide Hero Header */}
      <div className={`p-8 sm:p-12 rounded-3xl border relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border-indigo-900/50' 
          : 'bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 border-indigo-200 shadow-md'
      }`}>
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-600 text-white shadow-sm mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Monitoring-II Project Milestone
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-serif-editorial text-slate-900 dark:text-white">
            Smart Safety, Social & Personalized Travel
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Demonstrating TripNova's evolution from an AI itinerary generator into an end-to-end, 
            <strong> smart, user-driven, and safety-aware travel platform</strong>.
          </p>
        </div>
      </div>

      {/* Feature Demonstration Matrix Table */}
      <div className={`rounded-3xl border overflow-hidden ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Monitoring-II Demonstration Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live functional breakdown aligned with project presentation requirements
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            5 / 5 Verified
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Feature</th>
                <th className="py-4 px-6">What It Demonstrates</th>
                <th className="py-4 px-6">Functional Capabilities</th>
                <th className="py-4 px-6 text-right">Interactive Demo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {featureTable.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <span className="text-xl">{item.icon}</span>
                    <span>{item.feature}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-block px-3 py-1 rounded-xl text-xs font-extrabold ${item.badgeColor}`}>
                      {item.whatItDemonstrates}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-300 max-w-md leading-relaxed">
                    {item.keyPoints}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => onNavigateTab(item.targetTab)}
                      className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:hover:bg-indigo-600 text-slate-800 dark:text-slate-200 transition-all inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <span>Open Live</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Faculty Explanation Card with Copy Action */}
      <div className={`p-6 sm:p-8 rounded-3xl border relative ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-br from-amber-50/60 to-orange-50/60 border-amber-200 shadow-xs'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              🎓
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Faculty & Viva Explanation Script
              </h3>
              <p className="text-xs text-slate-500">Concise summary ready to read or copy during Monitoring-II viva</p>
            </div>
          </div>

          <button
            onClick={handleCopyExplanation}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shrink-0 shadow-xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Script'}</span>
          </button>
        </div>

        <blockquote className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm sm:text-base italic leading-relaxed font-serif-editorial">
          {facultyExplanation}
        </blockquote>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-bold text-amber-700 dark:text-amber-400 uppercase">Key Viva Terminology:</span>
          <span className="bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-md font-medium text-amber-800 dark:text-amber-300">
            "Consent-based Guardian Mode for dependent travelers"
          </span>
          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-medium">
            "Crowdsourced route intelligence"
          </span>
          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-medium">
            "Opt-in privacy discovery"
          </span>
        </div>
      </div>
    </div>
  );
};

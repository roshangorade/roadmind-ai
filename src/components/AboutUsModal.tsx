import React from 'react';
import { X, Compass, Sparkles, Users, GraduationCap, Target, Eye, Heart, MapPin, Award, CheckCircle2, ShieldCheck, Code, Layout, Database, CheckSquare } from 'lucide-react';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
}) => {
  if (!isOpen) return null;

  const teamMembers = [
    {
      name: 'Roshan Gorade',
      role: 'Project Lead, Full Stack & AI Development',
      initial: 'RG',
      icon: Code,
      badge: 'Lead Developer'
    },
    {
      name: 'Kshitij Jaiswal',
      role: 'UI/UX & System Architecture',
      initial: 'KJ',
      icon: Layout,
      badge: 'Architecture'
    },
    {
      name: 'Dhruv Jadhav',
      role: 'Frontend & Data Integration',
      initial: 'DJ',
      icon: Database,
      badge: 'Integration'
    },
    {
      name: 'Nachiket Wagh',
      role: 'Testing & QA Documentation',
      initial: 'NW',
      icon: CheckSquare,
      badge: 'QA & Docs'
    }
  ];

  const missionPoints = [
    'Unified all-in-one travel discovery, flight searches, and smart hotel recommendations.',
    'Intelligent AI-driven multi-day itinerary generation customized for budget and travel style.',
    'Curated local dining, regional highlights, live weather intelligence, and route estimations.',
    'Seamless user experience with dedicated travel dashboards, wishlist tracking, and expense planning.'
  ];

  return (
    <div 
      id="about-us-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="about-us-modal-container"
        className={`relative w-full max-w-3xl rounded-2xl p-6 sm:p-8 border shadow-2xl transition-all my-6 max-h-[90vh] flex flex-col ${
          isDarkMode 
            ? 'bg-slate-900 border-slate-700/80 text-slate-100 shadow-slate-950/50' 
            : 'bg-white border-slate-200 text-slate-900 shadow-xl'
        }`}
      >
        {/* Close Button */}
        <button
          id="about-modal-close"
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="flex items-start sm:items-center gap-3.5 mb-5 shrink-0 pr-8">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center shadow-md shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-1 border border-amber-300 dark:border-amber-800/60">
              <GraduationCap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Final Year B.Tech Project</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>About TripNova</span>
              <span className="text-sky-600 dark:text-sky-400">.ai</span>
            </h2>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="space-y-5 text-xs sm:text-sm overflow-y-auto pr-1 sm:pr-2 no-scrollbar">

          {/* Mission & Platform Overview Section */}
          <div className={`p-4 sm:p-5 rounded-2xl border ${
            isDarkMode 
              ? 'bg-slate-950/50 border-slate-800' 
              : 'bg-slate-50 border-slate-200/90'
          }`}>
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base mb-2">
              <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Intelligent AI Travel Platform</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-normal mb-3">
              <strong>TripNova.ai</strong> is an intelligent travel planning platform engineered as a <strong>Final Year B.Tech Project</strong>. It transforms complex trip preparation into an effortless, personalized experience by unifying destination exploration, flight discovery, hotel curation, and automated multi-day itineraries into a single cohesive interface.
            </p>

            {/* Mission highlight box with left accent border */}
            <div className={`p-3.5 sm:p-4 rounded-xl border-l-4 border-sky-500 my-3 ${
              isDarkMode ? 'bg-sky-950/20 border-slate-800' : 'bg-sky-50/70 border-slate-200'
            }`}>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Our Core Mission</span>
              </h4>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                To eliminate the friction of juggling dozens of tabs for travel research and empower every traveler with data-driven recommendations, transparent pricing, and instant itinerary generation.
              </p>
            </div>

            {/* Key feature checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {missionPoints.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">{pt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mentor Spotlight Section */}
          <div className="p-4 sm:p-5 rounded-2xl border border-amber-300/80 dark:border-amber-800/60 bg-gradient-to-r from-amber-50/80 via-amber-50/40 to-transparent dark:from-amber-950/30 dark:via-amber-950/10 dark:to-transparent space-y-2">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs sm:text-sm">
              <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>Project Mentor</span>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2 pt-0.5">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Mr. Mohsin Ansari
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/70 text-amber-900 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60">
                Faculty Guide & Mentor
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              We extend our deepest gratitude to <strong>Mr. Mohsin Ansari</strong> for his steadfast guidance, architectural insights, and continuous encouragement throughout every milestone of this project.
            </p>
          </div>

          {/* Project Team Section */}
          <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
            isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200/90'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
                <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Project Engineering Team</span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Final Year B.Tech</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {teamMembers.map((member, i) => {
                const Icon = member.icon;
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                      isDarkMode 
                        ? 'bg-slate-900 border-slate-800 hover:border-slate-700' 
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-sky-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                      {member.initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 justify-between">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                          {member.name}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-tight">
                        {member.role}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Vision & Goals Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Vision */}
            <div className={`p-4 rounded-xl border space-y-1.5 ${
              isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200/90'
            }`}>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Our Vision</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                To pioneer an intuitive, trustworthy travel intelligence ecosystem that makes exploratory travel accessible, efficient, and stress-free for modern travelers.
              </p>
            </div>

            {/* Goal */}
            <div className={`p-4 rounded-xl border space-y-1.5 ${
              isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200/90'
            }`}>
              <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 font-bold text-xs">
                <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Our Goal</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                To deliver a production-grade full-stack web application combining modern cloud tooling, reactive user interfaces, and structured itinerary synthesis.
              </p>
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 font-medium gap-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Chhatrapati Sambhajinagar, Maharashtra, India</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Crafted with</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>for smart exploration</span>
            </div>
          </div>

          {/* Action button */}
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
          >
            Explore TripNova.ai Platform
          </button>
        </div>
      </div>
    </div>
  );
};

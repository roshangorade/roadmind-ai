import React, { useState, useEffect } from 'react';
import { 
  Newspaper, 
  Search, 
  ExternalLink, 
  RefreshCw, 
  Clock, 
  Globe, 
  Sparkles, 
  TrendingUp, 
  Share2, 
  Compass,
  Rocket,
  Flame,
  Plane,
  Hotel,
  Mountain,
  AlertCircle
} from 'lucide-react';

export interface GoogleNewsArticle {
  position?: number;
  title: string;
  link: string;
  source: {
    name: string;
    icon?: string;
    authors?: string[];
  };
  date: string;
  snippet?: string;
  thumbnail?: string;
}

interface GoogleNewsSectionProps {
  isDarkMode?: boolean;
  initialQuery?: string;
}

const NEWS_CATEGORIES = [
  { id: 'tourism', label: '🌍 Travel & Tourism', query: 'India Tourism Travel Destinations 2026' },
  { id: 'festivals', label: '🪔 Festivals & Culture', query: 'India Festivals cultural events celebrations' },
  { id: 'aviation', label: '✈️ Flights & Airlines', query: 'Indian Aviation airline routes flights airports' },
  { id: 'hotels', label: '🏨 Resorts & Hospitality', query: 'Luxury Resorts hotels travel hospitality industry' },
  { id: 'space', label: '🚀 Space Exploration', query: 'space exploration rocket launch ISRO NASA' },
  { id: 'adventure', label: '🏔️ Treks & Eco Tourism', query: 'Himalayan treks adventure tourism eco travel' },
  { id: 'visas', label: '🛂 Visas & Border Entry', query: 'Tourist visa international travel passport guidelines' }
];

export const GoogleNewsSection: React.FC<GoogleNewsSectionProps> = ({
  isDarkMode = false,
  initialQuery = 'India Tourism Travel Destinations 2026'
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('tourism');
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [activeQuery, setActiveQuery] = useState<string>(initialQuery);
  const [countryGl, setCountryGl] = useState<string>('in');
  const [articles, setArticles] = useState<GoogleNewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchNews = async (queryText: string, gl = countryGl) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/serp/news?q=${encodeURIComponent(queryText)}&gl=${encodeURIComponent(gl)}&hl=en`
      );
      const data = await res.json();
      if (data && data.success && Array.isArray(data.news_results)) {
        setArticles(data.news_results);
        setIsLive(Boolean(data.isLive));
      } else {
        setError(data?.error || 'No news articles found for this topic.');
        setArticles([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch Google News:', err);
      setError('Unable to load Google News. Please check connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(activeQuery, countryGl);
  }, [activeQuery, countryGl]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveQuery(searchQuery.trim());
      setSelectedCategory('');
    }
  };

  const handleCategoryClick = (cat: typeof NEWS_CATEGORIES[0]) => {
    setSelectedCategory(cat.id);
    setSearchQuery(cat.query);
    setActiveQuery(cat.query);
  };

  const handleShareArticle = (link: string, index: number) => {
    navigator.clipboard?.writeText(link);
    setCopiedId(index);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border mb-8 relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950/60 border-slate-800 text-white' 
          : 'bg-gradient-to-br from-indigo-50 via-white to-sky-50 border-indigo-100 text-slate-900 shadow-sm'
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Globe className="w-3.5 h-3.5" />
              <span>Google News Engine (engine: &quot;google_news&quot;)</span>
              {isLive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live SerpApi Connection" />
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Real-Time Travel & Global Intelligence
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Live dispatches, tourism headlines, airline announcements, regional festival coverage, and global exploration trends fetched directly via Google News.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Country Selector */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400 pl-2">Region:</span>
              <button
                onClick={() => setCountryGl('in')}
                className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  countryGl === 'in' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                🇮🇳 India (gl=in)
              </button>
              <button
                onClick={() => setCountryGl('us')}
                className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  countryGl === 'us' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                🌐 Global (gl=us)
              </button>
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => fetchNews(activeQuery, countryGl)}
              disabled={loading}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              title="Refresh News Feed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col sm:flex-row gap-2.5 relative z-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any topic on Google News (e.g. 'space', 'Goa beach festivals', 'Manali snowfall', 'Air India routes')..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Search News</span>
          </button>
        </form>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2 relative z-10">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isDarkMode
                  ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  : 'bg-white/90 hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Query Status Bar */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          <span>Active Topic: &quot;<strong className="text-slate-900 dark:text-white">{activeQuery}</strong>&quot;</span>
          <span className="text-slate-400">•</span>
          <span>{articles.length} Stories Available</span>
        </div>

        <a
          href={`https://news.google.com/search?q=${encodeURIComponent(activeQuery)}&gl=${countryGl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          <span>Open on Google News</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className={`p-5 rounded-3xl border animate-pulse flex flex-col justify-between ${
                isDarkMode ? 'bg-slate-800/50 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="w-24 h-4 bg-slate-200 dark:bg-slate-700 rounded-lg" />
                <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-lg w-full" />
                <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-lg w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full mt-2" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
              </div>
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-xl mt-6 w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error Message */}
      {error && !loading && (
        <div className="p-8 text-center rounded-3xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 max-w-lg mx-auto">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h4 className="font-bold text-base text-slate-900 dark:text-white">Notice</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{error}</p>
          <button
            onClick={() => fetchNews(activeQuery, countryGl)}
            className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-blue-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Search</span>
          </button>
        </div>
      )}

      {/* News Articles Grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, idx) => (
            <article
              key={idx}
              className={`group relative p-5 rounded-3xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between ${
                isDarkMode 
                  ? 'bg-slate-800/70 border-slate-700/80 hover:border-blue-500/50' 
                  : 'bg-white border-slate-200 hover:border-blue-400 shadow-xs'
              }`}
            >
              <div>
                {/* Thumbnail if available */}
                {article.thumbnail && (
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-slate-100 dark:bg-slate-900">
                    <img
                      src={article.thumbnail}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Meta Header */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {article.source.icon ? (
                      <img src={article.source.icon} alt="" className="w-4 h-4 rounded-full shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[9px] font-bold shrink-0">
                        {article.source.name ? article.source.name.charAt(0) : 'N'}
                      </div>
                    )}
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 truncate">
                      {article.source.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{article.date}</span>
                  </div>
                </div>

                {/* Article Headline */}
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-3 leading-snug"
                >
                  {article.title}
                </a>

                {/* Snippet / Excerpt */}
                {article.snippet && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-3 leading-relaxed">
                    {article.snippet}
                  </p>
                )}
              </div>

              {/* Action Footer */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleShareArticle(article.link, idx)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                  title="Copy Article Link"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{copiedId === idx ? 'Link Copied!' : 'Share'}</span>
                </button>

                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span>Read Article</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

import { useState, useMemo } from 'react';
import NearbyMap from '../NearbyMap';
import StudentShopCard from './StudentShopCard';
import {
  CAMPUS_PRESETS,
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  formatDistance,
} from '../../utils/constants';

const QUICK_TAGS = [
  'AC room under 9000',
  'Veg tiffin nearby',
  'No-wait Xerox',
  '24x7 Study Library',
];

/**
 * Tab 1 — Student Discover View with Hero Natural-Language Search, GPS & Radius bar,
 * Category Pills, Filter Toolbar, Grid View cards, and Interactive Map View with Pin Preview Card.
 */
export default function StudentDiscoverView({
  coords,
  locating,
  onDetectGps,
  onSelectPreset,
  radius,
  onChangeRadius,
  category,
  onChangeCategory,
  searchQuery,
  onChangeSearchQuery,
  onRunSearch,
  onClearSearch,
  aiSummaryIntent,
  businesses,
  loading,
  error,
  savedIds,
  followedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
}) {
  const [onlyOpenNow, setOnlyOpenNow] = useState(false);
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [sortBy, setSortBy] = useState('nearest'); // 'nearest' | 'price'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [selectedMapShop, setSelectedMapShop] = useState(null);

  const displayedShops = useMemo(() => {
    const filtered = (businesses || []).filter((shop) => {
      if (onlyOpenNow && !shop.openNow) return false;
      if (onlyAvailableToday && shop.availableToday === false) return false;
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price') {
      sorted.sort((a, b) => {
        const pa = a.startingPrice != null ? Number(a.startingPrice) : Number.MAX_SAFE_INTEGER;
        const pb = b.startingPrice != null ? Number(b.startingPrice) : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else {
      sorted.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
    }
    return sorted;
  }, [businesses, onlyOpenNow, onlyAvailableToday, sortBy]);

  const activeMapPin =
    displayedShops.find((s) => s.id === selectedMapShop?.id) || displayedShops[0] || null;

  function resetFilters() {
    setOnlyOpenNow(false);
    setOnlyAvailableToday(false);
    onChangeCategory('');
    onChangeRadius(2000);
    onClearSearch();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
      {/* HERO NATURAL-LANGUAGE SEARCH BANNER */}
      <section className="rounded-[20px] bg-gradient-to-br from-[#4F46E5] via-[#3B5BDB] to-[#2563EB] text-white p-5 sm:p-8 shadow-[0_12px_30px_rgba(79,70,229,0.22)]">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-3xl leading-tight">
          Find hostels, mess plans, print shops &amp; libraries near your campus
        </h1>
        <p className="text-sm sm:text-[15px] text-white/90 mt-2 mb-5 max-w-2xl">
          Live room vacancies, today&apos;s mess food photos, and verified prices updated directly by local owners.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onRunSearch(searchQuery);
          }}
          className="bg-white rounded-2xl p-1.5 flex items-center gap-2 shadow-lg max-w-3xl"
        >
          <div className="flex-1 flex items-center gap-2.5 pl-3 min-w-0">
            <span className="text-base">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder='Try "AC room under 9000", "veg tiffin", "color print", "24x7 library"...'
              className="w-full py-2 text-sm sm:text-[15px] text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-bold transition shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Quick Tags */}
        <div className="flex flex-wrap items-center gap-2 mt-3.5">
          <span className="text-xs font-semibold text-white/85">Try tapping:</span>
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                onChangeSearchQuery(tag);
                onRunSearch(tag);
              }}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-semibold transition cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Location & Radius Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-4 border-t border-white/20">
          <button
            type="button"
            onClick={onDetectGps}
            disabled={locating}
            className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/35 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>{locating ? '⏳' : '📍'}</span>
            <span>
              {locating
                ? 'Locating...'
                : coords.source === 'gps'
                ? `GPS: ${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`
                : 'Use My GPS'}
            </span>
          </button>

          <select
            aria-label="Select campus preset"
            value={
              CAMPUS_PRESETS.find((p) => p.label === coords.label)?.id || ''
            }
            onChange={(e) => {
              if (e.target.value) onSelectPreset(e.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-slate-900/25 border border-white/30 text-white text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer"
          >
            <option value="" className="text-slate-900">
              {coords.source === 'gps' ? '🎓 Live GPS Area' : '🎓 Select Campus Area'}
            </option>
            {CAMPUS_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className="text-slate-900">
                🎓 {p.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Select distance radius"
            value={radius}
            onChange={(e) => onChangeRadius(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-slate-900/25 border border-white/30 text-white text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer"
          >
            <option value={500} className="text-slate-900">Within 500 m</option>
            <option value={1000} className="text-slate-900">Within 1 km</option>
            <option value={2000} className="text-slate-900">Within 2 km</option>
            <option value={5000} className="text-slate-900">Within 5 km</option>
            <option value={0} className="text-slate-900">All Campus Locations</option>
          </select>
        </div>
      </section>

      {/* AI Search Summary Banner when active */}
      {aiSummaryIntent && (
        <div className="mt-4 bg-[#EEF2FF] border border-[#C7D2FE] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="text-[#4338CA] font-semibold">
            ✨ Smart Search active
            {aiSummaryIntent.category && (
              <span> • Category: <strong>{CATEGORY_LABELS[aiSummaryIntent.category]}</strong></span>
            )}
            {aiSummaryIntent.maxPrice && (
              <span> • Max Budget: <strong>₹{aiSummaryIntent.maxPrice}</strong></span>
            )}
          </div>
          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs font-extrabold text-[#4F46E5] underline cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* CATEGORY FILTER PILLS */}
      <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1">
        {CATEGORIES.map((c) => {
          const active = category === c.value;
          const emoji = c.value ? CATEGORY_EMOJI[c.value] : '✨';
          return (
            <button
              key={c.value || 'all'}
              type="button"
              onClick={() => onChangeCategory(c.value)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer ${
                active
                  ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-[#C7D2FE] hover:text-[#4F46E5]'
              }`}
            >
              <span>{emoji}</span>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-extrabold text-[#0F172A] mr-1">
            {displayedShops.length} {displayedShops.length === 1 ? 'place' : 'places'} found nearby
          </span>

          <button
            type="button"
            onClick={() => setOnlyOpenNow((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
              onlyOpenNow
                ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            {onlyOpenNow ? '✓ Open Now' : 'Open Now'}
          </button>

          <button
            type="button"
            onClick={() => setOnlyAvailableToday((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
              onlyAvailableToday
                ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            {onlyAvailableToday ? '✓ Available Today' : 'Available Today'}
          </button>

          <select
            aria-label="Sort results"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer focus:outline-none"
          >
            <option value="nearest">Sort: Nearest First</option>
            <option value="price">Sort: Lowest Price</option>
          </select>
        </div>

        <div className="inline-flex bg-slate-200 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-[#4F46E5] shadow-xs'
                : 'text-slate-600'
            }`}
          >
            ▦ Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
              viewMode === 'map'
                ? 'bg-white text-[#4F46E5] shadow-xs'
                : 'text-slate-600'
            }`}
          >
            🗺️ Map View
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* RESULTS: GRID OR INTERACTIVE MAP */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-56 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : displayedShops.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#C7D2FE] p-10 text-center space-y-3">
          <div className="text-4xl">🔍</div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            No campus services match your filter
          </h3>
          <p className="text-sm text-slate-500">
            Try increasing your distance radius or resetting your filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedShops.map((shop) => (
            <StudentShopCard
              key={shop.id}
              shop={shop}
              isSaved={savedIds.has(shop.id)}
              isFollowing={followedIds.has(shop.id)}
              isCompared={compareIds.includes(shop.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 bg-[#EEF2FF] border-b border-[#C7D2FE] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#4338CA]">
            <span>🗺️ Interactive Campus Map — {coords.label || 'Campus Radar'}</span>
            <span>Tap any pin to preview prices &amp; availability</span>
          </div>

          <div className="relative p-3">
            <NearbyMap
              centerCoords={coords}
              businesses={displayedShops}
              radiusMeters={radius === 0 ? null : radius}
              selectedBusinessId={activeMapPin?.id}
              onSelectBusiness={(biz) => setSelectedMapShop(biz)}
            />

            {/* Floating Pin Preview Card */}
            {activeMapPin && (
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 sm:w-[92%] sm:max-w-lg z-20 bg-white border border-[#C7D2FE] rounded-2xl p-4 shadow-xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5]">
                        {CATEGORY_EMOJI[activeMapPin.category]} {CATEGORY_LABELS[activeMapPin.category]}
                      </span>
                      {activeMapPin.distanceMeters != null && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                          {formatDistance(activeMapPin.distanceMeters)}
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-base text-[#0F172A]">
                      {activeMapPin.name}
                    </h4>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">
                      ● {activeMapPin.liveStatus || 'Open Now'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSave(activeMapPin)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      savedIds.has(activeMapPin.id)
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {savedIds.has(activeMapPin.id) ? '🔖 Saved' : '🔖 Save'}
                  </button>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500">Starts at</span>
                    <div className="text-sm font-extrabold text-[#0F172A]">
                      {activeMapPin.priceText || 'See Prices'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(activeMapPin)}
                    className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    See Prices &amp; Hours →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

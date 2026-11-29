import { useState, useMemo } from 'react';
import {
  Check,
  Clock,
  LayoutGrid,
  Loader2,
  Map as MapIcon,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import NearbyMap from '../NearbyMap';
import StudentShopCard from './StudentShopCard';
import {
  CAMPUS_PRESETS,
  CATEGORIES,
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
 * Tab 1 — Spacious Burnished Copper & Dark Espresso Student Discover View.
 * Features asymmetrical editorial hero + integrated AI search/location bar,
 * underline category tabs, sleek toolbar controls, scalable 3-column photo cards, and Interactive Map View.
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
    <div className="max-w-6xl mx-auto px-4 sm:px-7 pb-24 md:pb-16">
      {/* SPACIOUS EDITORIAL HERO + INTEGRATED SEARCH & CAMPUS CONTROLS */}
      <section className="pt-8 pb-8 sm:pt-10 sm:pb-9 flex flex-col lg:flex-row lg:items-end justify-between gap-7 lg:gap-10">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase text-[#FB923C] mb-3.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
            <span>
              {coords.label || 'Campus Radar'} · {displayedShops.length} Verified Places Nearby
            </span>
          </div>

          <h1 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#FAF7F5]">
            Discover spaces crafted for{' '}
            <em className="font-editorial italic font-normal text-[#FB923C] text-[1.14em]">
              student life.
            </em>
          </h1>

          <p className="text-sm text-[#A8A29E] mt-3 max-w-lg leading-relaxed">
            Real-time room vacancies, daily mess tariffs, printout rates &amp; quiet study desks updated directly by local owners — zero brokerage.
          </p>
        </div>

        {/* Search Capsule + Campus Area & Radius */}
        <div className="w-full lg:w-[540px] shrink-0 space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onRunSearch(searchQuery);
            }}
            className="bg-[#1C1917] border border-white/15 focus-within:border-[#F97316]/70 rounded-2xl p-1.5 pl-4 flex items-center gap-2 shadow-[0_18px_40px_rgba(0,0,0,0.35)] transition"
          >
            <Search className="w-4 h-4 text-[#A8A29E] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder='Try "AC hostel under 8000", "veg mess"...'
              className="w-full py-2 text-[13.5px] text-[#FAF7F5] placeholder-[#78716C] bg-transparent focus:outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F5] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <select
              aria-label="Select distance radius"
              value={radius}
              onChange={(e) => onChangeRadius(Number(e.target.value))}
              className="hidden sm:block pl-3 pr-1 py-1.5 border-l border-white/10 bg-transparent text-xs font-semibold text-[#FAF7F5] focus:outline-none cursor-pointer shrink-0"
            >
              <option value={500} className="bg-[#1C1917] text-[#FAF7F5]">Within 500 m</option>
              <option value={1000} className="bg-[#1C1917] text-[#FAF7F5]">Within 1 km</option>
              <option value={2000} className="bg-[#1C1917] text-[#FAF7F5]">Within 2 km</option>
              <option value={5000} className="bg-[#1C1917] text-[#FAF7F5]">Within 5 km</option>
              <option value={0} className="bg-[#1C1917] text-[#FAF7F5]">All Areas</option>
            </select>
            <button
              type="submit"
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-[13px] font-extrabold transition shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Underlined Popular Queries + GPS & Campus Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[#78716C]">
              <span>Popular:</span>
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    onChangeSearchQuery(tag);
                    onRunSearch(tag);
                  }}
                  className="text-[#D6D3D1] hover:text-[#FB923C] underline underline-offset-4 decoration-white/20 hover:decoration-[#FB923C] transition cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Radius + GPS & Campus Area Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={onDetectGps}
              disabled={locating}
              className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[#FAF7F5] text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              {locating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FB923C]" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-[#FB923C]" />
              )}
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
              value={CAMPUS_PRESETS.find((p) => p.label === coords.label)?.id || ''}
              onChange={(e) => {
                if (e.target.value) onSelectPreset(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[#FAF7F5] text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-[#1C1917] text-[#FAF7F5]">
                {coords.source === 'gps' ? 'Live GPS Area' : 'Select Campus Area'}
              </option>
              {CAMPUS_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#1C1917] text-[#FAF7F5]">
                  {p.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Select distance radius mobile"
              value={radius}
              onChange={(e) => onChangeRadius(Number(e.target.value))}
              className="sm:hidden px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[#FAF7F5] text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value={500} className="bg-[#1C1917] text-[#FAF7F5]">Within 500 m</option>
              <option value={1000} className="bg-[#1C1917] text-[#FAF7F5]">Within 1 km</option>
              <option value={2000} className="bg-[#1C1917] text-[#FAF7F5]">Within 2 km</option>
              <option value={5000} className="bg-[#1C1917] text-[#FAF7F5]">Within 5 km</option>
              <option value={0} className="bg-[#1C1917] text-[#FAF7F5]">All Areas</option>
            </select>
          </div>
        </div>
      </section>

      {/* AI Search Summary Banner when active */}
      {aiSummaryIntent && (
        <div className="mb-5 bg-[#1C1917] border border-[#F97316]/35 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm animate-fade-up">
          <div className="text-[#FAF7F5] font-medium inline-flex items-center gap-2 flex-wrap">
            <Sparkles className="w-4 h-4 text-[#FB923C]" />
            <span>Smart Search active</span>
            {aiSummaryIntent.category && (
              <span className="text-[#A8A29E]">
                • Category:{' '}
                <strong className="text-[#FB923C]">
                  {CATEGORY_LABELS[aiSummaryIntent.category]}
                </strong>
              </span>
            )}
            {aiSummaryIntent.maxPrice && (
              <span className="text-[#A8A29E]">
                • Max Budget:{' '}
                <strong className="text-[#FB923C]">₹{aiSummaryIntent.maxPrice}</strong>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs font-bold text-[#FB923C] hover:underline cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* SPACIOUS UNDERLINE CATEGORY STRIP + VIEW CONTROLS */}
      <div className="border-y border-white/[0.08] py-3 mb-7 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => {
            const active = category === c.value;
            const tabText = c.value ? c.short : 'All Verticals';
            return (
              <button
                key={c.value || 'all'}
                type="button"
                onClick={() => onChangeCategory(c.value)}
                className={`py-2 text-[13.5px] font-semibold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  active
                    ? 'text-[#FB923C] border-[#F97316]'
                    : 'text-[#A8A29E] border-transparent hover:text-[#FAF7F5]'
                }`}
              >
                {tabText}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyOpenNow((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
              onlyOpenNow
                ? 'bg-[#F97316]/15 border-[#F97316]/50 text-[#FB923C]'
                : 'bg-white/[0.05] border-white/10 text-[#E7E5E4] hover:bg-white/[0.09]'
            }`}
          >
            {onlyOpenNow ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5 text-[#A8A29E]" />}
            <span>Open Now</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyAvailableToday((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
              onlyAvailableToday
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-white/[0.05] border-white/10 text-[#E7E5E4] hover:bg-white/[0.09]'
            }`}
          >
            {onlyAvailableToday && <Check className="w-3.5 h-3.5" />}
            <span>Available Today</span>
          </button>

          <select
            aria-label="Sort results"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-semibold text-[#FAF7F5] cursor-pointer focus:outline-none"
          >
            <option value="nearest" className="bg-[#1C1917]">Nearest First</option>
            <option value="price" className="bg-[#1C1917]">Lowest Price</option>
          </select>

          <div className="inline-flex bg-white/[0.05] border border-white/10 p-0.5 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#FAF7F5] text-[#110F0E]'
                  : 'text-[#A8A29E] hover:text-[#FAF7F5]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#FAF7F5] text-[#110F0E]'
                  : 'text-[#A8A29E] hover:text-[#FAF7F5]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map View</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-950/50 border border-red-500/30 text-sm font-semibold text-red-200">
          {error}
        </div>
      )}

      {/* RESULTS: SCALABLE 3-COL DARK LUXURY PHOTO GRID OR INTERACTIVE MAP */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-[20px] bg-[#181513] border border-white/[0.07] overflow-hidden animate-pulse"
            >
              <div className="h-[178px] bg-white/[0.05]" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-3/4 bg-white/[0.08] rounded" />
                <div className="h-3 w-full bg-white/[0.05] rounded" />
                <div className="pt-3 border-t border-white/[0.06] flex justify-between">
                  <div className="h-5 w-20 bg-white/[0.08] rounded" />
                  <div className="h-8 w-24 bg-white/[0.08] rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : displayedShops.length === 0 ? (
        <div className="bg-[#181513] rounded-2xl border border-dashed border-white/15 p-12 text-center space-y-3.5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#FB923C]">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[#FAF7F5]">
            No campus services match your filter
          </h3>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
            Try increasing your distance radius or clearing active filters to view all nearby places.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-sm font-bold cursor-pointer transition"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 animate-fade-up">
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
        <div className="bg-[#181513] border border-white/10 rounded-[22px] overflow-hidden shadow-2xl animate-fade-up">
          <div className="px-5 py-3.5 bg-[#1C1917] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
            <span className="text-[#FAF7F5] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB923C]" />
              <span>Interactive Campus Radar — {coords.label || 'Campus Perimeter'}</span>
            </span>
            <span className="text-[#A8A29E]">Tap any pin to preview prices &amp; availability</span>
          </div>

          <div className="relative p-3.5">
            <NearbyMap
              centerCoords={coords}
              businesses={displayedShops}
              radiusMeters={radius === 0 ? null : radius}
              selectedBusinessId={activeMapPin?.id}
              onSelectBusiness={(biz) => setSelectedMapShop(biz)}
            />

            {/* Dark Glass Pin Preview Card */}
            {activeMapPin && (
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2 sm:w-[92%] sm:max-w-lg z-20 bg-[#14110F]/95 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F97316]/15 text-[#FB923C] border border-[#F97316]/30">
                        {CATEGORY_LABELS[activeMapPin.category] || activeMapPin.category}
                      </span>
                      {activeMapPin.distanceMeters != null && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.06] text-[#D6D3D1] tabular-nums">
                          {formatDistance(activeMapPin.distanceMeters)}
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-base text-[#FAF7F5]">
                      {activeMapPin.name}
                    </h4>
                    <p className="text-xs font-semibold text-emerald-300 mt-0.5 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{activeMapPin.liveStatus || 'Open Now'}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSave(activeMapPin)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                      savedIds.has(activeMapPin.id)
                        ? 'bg-[#F97316]/20 border-[#F97316]/50 text-[#FB923C]'
                        : 'bg-white/[0.06] border-white/15 text-[#FAF7F5] hover:bg-white/10'
                    }`}
                  >
                    {savedIds.has(activeMapPin.id) ? 'Saved' : 'Save'}
                  </button>
                </div>

                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-[#A8A29E]">Starts at</span>
                    <div className="text-base font-extrabold text-[#FB923C] tabular-nums">
                      {activeMapPin.priceText || 'See Prices'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(activeMapPin)}
                    className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs sm:text-sm font-extrabold cursor-pointer transition"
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

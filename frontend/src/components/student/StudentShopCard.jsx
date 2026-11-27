import {
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  formatDistance,
  getBusinessType,
} from '../../utils/constants';

/**
 * Student Discover grid card displaying live availability, category/distance badges,
 * Save bookmark button, starting price, and Compare toggle for Hostels & Libraries.
 */
export default function StudentShopCard({
  shop,
  isSaved,
  isFollowing,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
}) {
  const bType = getBusinessType(shop);
  const emoji = CATEGORY_EMOJI[shop.category] || '📍';
  const catLabel = CATEGORY_LABELS[shop.category] || shop.category;
  const canCompare = bType === 'hostel' || bType === 'library';

  const toneClass =
    shop.liveTone === 'red'
      ? 'bg-red-50 text-red-700 border-red-200'
      : shop.liveTone === 'amber'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  const tags = Array.isArray(shop.tags) ? shop.tags.slice(0, 3) : [];

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-[#C7D2FE] hover:-translate-y-0.5 transition flex flex-col justify-between gap-3.5">
      <div className="space-y-2.5">
        {/* Top Row: Category + Distance + Bookmark */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5]">
              <span>{emoji}</span>
              <span>{catLabel}</span>
            </span>
            {shop.distanceMeters != null && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                {formatDistance(shop.distanceMeters)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(shop)}
            aria-label={isSaved ? 'Remove bookmark' : 'Save shop'}
            title={isSaved ? 'Saved' : 'Save for later'}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer shrink-0 ${
              isSaved
                ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                : 'bg-white border-slate-200 text-slate-400 hover:border-[#4F46E5] hover:text-[#4F46E5]'
            }`}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill={isSaved ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>

        {/* Title + Verified */}
        <div className="flex items-start gap-1.5">
          <h3 className="text-[17px] font-extrabold text-[#0F172A] leading-snug">
            {shop.name}
          </h3>
          {shop.verificationStatus === 'VERIFIED' && (
            <span
              title="Verified campus listing"
              className="text-blue-600 shrink-0 mt-0.5 text-sm font-extrabold"
            >
              ✓
            </span>
          )}
        </div>

        {/* Live Availability Pill */}
        <div
          className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border w-fit ${toneClass}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          <span>{shop.liveStatus || (shop.openNow ? 'Open Now' : 'Closed')}</span>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Price + Primary Button + Compare */}
      <div className="space-y-2">
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-slate-500">
              Starts at
            </span>
            <span className="text-base font-extrabold text-[#0F172A]">
              {shop.priceText || 'See Prices'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(shop)}
            className="px-3.5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-bold transition whitespace-nowrap cursor-pointer"
          >
            See Prices &amp; Hours
          </button>
        </div>

        {(canCompare || isFollowing) && (
          <div className="flex items-center justify-between pt-1">
            {canCompare ? (
              <label
                className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border cursor-pointer select-none transition ${
                  isCompared
                    ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-indigo-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isCompared}
                  onChange={() => onToggleCompare(shop)}
                  className="accent-[#4F46E5] cursor-pointer"
                />
                <span>{isCompared ? 'Added to Compare' : 'Compare'}</span>
              </label>
            ) : (
              <span />
            )}

            {isFollowing && (
              <span className="text-[11px] font-bold text-emerald-700">
                🔔 Following
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

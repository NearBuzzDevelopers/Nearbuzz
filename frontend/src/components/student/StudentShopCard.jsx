import { ArrowRight, BadgeCheck, BellRing, Bookmark, Check } from 'lucide-react';
import {
  CATEGORY_LABELS,
  formatDistance,
  getBusinessType,
  resolveShopCoverUrl,
} from '../../utils/constants';

/**
 * Dark Luxury Espresso & Burnished Copper Student Shop Card.
 * Displays real photo (with bundled vertical fallback), glowing status badge,
 * distance, clean single-line highlights, copper tabular pricing, and Compare toggle.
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
  const catLabel = CATEGORY_LABELS[shop.category] || shop.category;
  const canCompare = bType === 'hostel' || bType === 'library';
  const coverUrl = resolveShopCoverUrl(shop);

  const statusTone =
    shop.liveTone === 'red'
      ? {
          pill: 'bg-[#110F0E]/85 border-rose-500/40 text-rose-300',
          dot: 'bg-rose-400',
        }
      : shop.liveTone === 'amber'
      ? {
          pill: 'bg-[#110F0E]/85 border-amber-500/40 text-amber-300',
          dot: 'bg-amber-400',
        }
      : {
          pill: 'bg-[#110F0E]/85 border-emerald-500/40 text-emerald-300',
          dot: 'bg-emerald-400 shadow-[0_0_8px_#34D399]',
        };

  const tags = Array.isArray(shop.tags) ? shop.tags.slice(0, 3) : [];
  const subtitle =
    tags.length > 0 ? `${catLabel} · ${tags.join(' · ')}` : `${catLabel} · Verified Campus Service`;

  return (
    <article className="group bg-[#181513] border border-white/[0.09] hover:border-[#F97316]/50 rounded-[20px] overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.28)] hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 transition duration-200 flex flex-col">
      {/* Photo Cover Frame */}
      <div
        onClick={() => onOpenDetail(shop)}
        className="relative h-[180px] overflow-hidden bg-[#1C1917] cursor-pointer"
      >
        <img
          src={coverUrl}
          alt={shop.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-[#181513]/85" />

        {/* Top-Left Live Vacancy / Open Pill */}
        <div
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-md ${statusTone.pill}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${statusTone.dot}`} />
          <span>{shop.liveStatus || (shop.openNow ? 'Open Now' : 'Closed')}</span>
        </div>

        {/* Top-Right Save Bookmark Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(shop);
          }}
          aria-label={isSaved ? 'Remove bookmark' : 'Save shop'}
          title={isSaved ? 'Saved' : 'Save for later'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition cursor-pointer ${
            isSaved
              ? 'bg-[#F97316] border-[#F97316] text-[#110F0E]'
              : 'bg-black/50 border-white/20 text-white hover:border-[#FB923C] hover:text-[#FB923C]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Spacious Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-baseline justify-between gap-2.5 mb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3
              onClick={() => onOpenDetail(shop)}
              className="text-[16px] font-bold text-[#FAF7F5] leading-snug truncate cursor-pointer group-hover:text-[#FB923C] transition"
            >
              {shop.name}
            </h3>
            {shop.verificationStatus === 'VERIFIED' && (
              <BadgeCheck
                title="Verified campus listing"
                className="w-4 h-4 text-[#FB923C] shrink-0"
              />
            )}
          </div>

          {shop.distanceMeters != null && (
            <span className="text-xs font-semibold text-[#A8A29E] whitespace-nowrap tabular-nums shrink-0">
              {formatDistance(shop.distanceMeters)}
            </span>
          )}
        </div>

        <p className="text-[12.5px] text-[#A8A29E] line-clamp-1 mb-4">{subtitle}</p>

        {/* Optional Compare / Following Row */}
        {(canCompare || isFollowing) && (
          <div className="flex items-center justify-between gap-2 mb-3.5">
            {canCompare ? (
              <label
                className={`inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer select-none transition ${
                  isCompared
                    ? 'bg-[#F97316]/15 border-[#F97316]/50 text-[#FB923C]'
                    : 'bg-white/[0.04] border-white/10 text-[#A8A29E] hover:border-white/25 hover:text-[#FAF7F5]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isCompared}
                  onChange={() => onToggleCompare(shop)}
                  className="sr-only"
                />
                {isCompared && <Check className="w-3 h-3" />}
                <span>{isCompared ? 'Added to Compare' : 'Compare'}</span>
              </label>
            ) : (
              <span />
            )}

            {isFollowing && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <BellRing className="w-3 h-3" />
                <span>Following</span>
              </span>
            )}
          </div>
        )}

        {/* Footer Price + Action CTA */}
        <div className="mt-auto pt-3.5 border-t border-white/[0.07] flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[10.5px] font-medium text-[#78716C] uppercase tracking-wider">
              Starts at
            </span>
            <span className="text-[17.5px] font-extrabold text-[#FB923C] tabular-nums leading-tight">
              {shop.priceText || 'See Prices'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(shop)}
            className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-[#F97316] border border-white/12 hover:border-[#F97316] text-[#FAF7F5] hover:text-[#110F0E] text-xs font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <span>See Prices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

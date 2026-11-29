import { useState, useMemo } from 'react';
import {
  Bell,
  BellOff,
  Bookmark,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  formatDistance,
  getWhatsAppUrl,
  resolveShopCoverUrl,
} from '../../utils/constants';

/**
 * Tab 3 — Dark Luxury Saved & Following Hub acting as a 1-tap campus speed-dial.
 */
export default function StudentSavedView({
  savedBookmarks,
  followedIds,
  businessesById,
  user,
  onToggleSave,
  onToggleFollow,
  onOpenDetail,
  onExplore,
  onGoToLogin,
}) {
  const [filter, setFilter] = useState('All Saved');

  const filterPills = [
    'All Saved',
    'Following (Updates On)',
    ...CATEGORIES.filter((c) => c.value).map((c) => c.value),
  ];

  const enrichedSaved = useMemo(
    () =>
      savedBookmarks.map((bm) => {
        const live = businessesById[bm.businessId] || {};
        return {
          ...live,
          id: bm.businessId,
          name: live.name || bm.businessName,
          category: live.category || bm.category,
          address: live.address || bm.address,
          phone: live.phone || bm.phone,
          whatsapp: live.whatsapp || bm.whatsapp,
        };
      }),
    [savedBookmarks, businessesById]
  );

  const visibleShops = useMemo(() => {
    return enrichedSaved.filter((s) => {
      if (filter === 'All Saved') return true;
      if (filter === 'Following (Updates On)') return followedIds.has(s.id);
      return s.category === filter;
    });
  }, [enrichedSaved, filter, followedIds]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-7 py-8 sm:py-10 pb-24 md:pb-14 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F5] tracking-tight">
            Saved &amp;{' '}
            <em className="font-editorial italic font-normal text-[#FB923C]">
              Speed-Dial
            </em>
          </h1>
          <p className="text-xs sm:text-sm text-[#A8A29E] mt-1">
            Your daily campus shortlist for hostels, mess plans, libraries &amp; shops
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="px-4 py-2 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#F97316]/50 hover:text-[#FB923C] text-[#FAF7F5] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Find More Shops</span>
        </button>
      </div>

      {!user ? (
        <div className="bg-[#181513] rounded-2xl border border-dashed border-white/15 p-12 text-center space-y-3.5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center text-[#FB923C]">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#FAF7F5]">
            Sign in to save your favorite campus places
          </h2>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
            Bookmark hostels, messes, and libraries so your 1-tap Call &amp; WhatsApp speed-dial syncs across devices.
          </p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-sm font-bold cursor-pointer transition"
          >
            Student Sign In
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-white/[0.08] pb-1">
            {filterPills.map((fp) => {
              const label = CATEGORY_LABELS[fp] || fp;
              const active = filter === fp;
              return (
                <button
                  key={fp}
                  type="button"
                  onClick={() => setFilter(fp)}
                  className={`py-2 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition cursor-pointer ${
                    active
                      ? 'text-[#FB923C] border-[#F97316]'
                      : 'text-[#A8A29E] border-transparent hover:text-[#FAF7F5]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visibleShops.length === 0 ? (
            <div className="bg-[#181513] rounded-2xl border border-dashed border-white/15 p-12 text-center space-y-3.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center text-[#FB923C]">
                <Bookmark className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#FAF7F5]">
                No saved shops here yet
              </h2>
              <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
                Tap the bookmark icon on any card to keep it handy for 1-tap calls and WhatsApp.
              </p>
              <button
                type="button"
                onClick={onExplore}
                className="px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-sm font-bold cursor-pointer transition"
              >
                Explore Nearby Services
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-up">
              {visibleShops.map((shop) => {
                const isFollowing = followedIds.has(shop.id);
                const waUrl = getWhatsAppUrl(shop.whatsapp || shop.phone, shop.name);
                const coverUrl = resolveShopCoverUrl(shop);

                return (
                  <article
                    key={shop.id}
                    className="bg-[#181513] border border-white/[0.09] hover:border-[#F97316]/40 rounded-[20px] p-4 sm:p-5 shadow-[0_10px_28px_rgba(0,0,0,0.28)] flex flex-col justify-between gap-4 transition"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={coverUrl}
                        alt={shop.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/10"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F97316]/15 text-[#FB923C] border border-[#F97316]/25">
                            {CATEGORY_LABELS[shop.category] || shop.category}
                          </span>
                          {shop.distanceMeters != null && (
                            <span className="text-[11px] font-semibold text-[#A8A29E] tabular-nums">
                              {formatDistance(shop.distanceMeters)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-bold text-[#FAF7F5] truncate">
                            {shop.name}
                          </h3>
                          {shop.priceText && (
                            <span className="text-sm font-extrabold text-[#FB923C] whitespace-nowrap tabular-nums">
                              {shop.priceText}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#A8A29E] truncate">{shop.address}</p>
                        {shop.liveStatus && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>{shop.liveStatus}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-white/[0.07] flex flex-wrap gap-2">
                      {shop.phone && (
                        <a
                          href={`tel:${shop.phone}`}
                          className="px-3 py-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-[#FAF7F5] inline-flex items-center gap-1.5 transition"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#FB923C]" />
                          <span>Call</span>
                        </a>
                      )}
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenDetail(shop)}
                        className="px-3.5 py-2 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs font-extrabold cursor-pointer transition"
                      >
                        See Prices
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFollow(shop)}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition ${
                          isFollowing
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-white/[0.04] border-white/10 text-[#A8A29E] hover:text-[#FAF7F5]'
                        }`}
                      >
                        {isFollowing ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                        <span>{isFollowing ? 'Updates On' : 'Muted'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(shop)}
                        aria-label="Remove bookmark"
                        className="ml-auto px-3 py-2 rounded-xl border border-rose-500/30 text-rose-300 text-xs font-semibold hover:bg-rose-500/15 inline-flex items-center gap-1 cursor-pointer transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

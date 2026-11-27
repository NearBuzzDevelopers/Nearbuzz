import { useState, useMemo } from 'react';
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  formatDistance,
  getWhatsAppUrl,
} from '../../utils/constants';

/**
 * Tab 3 — Saved & Following Hub acting as a 1-tap campus speed-dial.
 * Reads saved bookmarks from PostgreSQL (`/api/v1/bookmarks/my`) and follow alerts from `/api/v1/follows/my`.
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Saved &amp; Following
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Your daily campus speed-dial for regular tiffin, hostels, libraries &amp; shops
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#C7D2FE] hover:text-[#4F46E5] text-xs sm:text-sm font-bold cursor-pointer"
        >
          + Find More Shops
        </button>
      </div>

      {!user ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#C7D2FE] p-10 text-center space-y-3">
          <div className="text-4xl">🔖</div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Sign in to save your favorite campus places
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Bookmark hostels, messes, and libraries so your 1-tap Call &amp; WhatsApp speed-dial syncs across devices.
          </p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
          >
            Sign In
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filterPills.map((fp) => {
              const label = CATEGORY_LABELS[fp] || fp;
              const active = filter === fp;
              return (
                <button
                  key={fp}
                  type="button"
                  onClick={() => setFilter(fp)}
                  className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visibleShops.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-[#C7D2FE] p-10 text-center space-y-3">
              <div className="text-4xl">🔖</div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                No saved shops here yet
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Tap the bookmark icon on any shop card to keep it handy for 1-tap calls and WhatsApp.
              </p>
              <button
                type="button"
                onClick={onExplore}
                className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
              >
                Explore Nearby Services
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleShops.map((shop) => {
                const emoji = CATEGORY_EMOJI[shop.category] || '📍';
                const isFollowing = followedIds.has(shop.id);
                const waUrl = getWhatsAppUrl(
                  shop.whatsapp || shop.phone,
                  shop.name
                );

                return (
                  <article
                    key={shop.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5]">
                            {emoji} {CATEGORY_LABELS[shop.category] || shop.category}
                          </span>
                          {shop.distanceMeters != null && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                              {formatDistance(shop.distanceMeters)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-[17px] font-extrabold text-[#0F172A] truncate">
                          {shop.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">{shop.address}</p>
                        {shop.liveStatus && (
                          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                            ● {shop.liveStatus}
                          </span>
                        )}
                      </div>

                      {shop.priceText && (
                        <span className="text-sm font-extrabold text-[#4F46E5] whitespace-nowrap">
                          {shop.priceText}
                        </span>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                      {shop.phone && (
                        <a
                          href={`tel:${shop.phone}`}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-xs font-bold text-slate-800"
                        >
                          📞 Call
                        </a>
                      )}
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        >
                          💬 WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenDetail(shop)}
                        className="px-3.5 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer"
                      >
                        See Prices
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFollow(shop)}
                        className={`px-3 py-2 rounded-full border text-xs font-bold cursor-pointer ${
                          isFollowing
                            ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {isFollowing ? '🔔 Updates On' : '🔕 Updates Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(shop)}
                        className="px-3 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 cursor-pointer"
                      >
                        Remove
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

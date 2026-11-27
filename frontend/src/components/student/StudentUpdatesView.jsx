import {
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  formatTimeAgo,
  getWhatsAppUrl,
} from '../../utils/constants';

/**
 * Tab 2 — Updates Feed showing vendor announcements, daily menus, and room/seat openings.
 * Supports toggling between "Following Only" and "All Nearby".
 */
export default function StudentUpdatesView({
  updates,
  allUpdatesCount,
  followingFilter,
  onChangeFilter,
  followedIds,
  businessesById,
  loading,
  user,
  onToggleFollow,
  onOpenDetail,
  onGoToLogin,
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Live Campus Updates
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daily mess menus, seat openings, and print offers directly from owners
          </p>
        </div>

        <div className="inline-flex bg-slate-200 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => onChangeFilter('following')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              followingFilter === 'following'
                ? 'bg-white text-[#4F46E5] shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Following Only
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              followingFilter === 'all'
                ? 'bg-white text-[#4F46E5] shadow-xs'
                : 'text-slate-600'
            }`}
          >
            All Nearby ({allUpdatesCount})
          </button>
        </div>
      </div>

      {followingFilter === 'following' && !user ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#C7D2FE] p-10 text-center space-y-3">
          <div className="text-4xl">🔔</div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Sign in to see updates from followed shops
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Follow your regular mess, library, or hostel so their daily announcements show up here.
          </p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
          >
            Sign In
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : updates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#C7D2FE] p-10 text-center space-y-3">
          <div className="text-4xl">🔔</div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            {followingFilter === 'following'
              ? "You're not following any shops yet"
              : 'No active updates right now'}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Follow your regular mess, library, or print shop to get daily updates here.
          </p>
          {followingFilter === 'following' && (
            <button
              type="button"
              onClick={() => onChangeFilter('all')}
              className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
            >
              Show All Nearby Updates
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {updates.map((upd) => {
            const shop = businessesById[upd.businessId] || {
              id: upd.businessId,
              name: upd.businessName,
              category: upd.businessCategory,
            };
            const emoji = CATEGORY_EMOJI[shop.category] || '📍';
            const isFollowing = followedIds.has(shop.id);
            const waUrl = getWhatsAppUrl(
              shop.whatsapp || shop.phone,
              shop.name
            );
            const lunchPhoto = shop.metadata?.todayMenu?.lunch?.photoUrl;

            return (
              <article
                key={upd.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-xl shrink-0">
                      {emoji}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-[15px] font-extrabold text-[#0F172A]">
                          {shop.name}
                        </strong>
                        {shop.verificationStatus === 'VERIFIED' && (
                          <span className="text-blue-600 text-xs font-extrabold">✓</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5]">
                          {CATEGORY_LABELS[shop.category] || shop.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          • {formatTimeAgo(upd.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(shop)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ${
                      isFollowing
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {isFollowing ? '✓ Following' : '+ Follow'}
                  </button>
                </div>

                {upd.title && (
                  <h3 className="text-sm font-extrabold text-slate-900">{upd.title}</h3>
                )}
                <p className="text-sm text-slate-700 leading-relaxed">{upd.content}</p>

                {lunchPhoto && upd.updateType === 'MENU_UPDATE' && (
                  <img
                    src={lunchPhoto}
                    alt="Today's thali"
                    className="w-full max-h-44 object-cover rounded-xl border border-slate-200"
                  />
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(shop)}
                    className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    View Shop
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold"
                    >
                      💬 WhatsApp
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

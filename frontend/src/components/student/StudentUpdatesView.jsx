import {
  BadgeCheck,
  Bell,
  Building2,
  BookOpen,
  MessageCircle,
  Printer,
  ShoppingBag,
  Utensils,
  Armchair,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  formatTimeAgo,
  getWhatsAppUrl,
} from '../../utils/constants';

const CATEGORY_ICONS = {
  HOSTEL_PG: Building2,
  MESS_TIFFIN: Utensils,
  PRINTING: Printer,
  BOOKS_STATIONERY: BookOpen,
  KIRANA: ShoppingBag,
  LIBRARY: Armchair,
};

/**
 * Tab 2 — Dark Luxury Updates Feed showing vendor announcements, daily menus, and room/seat openings.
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 md:pb-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F5] tracking-tight">
            Live Campus{' '}
            <em className="font-editorial italic font-normal text-[#FB923C]">
              Updates
            </em>
          </h1>
          <p className="text-xs sm:text-sm text-[#A8A29E] mt-1">
            Daily mess menus, seat openings, and print offers straight from local owners
          </p>
        </div>

        <div className="inline-flex bg-[#181513] border border-white/10 p-1 rounded-full">
          <button
            type="button"
            onClick={() => onChangeFilter('following')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              followingFilter === 'following'
                ? 'bg-[#FAF7F5] text-[#110F0E]'
                : 'text-[#A8A29E] hover:text-[#FAF7F5]'
            }`}
          >
            Following Only
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              followingFilter === 'all'
                ? 'bg-[#FAF7F5] text-[#110F0E]'
                : 'text-[#A8A29E] hover:text-[#FAF7F5]'
            }`}
          >
            All Nearby ({allUpdatesCount})
          </button>
        </div>
      </div>

      {followingFilter === 'following' && !user ? (
        <div className="bg-[#181513] rounded-2xl border border-dashed border-white/15 p-12 text-center space-y-3.5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center text-[#FB923C]">
            <Bell className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#FAF7F5]">
            Sign in to follow campus shops
          </h2>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
            Follow your regular mess, library, or hostel so their daily announcements appear here first.
          </p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-sm font-bold cursor-pointer transition"
          >
            Student Sign In
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 bg-[#181513] rounded-2xl border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      ) : updates.length === 0 ? (
        <div className="bg-[#181513] rounded-2xl border border-dashed border-white/15 p-12 text-center space-y-3.5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center text-[#FB923C]">
            <Bell className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#FAF7F5]">
            {followingFilter === 'following'
              ? "You're not following any shops yet"
              : 'No active updates right now'}
          </h2>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
            Follow your regular mess, library, or print shop to receive live updates here.
          </p>
          {followingFilter === 'following' && (
            <button
              type="button"
              onClick={() => onChangeFilter('all')}
              className="px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-sm font-bold cursor-pointer transition"
            >
              Show All Nearby Updates
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4 animate-fade-up">
          {updates.map((upd) => {
            const shop = businessesById[upd.businessId] || {
              id: upd.businessId,
              name: upd.businessName,
              category: upd.businessCategory,
            };
            const CatIcon = CATEGORY_ICONS[shop.category] || Building2;
            const isFollowing = followedIds.has(shop.id);
            const waUrl = getWhatsAppUrl(shop.whatsapp || shop.phone, shop.name);
            const lunchPhoto = shop.metadata?.todayMenu?.lunch?.photoUrl;

            return (
              <article
                key={upd.id}
                className="bg-[#181513] border border-white/[0.09] hover:border-white/20 rounded-2xl p-5 sm:p-6 shadow-[0_10px_28px_rgba(0,0,0,0.28)] space-y-3.5 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#F97316]/15 border border-[#F97316]/30 text-[#FB923C] flex items-center justify-center shrink-0">
                      <CatIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-[15.5px] font-bold text-[#FAF7F5]">
                          {shop.name}
                        </strong>
                        {shop.verificationStatus === 'VERIFIED' && (
                          <BadgeCheck className="w-4 h-4 text-[#FB923C]" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.06] border border-white/10 text-[#FB923C]">
                          {CATEGORY_LABELS[shop.category] || shop.category}
                        </span>
                        <span className="text-xs font-medium text-[#A8A29E]">
                          • {formatTimeAgo(upd.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(shop)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ${
                      isFollowing
                        ? 'bg-[#F97316]/15 border-[#F97316]/50 text-[#FB923C]'
                        : 'bg-white/[0.05] border-white/10 text-[#E7E5E4] hover:border-[#FB923C]/50'
                    }`}
                  >
                    {isFollowing ? 'Following' : '+ Follow'}
                  </button>
                </div>

                {upd.title && (
                  <h3 className="text-sm font-bold text-[#FAF7F5]">{upd.title}</h3>
                )}
                <p className="text-sm text-[#D6D3D1] leading-relaxed">{upd.content}</p>

                {lunchPhoto && upd.updateType === 'MENU_UPDATE' && (
                  <img
                    src={lunchPhoto}
                    alt="Today's thali"
                    className="w-full max-h-52 object-cover rounded-xl border border-white/10"
                  />
                )}

                <div className="pt-3.5 border-t border-white/[0.07] flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(shop)}
                    className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-[#F97316] border border-white/12 hover:border-[#F97316] text-[#FAF7F5] hover:text-[#110F0E] text-xs sm:text-sm font-bold cursor-pointer transition"
                  >
                    View Shop
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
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

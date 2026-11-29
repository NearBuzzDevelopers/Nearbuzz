import { useEffect } from 'react';
import {
  BadgeCheck,
  Check,
  MapPin,
  Megaphone,
  MessageCircle,
  Navigation,
  Phone,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS, getBusinessType, resolveShopCoverUrl } from '../../utils/constants';

/**
 * StudentPreviewModal — Copper Noir live "Student App View" wrapper for Vendor dashboards.
 */
export default function StudentPreviewModal({
  open,
  onClose,
  business,
  badges = [],
  facilities = [],
  activeNotice = null,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !business) return null;

  const businessType = getBusinessType(business);
  const categoryLabel = CATEGORY_LABELS[business.category] || businessType;
  const coverUrl = resolveShopCoverUrl(business);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Student App Preview"
    >
      <div className="bg-[#181513] w-full max-w-2xl rounded-[24px] shadow-2xl border border-white/15 overflow-hidden my-auto max-h-[92vh] flex flex-col text-[#FAF7F5]">
        {/* Copper Noir Preview Header */}
        <div className="relative h-36 bg-[#14110F] shrink-0 overflow-hidden">
          <img
            src={coverUrl}
            alt={business.name}
            className="w-full h-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/65 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student preview"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute inset-x-5 bottom-4">
            <span className="inline-block text-[10.5px] font-bold uppercase tracking-wider bg-[#F97316] text-[#110F0E] px-2.5 py-0.5 rounded-full">
              Student App Preview
            </span>
            <h2 className="text-xl font-extrabold text-white mt-1.5">
              How Students See Your Listing
            </h2>
          </div>
        </div>

        {/* Scrollable Preview Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#0F0D0C] vendor-copper-theme">
          {/* Shop Overview Card */}
          <div className="bg-[#181513] rounded-2xl border border-white/10 p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F97316]/15 text-[#FB923C] border border-[#F97316]/30 text-xs font-bold">
                  {categoryLabel}
                </span>
                {business.verificationStatus === 'VERIFIED' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold inline-flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
              <h3 className="text-xl font-extrabold text-[#FAF7F5]">{business.name}</h3>
              <p className="text-xs sm:text-sm text-[#A8A29E] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>{business.address}</span>
              </p>
            </div>

            {business.description && (
              <p className="text-xs sm:text-sm text-[#D6D3D1]">{business.description}</p>
            )}

            {badges.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[#FAF7F5] text-xs font-semibold"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}

            {/* Student Action Preview Buttons */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="min-h-[44px] rounded-xl bg-[#FAF7F5] text-[#110F0E] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </div>
              <div className="min-h-[44px] rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </div>
              <div className="min-h-[44px] rounded-xl bg-white/[0.06] text-[#FAF7F5] border border-white/15 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>Directions</span>
              </div>
            </div>

            {facilities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {facilities.map((fac) => (
                  <span
                    key={fac}
                    className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[#D6D3D1] text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Check className="w-3 h-3 text-[#FB923C]" />
                    <span>{fac}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Active Notice Card */}
          {activeNotice && (
            <div className="bg-[#F97316]/15 border border-[#F97316]/35 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB923C] inline-flex items-center gap-1.5">
                <Megaphone className="w-3.5 h-3.5" />
                <span>Owner Notice</span>
              </span>
              <p className="text-sm font-bold text-[#FAF7F5]">
                {activeNotice.title || activeNotice.text}
              </p>
              {activeNotice.content && activeNotice.content !== activeNotice.title && (
                <p className="text-xs text-[#D6D3D1]">{activeNotice.content}</p>
              )}
            </div>
          )}

          {/* Category-specific Preview Content */}
          {children}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#14110F] border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-[#A8A29E]">
            Saved updates appear on the student app immediately.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] font-extrabold text-sm cursor-pointer transition"
          >
            Back to Owner Portal
          </button>
        </div>
      </div>
    </div>
  );
}

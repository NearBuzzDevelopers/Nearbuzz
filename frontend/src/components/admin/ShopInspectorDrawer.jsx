import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { CATEGORY_EMOJI, CATEGORY_LABELS, OFFERING_STATUS_COLORS } from '../../utils/constants';
import { formatCoords, getMiniMapPosition, hasValidGps } from './adminConstants';

/**
 * Slide-over Shop Inspector drawer showing owner contact, open report tally,
 * GPS coordinates mini-preview, live offerings/prices, and verification controls.
 */
export default function ShopInspectorDrawer({
  shop,
  allShops,
  openReportsCount,
  onClose,
  onVerify,
  onReinstate,
  onOpenSuspend,
}) {
  const [offerings, setOfferings] = useState([]);
  const [loadingOfferings, setLoadingOfferings] = useState(false);

  useEffect(() => {
    if (!shop?.id) return;
    let active = true;
    setLoadingOfferings(true);
    api
      .get(`/businesses/${shop.id}/offerings`)
      .then((res) => {
        if (active) setOfferings(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setOfferings([]);
      })
      .finally(() => {
        if (active) setLoadingOfferings(false);
      });
    return () => {
      active = false;
    };
  }, [shop?.id]);

  if (!shop) return null;

  const gpsLocked = hasValidGps(shop);
  const pinPos = getMiniMapPosition(shop, allShops);
  const suspendReason = shop.metadata?.suspendReason;
  const catLabel = CATEGORY_LABELS[shop.category] || shop.category;
  const catIcon = CATEGORY_EMOJI[shop.category] || '🏪';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-[3px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shop Inspector"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {catIcon} {catLabel}
              </span>
              {shop.verificationStatus === 'VERIFIED' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ✓ Verified
                </span>
              )}
              {shop.verificationStatus === 'PENDING' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  ⏳ Pending
                </span>
              )}
              {shop.verificationStatus === 'SUSPENDED' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                  🚫 Suspended
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 truncate">{shop.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">📍 {shop.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-extrabold hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-5 space-y-4">
          {shop.verificationStatus === 'SUSPENDED' && suspendReason && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-3 rounded-xl text-xs font-bold">
              🚫 Suspension Reason: {suspendReason}
            </div>
          )}

          {/* Owner & Report tally */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Owner Contact</p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">{shop.ownerName || 'Owner'}</p>
              <p className="text-xs text-slate-600 mt-0.5">{shop.phone || shop.whatsapp || 'No phone listed'}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Open Reports</p>
              <p
                className={`text-xl font-extrabold mt-0.5 ${
                  openReportsCount > 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {openReportsCount} {openReportsCount === 1 ? 'Report' : 'Reports'}
              </p>
            </div>
          </div>

          {/* GPS Coordinates Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm text-slate-900">📍 GPS Coordinates Preview</strong>
              <span
                className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                  gpsLocked
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {gpsLocked ? 'GPS Locked' : 'Needs Check'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 mt-1 flex items-center justify-between gap-2">
              <span>{formatCoords(shop)}</span>
              {gpsLocked && (
                <a
                  href={`https://maps.google.com/?q=${shop.latitude},${shop.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-800 hover:text-red-600 underline font-sans font-semibold"
                >
                  Open Maps ↗
                </a>
              )}
            </div>

            <div
              className="relative h-36 rounded-xl border border-slate-300 bg-slate-100 overflow-hidden mt-2.5"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(15, 23, 42, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            >
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
                <path d="M 0 74 Q 160 58 260 72 T 400 54" stroke="#ffffff" strokeWidth="18" fill="none" />
                <path d="M 140 0 L 160 140" stroke="#ffffff" strokeWidth="12" fill="none" />
              </svg>
              <div
                style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-full bg-slate-900 text-white px-2.5 py-1 rounded-lg text-[11px] font-extrabold border-2 border-white shadow-md whitespace-nowrap"
              >
                {catIcon} {shop.name?.split(' ')[0]}
              </div>
            </div>
          </div>

          {/* Listed Items & Prices */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <strong className="text-sm text-slate-900 block mb-2.5">
              🏷️ Listed Offerings &amp; Prices
            </strong>
            {loadingOfferings ? (
              <p className="text-xs text-slate-500 py-3">Loading offerings...</p>
            ) : offerings.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No priced offerings added by owner yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {offerings.slice(0, 8).map((item) => (
                  <div key={item.id} className="py-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            OFFERING_STATUS_COLORS[item.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.description && (
                          <span className="text-[11px] text-slate-500 truncate max-w-[170px]">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </div>
                    <strong className="text-xs text-slate-900 whitespace-nowrap">
                      {item.price != null ? `₹${item.price}${item.priceUnit ? `/${item.priceUnit}` : ''}` : '—'}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
          <Link
            to={`/businesses/${shop.id}`}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100"
          >
            View Page ↗
          </Link>
          {shop.verificationStatus === 'PENDING' && (
            <button
              type="button"
              onClick={() => onVerify(shop)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              ✓ Verify Shop
            </button>
          )}
          {shop.verificationStatus === 'SUSPENDED' ? (
            <button
              type="button"
              onClick={() => onReinstate(shop)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              ↺ Reinstate Shop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenSuspend(shop)}
              className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
            >
              🚫 Suspend Shop
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

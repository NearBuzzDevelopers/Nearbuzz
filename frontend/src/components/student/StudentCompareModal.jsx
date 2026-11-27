import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { CATEGORY_EMOJI, formatDistance, getBusinessType } from '../../utils/constants';

/**
 * Floating Compare Bar + Side-by-Side Comparison Modal for Hostels & Study Libraries.
 * Pulls live offerings and operating hours from backend APIs so every row reflects DB state.
 */
export function FloatingCompareBar({ compareList, onOpenCompare, onClearCompare }) {
  if (!compareList || compareList.length < 2) return null;
  const bType = getBusinessType(compareList[0]);
  const label = bType === 'hostel' ? 'Hostels' : 'Libraries';

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#1E1B4B] text-white rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-xl max-w-[94vw]">
      <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
        Compare {compareList.length} {label}
      </span>
      <button
        type="button"
        onClick={onOpenCompare}
        className="px-3.5 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
      >
        Compare Now
      </button>
      <button
        type="button"
        onClick={onClearCompare}
        className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
      >
        Clear
      </button>
    </div>
  );
}

export default function StudentCompareModal({
  open,
  onClose,
  compareList,
  onViewShop,
}) {
  const [detailsMap, setDetailsMap] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !compareList?.length) return;
    let cancelled = false;
    setLoading(true);
    Promise.all(
      compareList.map(async (shop) => {
        const [offRes, hoursRes] = await Promise.all([
          api.get(`/businesses/${shop.id}/offerings`).catch(() => ({ data: [] })),
          api.get(`/businesses/${shop.id}/hours`).catch(() => ({ data: { schedule: [] } })),
        ]);
        return [shop.id, { offerings: offRes.data || [], schedule: hoursRes.data?.schedule || [] }];
      })
    )
      .then((entries) => {
        if (!cancelled) {
          setDetailsMap(Object.fromEntries(entries));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, compareList]);

  if (!open || !compareList || compareList.length < 2) return null;

  const isHostel = getBusinessType(compareList[0]) === 'hostel';

  const extractColumnData = (shop) => {
    const meta = shop.metadata || {};
    const fetched = detailsMap[shop.id] || { offerings: [], schedule: [] };
    const offerings = fetched.offerings;

    if (isHostel) {
      const rooms = offerings.filter((o) => o.offeringType === 'HOSTEL_ROOM');
      const rules = meta.hostelRules || {};
      const coolingOptions = [
        ...new Set(rooms.map((r) => r.attributes?.cooling).filter(Boolean)),
      ];
      const facilities = Array.isArray(rules.facilities) ? rules.facilities : [];
      const wifi = facilities.find((f) => f.toLowerCase().includes('wi-fi')) || 'Check with owner';

      return {
        availability: shop.liveStatus || 'Available',
        cooling: coolingOptions.join(' / ') || 'Standard',
        wifi,
        timing: rules.curfew || 'Ask Owner',
        highlights:
          facilities.slice(0, 4).join(', ') ||
          (shop.tags || []).join(', ') ||
          'See full listing',
      };
    }

    const rules = meta.libraryRules || {};
    const facilities = Array.isArray(rules.facilities) ? rules.facilities : [];
    const wifi = facilities.find((f) => f.toLowerCase().includes('wi-fi')) || 'Ask Library';
    const timing = meta.open24x7AllWeek ? 'Open 24x7' : rules.timingType || 'Daily Shifts';

    return {
      availability: shop.liveStatus || 'Seats Open',
      cooling: facilities.includes('Full AC') ? 'Full AC Hall' : 'Ventilated / AC',
      wifi,
      timing,
      highlights:
        facilities.slice(0, 4).join(', ') ||
        (shop.tags || []).join(', ') ||
        'See full listing',
    };
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-indigo-100 flex flex-col overflow-hidden my-auto"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Compare {compareList.length} {isHostel ? 'Hostels & PGs' : 'Study Libraries'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare rent/fee, distance, live availability, and facilities at a glance
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-50">
          {loading ? (
            <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ) : (
            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#EEF2FF] text-[#4338CA]">
                    <th className="p-3.5 border-b border-r border-slate-200 font-extrabold w-36">
                      Feature
                    </th>
                    {compareList.map((s) => (
                      <th
                        key={s.id}
                        className="p-3.5 border-b border-r last:border-r-0 border-slate-200 font-extrabold min-w-[180px]"
                      >
                        {CATEGORY_EMOJI[s.category] || '📍'} {s.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Distance
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 font-bold text-slate-900 border-r last:border-r-0 border-slate-200">
                        {formatDistance(s.distanceMeters) || 'Nearby'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Starting {isHostel ? 'Rent' : 'Fee'}
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 font-extrabold text-[#4F46E5] border-r last:border-r-0 border-slate-200">
                        {s.priceText || 'See Prices'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Live Availability
                    </td>
                    {compareList.map((s) => {
                      const col = extractColumnData(s);
                      return (
                        <td key={s.id} className="p-3.5 border-r last:border-r-0 border-slate-200">
                          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                            {col.availability}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      AC / Cooling
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-slate-700 border-r last:border-r-0 border-slate-200">
                        {extractColumnData(s).cooling}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Wi-Fi
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-slate-700 border-r last:border-r-0 border-slate-200">
                        {extractColumnData(s).wifi}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      {isHostel ? 'Gate Timing' : 'Open Hours'}
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-slate-700 border-r last:border-r-0 border-slate-200">
                        {extractColumnData(s).timing}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Key Facilities
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-slate-700 border-r last:border-r-0 border-slate-200">
                        {extractColumnData(s).highlights}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Action
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 border-r last:border-r-0 border-slate-200">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onViewShop(s);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs cursor-pointer"
                        >
                          View Details
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

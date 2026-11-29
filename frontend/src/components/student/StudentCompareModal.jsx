import { useState, useEffect } from 'react';
import { Scale, X } from 'lucide-react';
import api from '../../api/axios';
import { formatDistance, getBusinessType } from '../../utils/constants';

/**
 * Floating Compare Dock + Dark Espresso Side-by-Side Comparison Modal for Hostels & Libraries.
 */
export function FloatingCompareBar({ compareList, onOpenCompare, onClearCompare }) {
  if (!compareList || compareList.length < 2) return null;
  const bType = getBusinessType(compareList[0]);
  const label = bType === 'hostel' ? 'Hostels' : 'Libraries';

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#1C1917]/95 backdrop-blur-md border border-[#F97316]/45 text-[#FAF7F5] rounded-full px-4 py-2 flex items-center gap-3 shadow-[0_14px_34px_rgba(0,0,0,0.55)] max-w-[94vw]">
      <Scale className="w-4 h-4 text-[#FB923C] shrink-0" />
      <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
        {compareList.length} {label} selected
      </span>
      <button
        type="button"
        onClick={onOpenCompare}
        className="px-4 py-1.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition"
      >
        Compare Now
      </button>
      <button
        type="button"
        onClick={onClearCompare}
        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F5] text-xs font-semibold cursor-pointer transition"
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#181513] w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-white/15 flex flex-col overflow-hidden my-auto text-[#FAF7F5]"
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-[#14110F]">
          <div>
            <h2 className="text-lg font-extrabold text-[#FAF7F5]">
              Compare {compareList.length} {isHostel ? 'Hostels & PGs' : 'Study Libraries'}
            </h2>
            <p className="text-xs text-[#A8A29E] mt-0.5">
              Compare rent/fee, distance, live availability, and facilities side by side
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F5] flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto bg-[#0F0D0C]">
          {loading ? (
            <div className="h-44 rounded-2xl bg-[#181513] border border-white/10 animate-pulse" />
          ) : (
            <div className="overflow-x-auto bg-[#181513] rounded-2xl border border-white/10">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#1C1917] text-[#FB923C]">
                    <th className="p-3.5 border-b border-r border-white/10 font-bold w-36">
                      Feature
                    </th>
                    {compareList.map((s) => (
                      <th
                        key={s.id}
                        className="p-3.5 border-b border-r last:border-r-0 border-white/10 font-bold text-[#FAF7F5] min-w-[180px]"
                      >
                        {s.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08]">
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Distance
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 font-bold text-[#FAF7F5] border-r last:border-r-0 border-white/10 tabular-nums">
                        {formatDistance(s.distanceMeters) || 'Nearby'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Starting {isHostel ? 'Rent' : 'Fee'}
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 font-extrabold text-[#FB923C] border-r last:border-r-0 border-white/10 tabular-nums">
                        {s.priceText || 'See Prices'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Live Availability
                    </td>
                    {compareList.map((s) => {
                      const col = extractColumnData(s);
                      return (
                        <td key={s.id} className="p-3.5 border-r last:border-r-0 border-white/10">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                            {col.availability}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      AC / Cooling
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-[#D6D3D1] border-r last:border-r-0 border-white/10">
                        {extractColumnData(s).cooling}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Wi-Fi
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-[#D6D3D1] border-r last:border-r-0 border-white/10">
                        {extractColumnData(s).wifi}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      {isHostel ? 'Gate Timing' : 'Open Hours'}
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-[#D6D3D1] border-r last:border-r-0 border-white/10">
                        {extractColumnData(s).timing}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Key Facilities
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 text-[#D6D3D1] border-r last:border-r-0 border-white/10">
                        {extractColumnData(s).highlights}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-[#A8A29E] bg-[#14110F] border-r border-white/10">
                      Action
                    </td>
                    {compareList.map((s) => (
                      <td key={s.id} className="p-3.5 border-r last:border-r-0 border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onViewShop(s);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs font-extrabold cursor-pointer transition"
                        >
                          View Full Details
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

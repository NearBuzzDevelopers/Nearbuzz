import { CATEGORY_EMOJI, CATEGORY_LABELS, formatTimeAgo } from '../../utils/constants';
import { isHighPriorityReport } from './adminConstants';

/**
 * Tab 1 — Student Reports Queue with status filter pills, search, priority highlights,
 * Inspect Shop trigger, Resolve / Dismiss / Reopen, and Suspend Shop escalation.
 */
export default function ReportsQueueTab({
  reports,
  shopsById,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchChange,
  onInspectShop,
  onUpdateStatus,
  onOpenSuspend,
}) {
  const openCountByShop = reports.reduce((acc, rep) => {
    if (rep.status === 'OPEN') {
      acc[rep.businessId] = (acc[rep.businessId] || 0) + 1;
    }
    return acc;
  }, {});

  const counts = {
    OPEN: reports.filter((r) => r.status === 'OPEN').length,
    RESOLVED: reports.filter((r) => r.status === 'RESOLVED').length,
    DISMISSED: reports.filter((r) => r.status === 'DISMISSED').length,
    ALL: reports.length,
  };

  const q = searchQuery.trim().toLowerCase();
  const filtered = reports.filter((rep) => {
    const matchStatus = statusFilter === 'ALL' || rep.status === statusFilter;
    if (!matchStatus) return false;
    if (!q) return true;
    const shop = shopsById[rep.businessId];
    return (
      rep.businessName?.toLowerCase().includes(q) ||
      shop?.address?.toLowerCase().includes(q) ||
      rep.reason?.toLowerCase().includes(q) ||
      rep.description?.toLowerCase().includes(q) ||
      rep.reporterName?.toLowerCase().includes(q) ||
      rep.reporterEmail?.toLowerCase().includes(q)
    );
  });

  const filterTabs = [
    { key: 'OPEN', label: `Open (${counts.OPEN})` },
    { key: 'RESOLVED', label: `Resolved (${counts.RESOLVED})` },
    { key: 'DISMISSED', label: `Dismissed (${counts.DISMISSED})` },
    { key: 'ALL', label: `All (${counts.ALL})` },
  ];

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            const activeCls = active
              ? tab.key === 'OPEN'
                ? 'bg-red-600 border-red-600 text-white'
                : 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900';
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusFilterChange(tab.key)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer ${activeCls}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="🔍 Search shop, reason, or student..."
          className="w-full sm:w-80 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
        />
      </div>

      {/* Report Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-12 px-6 text-center text-slate-600">
          <div className="text-3xl mb-2">✅</div>
          <strong className="text-base text-slate-900 block">No reports in this queue</strong>
          <p className="text-xs text-slate-500 mt-1">
            Try switching status filter pills or clearing your search box.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((rep) => {
            const shop = shopsById[rep.businessId];
            const openCount = openCountByShop[rep.businessId] || 1;
            const highPriority = isHighPriorityReport(rep, openCount);
            const catCode = shop?.category;
            const catIcon = CATEGORY_EMOJI[catCode] || '🏪';
            const catLabel = CATEGORY_LABELS[catCode] || catCode || 'Campus Shop';
            const shopStatus = shop?.verificationStatus || rep.businessVerificationStatus;

            return (
              <article
                key={rep.id}
                className={`bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3 ${
                  highPriority ? 'border-l-[5px] border-l-red-600' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {highPriority && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-red-600 text-white">
                        🔥 High Priority{openCount > 1 ? ` · ${openCount} Reports` : ''}
                      </span>
                    )}
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {rep.reason}
                    </span>
                    {rep.status === 'OPEN' && (
                      <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                        ● Open
                      </span>
                    )}
                    {rep.status === 'RESOLVED' && (
                      <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ✓ Resolved
                      </span>
                    )}
                    {rep.status === 'DISMISSED' && (
                      <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        Dismissed
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    🕒 {formatTimeAgo(rep.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {rep.businessName}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {catIcon} {catLabel}
                  </span>
                  {shopStatus === 'SUSPENDED' ? (
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                      Shop Suspended
                    </span>
                  ) : shopStatus === 'VERIFIED' ? (
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Pending
                    </span>
                  )}
                </div>

                {rep.description && (
                  <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                    &ldquo;{rep.description}&rdquo;
                  </p>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
                  <span>
                    👤 Reported by: <strong className="text-slate-700">{rep.reporterName}</strong> (
                    {rep.reporterEmail})
                  </span>
                  {shop?.address && <span>📍 {shop.address}</span>}
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onInspectShop(rep.businessId)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    🔍 Inspect Shop
                  </button>

                  {rep.status === 'OPEN' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rep.id, 'RESOLVED')}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                      >
                        ✓ Mark Resolved
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rep.id, 'DISMISSED')}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        Dismiss
                      </button>
                      {shopStatus !== 'SUSPENDED' && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenSuspend({
                              shopId: rep.businessId,
                              shopName: rep.businessName,
                              reportId: rep.id,
                            })
                          }
                          className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer"
                        >
                          🚫 Suspend Shop
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(rep.id, 'OPEN')}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      ↺ Reopen Report
                    </button>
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

import { CATEGORY_EMOJI, CATEGORY_LABELS } from '../../utils/constants';
import { ADMIN_CATEGORY_KEYS, getCategoryDisplay, hasValidGps } from './adminConstants';

function renderStatusBadge(status) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        ✓ Verified
      </span>
    );
  }
  if (status === 'PENDING') {
    return (
      <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
        ⏳ Pending Verification
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
      🚫 Suspended
    </span>
  );
}

function renderGpsBadge(shop) {
  return hasValidGps(shop) ? (
    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
      📍 GPS Locked
    </span>
  ) : (
    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
      ⚠️ Needs Check
    </span>
  );
}

/**
 * Tab 2 — All Shops & Verification with status + category pills, search,
 * desktop moderation table, responsive mobile cards, Inspect, Verify, Suspend / Reinstate.
 */
export default function ShopsVerificationTab({
  shops,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  searchQuery,
  onSearchChange,
  onInspectShop,
  onVerifyShop,
  onReinstateShop,
  onOpenSuspend,
}) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = shops.filter((s) => {
    const matchStatus = statusFilter === 'ALL' || s.verificationStatus === statusFilter;
    const matchCategory = categoryFilter === 'ALL' || s.category === categoryFilter;
    if (!matchStatus || !matchCategory) return false;
    if (!q) return true;
    return (
      s.name?.toLowerCase().includes(q) ||
      s.ownerName?.toLowerCase().includes(q) ||
      s.address?.toLowerCase().includes(q)
    );
  });

  const statusTabs = [
    { key: 'ALL', label: 'All' },
    { key: 'PENDING', label: 'Pending Verification' },
    { key: 'VERIFIED', label: 'Verified' },
    { key: 'SUSPENDED', label: 'Suspended' },
  ];

  function renderShopActions(shop) {
    return (
      <>
        <button
          type="button"
          onClick={() => onInspectShop(shop.id)}
          className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
        >
          Inspect
        </button>
        {shop.verificationStatus === 'PENDING' && (
          <button
            type="button"
            onClick={() => onVerifyShop(shop)}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            ✓ Verify
          </button>
        )}
        {shop.verificationStatus === 'SUSPENDED' ? (
          <button
            type="button"
            onClick={() => onReinstateShop(shop)}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            ↺ Reinstate
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onOpenSuspend({ shopId: shop.id, shopName: shop.name, reportId: null })
            }
            className="min-h-[36px] px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer"
          >
            Suspend
          </button>
        )}
      </>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {statusTabs.map((st) => {
              const active = statusFilter === st.key;
              const cls = active
                ? st.key === 'SUSPENDED'
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900';
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => onStatusFilterChange(st.key)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer ${cls}`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="🔍 Search shop name, owner, or street..."
            className="w-full sm:w-80 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          {ADMIN_CATEGORY_KEYS.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryFilterChange(cat)}
                className={`min-h-[36px] px-3.5 py-1 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900'
                }`}
              >
                {getCategoryDisplay(cat)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table or Empty */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-12 px-6 text-center text-slate-600">
          <div className="text-3xl mb-2">🏪</div>
          <strong className="text-base text-slate-900 block">No shops match these filters</strong>
          <p className="text-xs text-slate-500 mt-1">
            Try selecting &ldquo;All Categories&rdquo; or clearing your search.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                  <th className="px-4 py-3.5">Shop &amp; Address</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Owner &amp; Phone</th>
                  <th className="px-4 py-3.5">GPS Pin</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-extrabold text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5 max-w-xs truncate">
                        {s.address}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
                        {CATEGORY_EMOJI[s.category] || '🏪'}{' '}
                        {CATEGORY_LABELS[s.category] || s.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-800">{s.ownerName || 'Owner'}</div>
                      <div className="text-xs text-slate-500">{s.phone || s.whatsapp || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">{renderGpsBadge(s)}</td>
                    <td className="px-4 py-3.5">{renderStatusBadge(s.verificationStatus)}</td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">{renderShopActions(s)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden p-3 space-y-3">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {CATEGORY_EMOJI[s.category] || '🏪'}{' '}
                    {CATEGORY_LABELS[s.category] || s.category}
                  </span>
                  {renderStatusBadge(s.verificationStatus)}
                </div>
                <div>
                  <div className="font-extrabold text-base text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">📍 {s.address}</div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    👤 {s.ownerName || 'Owner'} · {s.phone || s.whatsapp || '—'}
                  </span>
                  {renderGpsBadge(s)}
                </div>
                <div className="flex flex-wrap gap-2 pt-2.5 border-t border-slate-100">
                  {renderShopActions(s)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

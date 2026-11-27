import { getInitials } from './adminConstants';

const ROLE_OPTIONS = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'VENDOR', label: 'Shop Owner' },
  { value: 'ADMIN', label: 'Admin' },
];

function getAvatarTone(role) {
  if (role === 'ADMIN') return 'bg-red-700';
  if (role === 'VENDOR') return 'bg-emerald-800';
  return 'bg-slate-900';
}

function formatJoinedDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

/**
 * Tab 3 — User & Role Management with role & status filters, search,
 * live role selector (STUDENT / VENDOR / ADMIN), and account suspend/restore.
 */
export default function UsersManagementTab({
  users,
  shops,
  reports,
  currentAdminEmail,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchChange,
  onChangeUserRole,
  onToggleUserStatus,
}) {
  const shopByOwnerId = shops.reduce((acc, s) => {
    if (s.ownerId) acc[s.ownerId] = s;
    return acc;
  }, {});

  const reportCountByReporter = reports.reduce((acc, r) => {
    if (r.reporterId) acc[r.reporterId] = (acc[r.reporterId] || 0) + 1;
    return acc;
  }, {});

  function getActivityText(user) {
    const owned = shopByOwnerId[user.id];
    if (owned) {
      return owned.verificationStatus === 'VERIFIED'
        ? `Owns: ${owned.name}`
        : `Owns: ${owned.name} (${owned.verificationStatus})`;
    }
    const repCount = reportCountByReporter[user.id] || 0;
    if (user.role === 'ADMIN') return 'Platform Moderator';
    if (repCount > 0) return `Submitted ${repCount} report${repCount > 1 ? 's' : ''}`;
    return user.role === 'VENDOR' ? 'Vendor account (no shop yet)' : 'Student member';
  }

  const q = searchQuery.trim().toLowerCase();
  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
    if (!matchRole || !matchStatus) return false;
    if (!q) return true;
    const activity = getActivityText(u).toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      activity.includes(q)
    );
  });

  const roleTabs = [
    { key: 'ALL', label: 'All Roles' },
    { key: 'STUDENT', label: 'Students' },
    { key: 'VENDOR', label: 'Shop Owners' },
    { key: 'ADMIN', label: 'Admins' },
  ];

  const statusTabs = [
    { key: 'ALL', label: 'Status: All' },
    { key: 'ACTIVE', label: 'Status: Active' },
    { key: 'SUSPENDED', label: 'Status: Suspended' },
  ];

  function renderRoleSelect(u) {
    const isSelf = u.email?.toLowerCase() === currentAdminEmail?.toLowerCase();
    return (
      <select
        aria-label={`Change role for ${u.name}`}
        value={u.role}
        disabled={isSelf}
        title={isSelf ? 'You cannot change your own signed-in role' : 'Switch user role'}
        onChange={(e) => onChangeUserRole(u, e.target.value)}
        className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:outline-none focus:border-slate-900 disabled:opacity-60 cursor-pointer"
      >
        {ROLE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  function renderStatusButton(u, fullLabel = false) {
    const isSelf = u.email?.toLowerCase() === currentAdminEmail?.toLowerCase();
    if (u.status === 'ACTIVE') {
      return (
        <button
          type="button"
          disabled={isSelf}
          onClick={() => onToggleUserStatus(u, 'SUSPENDED')}
          title={isSelf ? 'Cannot suspend your own active admin account' : 'Suspend user'}
          className="min-h-[36px] px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 disabled:opacity-50 cursor-pointer"
        >
          {fullLabel ? 'Suspend Account' : 'Suspend'}
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onToggleUserStatus(u, 'ACTIVE')}
        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
      >
        {fullLabel ? 'Restore Account' : 'Restore'}
      </button>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {roleTabs.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => onRoleFilterChange(r.key)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  roleFilter === r.key
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="🔍 Search user name, email, or shop..."
            className="w-full sm:w-80 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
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
                className={`min-h-[36px] px-3.5 py-1 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer ${cls}`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table / Empty */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-12 px-6 text-center text-slate-600">
          <div className="text-3xl mb-2">👥</div>
          <strong className="text-base text-slate-900 block">No users match these filters</strong>
          <p className="text-xs text-slate-500 mt-1">
            Try resetting role/status pills or clearing your search.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Activity &amp; Ownership</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5 text-right">Account Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl text-white text-xs font-extrabold flex items-center justify-center shrink-0 ${getAvatarTone(
                            u.role
                          )}`}
                        >
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-900">{u.name || 'Unnamed'}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {getActivityText(u)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-500 whitespace-nowrap">
                      {formatJoinedDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      {u.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                          ● Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                          🚫 Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">{renderRoleSelect(u)}</td>
                    <td className="px-4 py-3.5 text-right">{renderStatusButton(u, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden p-3 space-y-3">
            {filtered.map((u) => (
              <div
                key={u.id}
                className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl text-white text-xs font-extrabold flex items-center justify-center shrink-0 ${getAvatarTone(
                        u.role
                      )}`}
                    >
                      {getInitials(u.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-slate-900 truncate">
                        {u.name || 'Unnamed'}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{u.email}</div>
                    </div>
                  </div>
                  {u.status === 'ACTIVE' ? (
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 shrink-0">
                      Suspended
                    </span>
                  )}
                </div>

                <div className="text-xs font-semibold text-slate-600">
                  {getActivityText(u)} · Joined {formatJoinedDate(u.createdAt)}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                  {renderRoleSelect(u)}
                  {renderStatusButton(u, true)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

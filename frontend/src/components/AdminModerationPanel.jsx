import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatTimeAgo } from '../utils/constants';
import AuditLogDrawer from './admin/AuditLogDrawer';
import BroadcastModal from './admin/BroadcastModal';
import ReportsQueueTab from './admin/ReportsQueueTab';
import ShopInspectorDrawer from './admin/ShopInspectorDrawer';
import ShopsVerificationTab from './admin/ShopsVerificationTab';
import SuspendShopModal from './admin/SuspendShopModal';
import UsersManagementTab from './admin/UsersManagementTab';

/**
 * AdminModerationPanel — Full NearBuzz Admin Control Center with Clean Slate & Red theme:
 *   - 5 clickable overview stat cards wired to live database counts
 *   - Active Campus Broadcast notice banner
 *   - 3 Segmented Tabs (Student Reports Queue, All Shops & Verification, User & Role Management)
 *   - Shop Inspector slide-over drawer, Suspend Shop modal, Moderation Audit Log drawer, Campus Broadcast modal
 */
export default function AdminModerationPanel() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'shops' | 'users'
  const [overview, setOverview] = useState(null);
  const [reports, setReports] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeBroadcast, setActiveBroadcast] = useState(null);

  // Tab 1 filters
  const [reportStatusFilter, setReportStatusFilter] = useState('OPEN');
  const [reportSearch, setReportSearch] = useState('');

  // Tab 2 filters
  const [shopStatusFilter, setShopStatusFilter] = useState('ALL');
  const [shopCategoryFilter, setShopCategoryFilter] = useState('ALL');
  const [shopSearch, setShopSearch] = useState('');

  // Tab 3 filters
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');

  // Drawers & Modals
  const [inspectingShopId, setInspectingShopId] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendSubmitting, setSuspendSubmitting] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastSubmitting, setBroadcastSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);

  function pushToast(message, tone = 'default') {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }

  const loadAllAdminData = useCallback(async () => {
    setError('');
    try {
      const [ovRes, repRes, bizRes, usrRes, logRes, bcRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/reports'),
        api.get('/admin/businesses'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
        api.get('/admin/broadcasts/active', { validateStatus: (s) => s === 200 || s === 204 }),
      ]);
      setOverview(ovRes.data);
      setReports(Array.isArray(repRes.data) ? repRes.data : []);
      setBusinesses(Array.isArray(bizRes.data) ? bizRes.data : []);
      setUsers(Array.isArray(usrRes.data) ? usrRes.data : []);
      setAuditLogs(Array.isArray(logRes.data) ? logRes.data : []);
      setActiveBroadcast(bcRes.status === 200 ? bcRes.data : null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load Admin Control Center data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setInspectingShopId(null);
        setSuspendTarget(null);
        setAuditOpen(false);
        setBroadcastOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const shopsById = useMemo(
    () =>
      businesses.reduce((acc, b) => {
        acc[b.id] = b;
        return acc;
      }, {}),
    [businesses]
  );

  const inspectingShop = inspectingShopId ? shopsById[inspectingShopId] || null : null;
  const inspectingOpenReports = inspectingShop
    ? reports.filter((r) => r.businessId === inspectingShop.id && r.status === 'OPEN').length
    : 0;

  // Report Actions
  async function handleUpdateReportStatus(reportId, status) {
    try {
      await api.patch(`/admin/reports/${reportId}`, { status, suspendBusiness: false });
      const label = status === 'RESOLVED' ? 'Resolved' : status === 'DISMISSED' ? 'Dismissed' : 'Reopened';
      pushToast(`Report marked as ${label}`, status === 'RESOLVED' ? 'emerald' : 'default');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not update report status.', 'red');
    }
  }

  // Shop Verification / Suspension
  async function handleVerifyShop(shop) {
    try {
      await api.patch(`/admin/businesses/${shop.id}/verification`, {
        verificationStatus: 'VERIFIED',
      });
      pushToast(`"${shop.name}" is now Verified!`, 'emerald');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not verify shop.', 'red');
    }
  }

  async function handleReinstateShop(shop) {
    try {
      await api.patch(`/admin/businesses/${shop.id}/verification`, {
        verificationStatus: 'VERIFIED',
      });
      pushToast(`"${shop.name}" reinstated & live again!`, 'emerald');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not reinstate shop.', 'red');
    }
  }

  async function handleConfirmSuspend(target, reason) {
    setSuspendSubmitting(true);
    try {
      if (target.reportId) {
        await api.patch(`/admin/reports/${target.reportId}`, {
          status: 'RESOLVED',
          suspendBusiness: true,
          reason,
        });
      } else {
        await api.patch(`/admin/businesses/${target.shopId}/verification`, {
          verificationStatus: 'SUSPENDED',
          reason,
        });
      }
      setSuspendTarget(null);
      pushToast(`Suspended "${target.shopName}"`, 'red');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not suspend shop.', 'red');
    } finally {
      setSuspendSubmitting(false);
    }
  }

  // User Role & Status
  async function handleChangeUserRole(targetUser, newRole) {
    try {
      await api.patch(`/admin/users/${targetUser.id}/role`, { role: newRole });
      const friendly =
        newRole === 'VENDOR' ? 'Shop Owner' : newRole === 'ADMIN' ? 'Admin' : 'Student';
      pushToast(`${targetUser.name} is now a ${friendly}`);
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not change user role.', 'red');
    }
  }

  async function handleToggleUserStatus(targetUser, nextStatus) {
    try {
      await api.patch(`/admin/users/${targetUser.id}/status`, { status: nextStatus });
      pushToast(
        nextStatus === 'SUSPENDED'
          ? `Suspended ${targetUser.name}`
          : `Restored ${targetUser.name}`,
        nextStatus === 'SUSPENDED' ? 'red' : 'emerald'
      );
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not update user status.', 'red');
    }
  }

  // Campus Broadcast
  async function handleSendBroadcast(payload) {
    setBroadcastSubmitting(true);
    try {
      await api.post('/admin/broadcasts', payload);
      setBroadcastOpen(false);
      pushToast(`Broadcast sent to ${payload.audience}!`, 'emerald');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not send campus broadcast.', 'red');
    } finally {
      setBroadcastSubmitting(false);
    }
  }

  async function handleDismissBroadcast() {
    if (!activeBroadcast?.id) return;
    try {
      await api.patch(`/admin/broadcasts/${activeBroadcast.id}/dismiss`);
      setActiveBroadcast(null);
      pushToast('Broadcast banner dismissed');
      await loadAllAdminData();
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not dismiss broadcast.', 'red');
    }
  }

  const openReportsCount = overview?.openReports ?? reports.filter((r) => r.status === 'OPEN').length;
  const totalShopsCount = overview?.totalBusinesses ?? businesses.length;
  const pendingShopsCount =
    overview?.pendingBusinesses ?? businesses.filter((b) => b.verificationStatus === 'PENDING').length;
  const verifiedShopsCount =
    overview?.verifiedBusinesses ?? businesses.filter((b) => b.verificationStatus === 'VERIFIED').length;
  const suspendedShopsCount =
    overview?.suspendedBusinesses ?? businesses.filter((b) => b.verificationStatus === 'SUSPENDED').length;
  const totalUsersCount = overview?.totalUsers ?? users.length;
  const studentCount = overview?.totalStudents ?? users.filter((u) => u.role === 'STUDENT').length;
  const vendorCount = overview?.totalVendors ?? users.filter((u) => u.role === 'VENDOR').length;

  return (
    <div className="space-y-5">
      {/* Control Center Sub-Header Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl px-4 sm:px-5 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%)' }}
          >
            NB
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              NearBuzz Moderation
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-red-50 text-red-700 border border-red-200">
              Admin Control Center
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBroadcastOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <span>📢</span>
            <span>Campus Broadcast</span>
          </button>

          <button
            type="button"
            onClick={() => setAuditOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-bold hover:border-slate-400 hover:bg-slate-50 inline-flex items-center gap-2 transition cursor-pointer"
          >
            <span>📋</span>
            <span>Moderation Log</span>
            <span className="bg-slate-900 text-white text-[11px] font-extrabold min-w-[20px] h-5 px-1.5 rounded-full inline-flex items-center justify-center">
              {auditLogs.length}
            </span>
          </button>

          <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
            <span>🛡️</span>
            <span>{user?.name || 'Admin'}</span>
          </div>
        </div>
      </section>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* 5 Live Interactive Overview Stat Cards */}
      <section
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
        aria-label="Platform overview statistics"
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab('reports');
            setReportStatusFilter('OPEN');
          }}
          className={`text-left rounded-2xl p-4 border transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${
            openReportsCount > 0
              ? 'bg-red-50 border-red-200 hover:border-red-500'
              : 'bg-white border-slate-200 hover:border-slate-400'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                openReportsCount > 0 ? 'text-red-700' : 'text-slate-600'
              }`}
            >
              Open Reports
            </span>
            <span>🚨</span>
          </div>
          <div
            className={`text-3xl font-extrabold tracking-tight mt-1 ${
              openReportsCount > 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {openReportsCount}
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            {openReportsCount > 0 ? 'Needs review now' : 'All clear!'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('shops');
            setShopStatusFilter('ALL');
          }}
          className="text-left rounded-2xl p-4 bg-white border border-slate-200 hover:border-slate-400 transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Total Shops
            </span>
            <span>🏪</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            {totalShopsCount}
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            {pendingShopsCount} pending review
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('shops');
            setShopStatusFilter('VERIFIED');
          }}
          className="text-left rounded-2xl p-4 bg-white border border-emerald-200 hover:border-emerald-400 transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Verified Shops
            </span>
            <span>✓</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-emerald-700 mt-1">
            {verifiedShopsCount}
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Live on Student Map</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('shops');
            setShopStatusFilter('SUSPENDED');
          }}
          className="text-left rounded-2xl p-4 bg-white border border-amber-200 hover:border-amber-400 transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Suspended
            </span>
            <span>⏸️</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-amber-700 mt-1">
            {suspendedShopsCount}
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Hidden from students</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className="text-left rounded-2xl p-4 bg-white border border-slate-200 hover:border-slate-400 transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer col-span-2 md:col-span-1"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Total Users
            </span>
            <span>👥</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            {totalUsersCount}
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-1">
            {studentCount} Students · {vendorCount} Owners
          </div>
        </button>
      </section>

      {/* Active Campus Broadcast Banner */}
      {activeBroadcast && (
        <section
          aria-live="polite"
          className={`bg-slate-900 text-white rounded-2xl p-4 flex items-start justify-between gap-3 shadow-sm border-l-[5px] ${
            activeBroadcast.priority === 'Urgent' ? 'border-l-red-500' : 'border-l-emerald-500'
          }`}
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                  activeBroadcast.priority === 'Urgent'
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {activeBroadcast.priority === 'Urgent'
                  ? '🚨 Urgent Broadcast'
                  : '📢 Active Broadcast'}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                Sent to {activeBroadcast.audience} · {activeBroadcast.campus} ·{' '}
                {formatTimeAgo(activeBroadcast.createdAt)}
              </span>
            </div>
            <div className="font-bold text-sm sm:text-base">{activeBroadcast.title}</div>
            <div className="text-xs sm:text-sm text-slate-200">{activeBroadcast.message}</div>
          </div>

          <button
            type="button"
            onClick={handleDismissBroadcast}
            aria-label="Dismiss broadcast"
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white font-extrabold flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </section>
      )}

      {/* 3 Main Segmented Tabs */}
      <nav
        aria-label="Moderation console tabs"
        className="bg-white border border-slate-200 rounded-2xl p-1.5 flex gap-1.5 overflow-x-auto shadow-xs"
      >
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`flex-1 min-w-max min-h-[48px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'reports'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <span>🚨</span>
          <span>Student Reports Queue</span>
          {openReportsCount > 0 && (
            <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-600 text-white text-[11px] font-extrabold inline-flex items-center justify-center">
              {openReportsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('shops')}
          className={`flex-1 min-w-max min-h-[48px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'shops'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <span>🏪</span>
          <span>All Shops &amp; Verification</span>
          {pendingShopsCount > 0 && (
            <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-amber-500 text-white text-[11px] font-extrabold inline-flex items-center justify-center">
              {pendingShopsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex-1 min-w-max min-h-[48px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'users'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <span>👥</span>
          <span>User &amp; Role Management</span>
        </button>
      </nav>

      {/* Active Tab Content */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading Admin Control Center...
        </div>
      ) : (
        <>
          {activeTab === 'reports' && (
            <ReportsQueueTab
              reports={reports}
              shopsById={shopsById}
              statusFilter={reportStatusFilter}
              onStatusFilterChange={setReportStatusFilter}
              searchQuery={reportSearch}
              onSearchChange={setReportSearch}
              onInspectShop={(id) => setInspectingShopId(id)}
              onUpdateStatus={handleUpdateReportStatus}
              onOpenSuspend={(target) => setSuspendTarget(target)}
            />
          )}

          {activeTab === 'shops' && (
            <ShopsVerificationTab
              shops={businesses}
              statusFilter={shopStatusFilter}
              onStatusFilterChange={setShopStatusFilter}
              categoryFilter={shopCategoryFilter}
              onCategoryFilterChange={setShopCategoryFilter}
              searchQuery={shopSearch}
              onSearchChange={setShopSearch}
              onInspectShop={(id) => setInspectingShopId(id)}
              onVerifyShop={handleVerifyShop}
              onReinstateShop={handleReinstateShop}
              onOpenSuspend={(target) => setSuspendTarget(target)}
            />
          )}

          {activeTab === 'users' && (
            <UsersManagementTab
              users={users}
              shops={businesses}
              reports={reports}
              currentAdminEmail={user?.email}
              roleFilter={userRoleFilter}
              onRoleFilterChange={setUserRoleFilter}
              statusFilter={userStatusFilter}
              onStatusFilterChange={setUserStatusFilter}
              searchQuery={userSearch}
              onSearchChange={setUserSearch}
              onChangeUserRole={handleChangeUserRole}
              onToggleUserStatus={handleToggleUserStatus}
            />
          )}
        </>
      )}

      {/* Drawers & Modals */}
      <ShopInspectorDrawer
        shop={inspectingShop}
        allShops={businesses}
        openReportsCount={inspectingOpenReports}
        onClose={() => setInspectingShopId(null)}
        onVerify={handleVerifyShop}
        onReinstate={handleReinstateShop}
        onOpenSuspend={(shop) =>
          setSuspendTarget({ shopId: shop.id, shopName: shop.name, reportId: null })
        }
      />

      <AuditLogDrawer
        open={auditOpen}
        logs={auditLogs}
        onClose={() => setAuditOpen(false)}
      />

      <SuspendShopModal
        key={suspendTarget ? `${suspendTarget.shopId}-${suspendTarget.reportId || 'direct'}` : 'closed'}
        target={suspendTarget}
        submitting={suspendSubmitting}
        onClose={() => setSuspendTarget(null)}
        onConfirm={handleConfirmSuspend}
      />

      <BroadcastModal
        key={broadcastOpen ? 'open' : 'closed'}
        open={broadcastOpen}
        submitting={broadcastSubmitting}
        onClose={() => setBroadcastOpen(false)}
        onSubmit={handleSendBroadcast}
        onValidationError={(msg) => pushToast(msg, 'red')}
      />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 w-[92%] max-w-md pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto px-4 py-3 rounded-xl text-xs font-bold text-white shadow-xl flex items-center gap-2 ${
                t.tone === 'red'
                  ? 'bg-red-700'
                  : t.tone === 'emerald'
                  ? 'bg-emerald-700'
                  : 'bg-slate-900'
              }`}
            >
              <span>{t.tone === 'red' ? '🚫' : t.tone === 'emerald' ? '✓' : 'ℹ️'}</span>
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

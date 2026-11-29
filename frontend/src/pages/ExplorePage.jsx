import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { getBusinessType } from '../utils/constants';
import StudentNavbar from '../components/student/StudentNavbar';
import StudentDiscoverView from '../components/student/StudentDiscoverView';
import StudentUpdatesView from '../components/student/StudentUpdatesView';
import StudentSavedView from '../components/student/StudentSavedView';
import StudentShopDetailModal from '../components/student/StudentShopDetailModal';
import StudentCompareModal, {
  FloatingCompareBar,
} from '../components/student/StudentCompareModal';
import ReportIssueModal from '../components/student/ReportIssueModal';

/**
 * ExplorePage — Unified 3-tab Student Discovery & Campus Radar Portal
 * (Discover Grid/Map, Live Updates Feed, and Saved Bookmarks & Following Speed-Dial).
 */
export default function ExplorePage({ initialTab = 'discover' }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { coords, locating, detectGps, selectPreset } = useLocationContext();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [toast, setToast] = useState(null);

  // Discover state
  const [radius, setRadius] = useState(2000);
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [loadingDiscover, setLoadingDiscover] = useState(true);
  const [discoverError, setDiscoverError] = useState('');

  // Bookmarks, Follows & Updates state
  const [savedBookmarks, setSavedBookmarks] = useState([]);
  const [followedIds, setFollowedIds] = useState(() => new Set());
  const [allUpdates, setAllUpdates] = useState([]);
  const [followingUpdates, setFollowingUpdates] = useState([]);
  const [updatesFilter, setUpdatesFilter] = useState('following');
  const [loadingUpdates, setLoadingUpdates] = useState(false);
  const [unreadUpdates, setUnreadUpdates] = useState(0);

  // Modals & Compare state
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailShop, setDetailShop] = useState(null);
  const [reportShop, setReportShop] = useState(null);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ message, variant });
    window.clearTimeout(window.__studentToastTimer);
    window.__studentToastTimer = window.setTimeout(() => setToast(null), 3000);
  }, []);

  // Load Nearby or All Open Shops
  const fetchNearby = useCallback(async () => {
    setLoadingDiscover(true);
    setDiscoverError('');
    try {
      const params = { lat: coords.lat, lng: coords.lng };
      if (category) params.category = category;
      const endpoint = radius === 0 ? '/businesses' : '/businesses/nearby';
      if (radius !== 0) params.radius = radius;
      const res = await api.get(endpoint, { params });
      setBusinesses(res.data || []);
    } catch (err) {
      setDiscoverError(
        err.response?.data?.message || 'Unable to load nearby services.'
      );
    } finally {
      setLoadingDiscover(false);
    }
  }, [coords.lat, coords.lng, radius, category]);

  useEffect(() => {
    if (!aiResult) {
      fetchNearby();
    }
  }, [fetchNearby, aiResult]);

  // Load Student Personal Data (Bookmarks, Follows, Updates Feed)
  const loadStudentPersonalData = useCallback(async () => {
    setLoadingUpdates(true);
    try {
      const publicFeedPromise = api.get('/updates/feed', { params: { limit: 30 } });
      if (!user) {
        const feedRes = await publicFeedPromise;
        setAllUpdates(feedRes.data || []);
        setFollowingUpdates([]);
        setSavedBookmarks([]);
        setFollowedIds(new Set());
        setUnreadUpdates(0);
        setUpdatesFilter('all');
        return;
      }

      const [feedRes, followingFeedRes, followsRes, bookmarksRes] =
        await Promise.all([
          publicFeedPromise,
          api.get('/updates/following', { params: { limit: 30 } }).catch(() => ({ data: [] })),
          api.get('/follows/my').catch(() => ({ data: [] })),
          api.get('/bookmarks/my').catch(() => ({ data: [] })),
        ]);

      const feedList = feedRes.data || [];
      const followingList = followingFeedRes.data || [];
      const followsList = followsRes.data || [];
      const bookmarksList = bookmarksRes.data || [];

      setAllUpdates(feedList);
      setFollowingUpdates(followingList);
      setFollowedIds(new Set(followsList.map((f) => f.businessId)));
      setSavedBookmarks(bookmarksList);
      setUnreadUpdates(followingList.length);
    } catch {
      // Keep UI functional even if optional feeds fail
    } finally {
      setLoadingUpdates(false);
    }
  }, [user]);

  useEffect(() => {
    loadStudentPersonalData();
  }, [loadStudentPersonalData]);

  // ESC closes active modals
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setReportShop(null);
        setCompareOpen(false);
        setDetailShop(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  async function runSmartSearch(queryText) {
    const trimmed = String(queryText || '').trim();
    if (!trimmed) {
      setAiResult(null);
      return;
    }
    setLoadingDiscover(true);
    setDiscoverError('');
    try {
      const res = await api.get('/ai/search', {
        params: { query: trimmed, lat: coords.lat, lng: coords.lng },
      });
      setAiResult(res.data);
    } catch (err) {
      setDiscoverError(
        err.response?.data?.message || 'Search failed. Please try again.'
      );
    } finally {
      setLoadingDiscover(false);
    }
  }

  function clearSearch() {
    setSearchQuery('');
    setAiResult(null);
  }

  function handleSelectTab(tabId) {
    setActiveTab(tabId);
    if (tabId === 'updates' && unreadUpdates > 0) {
      setUnreadUpdates(0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Save / Bookmark toggle persisted to PostgreSQL
  async function handleToggleSave(shop) {
    if (!user) {
      showToast('Please sign in to save places', 'info');
      navigate('/login', { state: { from: '/' } });
      return;
    }
    const currentlySaved = savedIds.has(shop.id);
    try {
      if (currentlySaved) {
        await api.delete(`/businesses/${shop.id}/bookmark`);
        setSavedBookmarks((prev) => prev.filter((b) => b.businessId !== shop.id));
        showToast(`Removed ${shop.name} from Saved`, 'info');
      } else {
        await api.post(`/businesses/${shop.id}/bookmark`);
        const res = await api.get('/bookmarks/my');
        setSavedBookmarks(res.data || []);
        showToast(`Saved ${shop.name} for quick access`, 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update bookmark', 'error');
    }
  }

  // Follow for Updates toggle persisted to PostgreSQL
  async function handleToggleFollow(shop) {
    if (!user) {
      showToast('Please sign in to follow vendors for updates', 'info');
      navigate('/login', { state: { from: '/' } });
      return;
    }
    const currentlyFollowing = followedIds.has(shop.id);
    try {
      if (currentlyFollowing) {
        await api.delete(`/businesses/${shop.id}/follow`);
        setFollowedIds((prev) => {
          const next = new Set(prev);
          next.delete(shop.id);
          return next;
        });
        showToast(`Turned off updates from ${shop.name}`, 'info');
      } else {
        await api.post(`/businesses/${shop.id}/follow`);
        setFollowedIds((prev) => new Set(prev).add(shop.id));
        showToast(`Following ${shop.name} — live updates enabled!`, 'success');
      }
      const followingFeedRes = await api
        .get('/updates/following', { params: { limit: 30 } })
        .catch(() => ({ data: [] }));
      setFollowingUpdates(followingFeedRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update follow status', 'error');
    }
  }

  // Compare selection (Hostels with Hostels, Libraries with Libraries, max 3)
  function handleToggleCompare(shop) {
    setCompareIds((prev) => {
      if (prev.includes(shop.id)) {
        return prev.filter((id) => id !== shop.id);
      }
      if (prev.length > 0) {
        const first = businessesById[prev[0]];
        if (first && getBusinessType(first) !== getBusinessType(shop)) {
          showToast('Started new comparison for this category', 'info');
          return [shop.id];
        }
        if (prev.length >= 3) {
          showToast('You can compare up to 3 places at once', 'info');
          return prev;
        }
      }
      return [...prev, shop.id];
    });
  }

  const savedIds = useMemo(
    () => new Set(savedBookmarks.map((b) => b.businessId)),
    [savedBookmarks]
  );

  const visibleDiscoverBusinesses = useMemo(() => {
    if (aiResult) {
      return (aiResult.matches || []).map((m) => m.business);
    }
    return businesses;
  }, [aiResult, businesses]);

  const businessesById = useMemo(() => {
    const map = {};
    businesses.forEach((b) => {
      map[b.id] = b;
    });
    visibleDiscoverBusinesses.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [businesses, visibleDiscoverBusinesses]);

  const compareList = useMemo(
    () => compareIds.map((id) => businessesById[id]).filter(Boolean),
    [compareIds, businessesById]
  );

  const displayedUpdates =
    updatesFilter === 'following' ? followingUpdates : allUpdates;

  return (
    <div className="min-h-screen bg-copper-noir text-[#FAF7F5] flex flex-col">
      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[80] px-4 py-3 rounded-2xl shadow-2xl border text-xs sm:text-sm font-bold ${
            toast.variant === 'error'
              ? 'bg-red-950/95 border-red-500/40 text-red-200'
              : toast.variant === 'info'
              ? 'bg-[#1C1917]/95 border-white/15 text-[#FAF7F5]'
              : 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Sticky Top + Mobile Bottom Student Navigation */}
      <StudentNavbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        unreadUpdatesCount={unreadUpdates}
        savedCount={savedBookmarks.length}
      />

      {/* Vendor Quick-Jump Banner */}
      {user?.role === 'VENDOR' && (
        <div className="bg-emerald-950/80 border-b border-emerald-500/25 text-emerald-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-7 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-medium">
              Signed in as a <strong className="font-bold text-white">Shop Owner</strong> — manage your rooms, daily menus, stock &amp; timings anytime.
            </p>
            <Link
              to="/vendor"
              className="px-3.5 py-1.5 rounded-full bg-emerald-400 text-[#052019] text-xs font-extrabold hover:bg-emerald-300 transition shrink-0"
            >
              Open My Shop Portal →
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'discover' && (
          <StudentDiscoverView
            coords={coords}
            locating={locating}
            onDetectGps={detectGps}
            onSelectPreset={selectPreset}
            radius={radius}
            onChangeRadius={setRadius}
            category={category}
            onChangeCategory={setCategory}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            onRunSearch={runSmartSearch}
            onClearSearch={clearSearch}
            aiSummaryIntent={aiResult?.parsedIntent || null}
            businesses={visibleDiscoverBusinesses}
            loading={loadingDiscover}
            error={discoverError}
            savedIds={savedIds}
            followedIds={followedIds}
            compareIds={compareIds}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            onOpenDetail={(shop) => setDetailShop(shop)}
          />
        )}

        {activeTab === 'updates' && (
          <StudentUpdatesView
            updates={displayedUpdates}
            allUpdatesCount={allUpdates.length}
            followingFilter={updatesFilter}
            onChangeFilter={setUpdatesFilter}
            followedIds={followedIds}
            businessesById={businessesById}
            loading={loadingUpdates}
            user={user}
            onToggleFollow={handleToggleFollow}
            onOpenDetail={(shop) => setDetailShop(shop)}
            onGoToLogin={() => navigate('/login', { state: { from: '/feed' } })}
          />
        )}

        {activeTab === 'saved' && (
          <StudentSavedView
            savedBookmarks={savedBookmarks}
            followedIds={followedIds}
            businessesById={businessesById}
            user={user}
            onToggleSave={handleToggleSave}
            onToggleFollow={handleToggleFollow}
            onOpenDetail={(shop) => setDetailShop(shop)}
            onExplore={() => handleSelectTab('discover')}
            onGoToLogin={() => navigate('/login', { state: { from: '/dashboard' } })}
          />
        )}
      </main>

      {/* Floating Compare Bar (on Discover tab when >= 2 selected) */}
      {activeTab === 'discover' && (
        <FloatingCompareBar
          compareList={compareList}
          onOpenCompare={() => setCompareOpen(true)}
          onClearCompare={() => setCompareIds([])}
        />
      )}

      {/* Side-by-Side Compare Modal */}
      <StudentCompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        compareList={compareList}
        onViewShop={(shop) => setDetailShop(shop)}
      />

      {/* Business-Specific Shop Detail Modal */}
      <StudentShopDetailModal
        shopSummary={detailShop}
        open={Boolean(detailShop)}
        onClose={() => setDetailShop(null)}
        isSaved={detailShop ? savedIds.has(detailShop.id) : false}
        isFollowing={detailShop ? followedIds.has(detailShop.id) : false}
        onToggleSave={handleToggleSave}
        onToggleFollow={handleToggleFollow}
        onOpenReport={(shop) => setReportShop(shop)}
      />

      {/* Report Issue Modal */}
      <ReportIssueModal
        shop={reportShop}
        open={Boolean(reportShop)}
        onClose={() => setReportShop(null)}
        onReported={(msg) => showToast(msg, 'success')}
      />
    </div>
  );
}

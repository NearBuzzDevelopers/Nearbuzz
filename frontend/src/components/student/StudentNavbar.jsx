import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Sticky Indigo & Blue Student Navigation Bar + Mobile Bottom Nav matching the Campus Radar reference UI.
 * Provides 3 primary Student tabs: Discover, Updates (with unread badge), and Saved (with count badge).
 */
export default function StudentNavbar({
  activeTab,
  onSelectTab,
  unreadUpdatesCount = 0,
  savedCount = 0,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const tabs = [
    { id: 'discover', icon: '🔍', label: 'Discover' },
    { id: 'updates', icon: '🔔', label: 'Updates', badge: unreadUpdatesCount, badgeTone: 'unread' },
    { id: 'saved', icon: '🔖', label: 'Saved', badge: savedCount, badgeTone: 'saved' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[66px] flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#2563EB] text-white font-extrabold text-[15px] flex items-center justify-center shadow-sm shrink-0">
              NB
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[19px] font-extrabold tracking-tight text-[#0F172A]">
                NearBuzz
              </span>
              <span className="hidden sm:inline-block text-[11px] font-bold text-[#4F46E5] bg-[#EEF2FF] border border-[#C7D2FE] px-2.5 py-0.5 rounded-full">
                Campus Radar
              </span>
            </div>
          </button>

          {/* Desktop 3-Tab Switcher */}
          <nav
            aria-label="Main student navigation"
            className="hidden md:flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl"
          >
            {tabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#4F46E5] shadow-xs'
                      : 'text-slate-600 hover:text-[#4F46E5] hover:bg-white/60'
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                  {t.badge > 0 && (
                    <span
                      className={`text-[11px] font-extrabold min-w-[20px] h-5 px-1.5 rounded-full inline-flex items-center justify-center ${
                        t.badgeTone === 'unread'
                          ? 'bg-red-500 text-white'
                          : 'bg-[#EEF2FF] text-[#4F46E5]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right User / Auth Pill */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {user?.role === 'VENDOR' && (
              <Link
                to="/vendor"
                className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold hover:bg-emerald-100 transition"
              >
                🏪 My Shop
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold hover:bg-red-100 transition"
              >
                🛡️ Admin
              </Link>
            )}

            {user ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-xs font-bold">
                  <span>{user.role === 'STUDENT' ? '🎓' : '👤'}</span>
                  <span className="max-w-[110px] truncate">{user.name || 'Student'}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs sm:text-sm font-bold text-slate-600 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-bold shadow-xs transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom 3-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-3 px-2 py-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                active ? 'text-[#4F46E5] bg-[#EEF2FF]' : 'text-slate-500'
              }`}
            >
              <span className="text-lg leading-none">{t.icon}</span>
              <span>{t.label}</span>
              {t.badge > 0 && (
                <span
                  className={`absolute top-1 right-[calc(50%-22px)] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center ${
                    t.badgeTone === 'unread'
                      ? 'bg-red-500 text-white'
                      : 'bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}

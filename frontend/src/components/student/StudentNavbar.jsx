import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Compass,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ThemeToggle';

/**
 * Sticky Dark Espresso & Burnished Copper Student Navigation Bar + Mobile Bottom Dock.
 * Provides 3 primary Student tabs: Discover, Updates (with unread dot), and Saved.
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
    { id: 'discover', Icon: Compass, label: 'Discover' },
    {
      id: 'updates',
      Icon: Bell,
      label: 'Live Updates',
      badge: unreadUpdatesCount,
      badgeTone: 'unread',
    },
    {
      id: 'saved',
      Icon: Bookmark,
      label: 'Saved',
      badge: savedCount,
      badgeTone: 'saved',
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0F0D0C]/85 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 h-[74px] flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#F97316] to-[#EA580C] text-[#110F0E] font-extrabold text-[13px] flex items-center justify-center shadow-[0_4px_16px_rgba(249,115,22,0.3)] shrink-0 group-hover:scale-105 transition">
              NB
            </div>
            <span className="font-brand text-[20px] font-bold tracking-tight text-[#FAF7F5]">
              NearBuzz
            </span>
          </button>

          {/* Desktop 3-Tab Floating Pill Switcher */}
          <nav
            aria-label="Main student navigation"
            className="hidden md:flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-full"
          >
            {tabs.map((t) => {
              const active = activeTab === t.id;
              const IconComp = t.Icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTab(t.id)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-[#FAF7F5] text-[#110F0E] shadow-xs font-bold'
                      : 'text-[#A8A29E] hover:text-[#FAF7F5]'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" strokeWidth={2.1} />
                  <span>{t.label}</span>
                  {t.badge > 0 && (
                    <span
                      className={`text-[10.5px] font-extrabold min-w-[19px] h-[19px] px-1.5 rounded-full inline-flex items-center justify-center ${
                        t.badgeTone === 'unread'
                          ? 'bg-[#F97316] text-[#110F0E]'
                          : active
                          ? 'bg-[#110F0E]/10 text-[#110F0E]'
                          : 'bg-white/10 text-[#FB923C]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right User / Auth Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user?.role === 'VENDOR' && (
              <Link
                to="/vendor"
                className="px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-500/25 transition"
              >
                <Store className="w-3.5 h-3.5" />
                <span>My Shop</span>
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-500/25 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {!user && (
              <Link
                to="/login"
                className="hidden sm:inline-block text-[13px] font-semibold text-[#A8A29E] hover:text-[#FAF7F5] transition"
              >
                For Shop Owners
              </Link>
            )}

            {user ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[#FAF7F5] text-xs font-semibold">
                  {user.role === 'STUDENT' ? (
                    <GraduationCap className="w-3.5 h-3.5 text-[#FB923C]" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-[#FB923C]" />
                  )}
                  <span className="max-w-[110px] truncate">{user.name || 'Student'}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs sm:text-[13px] font-semibold text-[#A8A29E] hover:text-rose-400 px-2.5 py-1.5 rounded-full hover:bg-white/[0.05] inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 sm:px-5 py-2 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs sm:text-[13px] font-bold shadow-[0_6px_20px_rgba(249,115,22,0.28)] transition"
              >
                Student Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom 3-Tab Dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#14110F]/95 backdrop-blur-lg border-t border-white/10 grid grid-cols-3 px-2 py-1.5 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
      >
        {tabs.map((t) => {
          const active = activeTab === t.id;
          const IconComp = t.Icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition ${
                active ? 'text-[#FB923C] bg-white/[0.07]' : 'text-[#A8A29E]'
              }`}
            >
              <IconComp className="w-4 h-4" strokeWidth={2.1} />
              <span>{t.label}</span>
              {t.badge > 0 && (
                <span
                  className={`absolute top-1 right-[calc(50%-22px)] text-[10px] font-extrabold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center ${
                    t.badgeTone === 'unread'
                      ? 'bg-[#F97316] text-[#110F0E]'
                      : 'bg-white/15 text-[#FB923C]'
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

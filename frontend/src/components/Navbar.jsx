import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Compass,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

/**
 * Navbar — Unified Burnished Copper & Dark Espresso role-aware navigation bar.
 */
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `px-3.5 py-1.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition ${
      isActive
        ? 'bg-[#FAF7F5] text-[#110F0E] font-bold'
        : 'text-[#A8A29E] hover:text-[#FAF7F5] hover:bg-white/[0.06]'
    }`;

  const vendorLinkClass = ({ isActive }) =>
    `px-3.5 py-1.5 rounded-full text-[13px] font-bold inline-flex items-center gap-1.5 transition ${
      isActive
        ? 'bg-[#F97316] text-[#110F0E] shadow-[0_4px_14px_rgba(249,115,22,0.3)]'
        : 'bg-[#F97316]/15 text-[#FB923C] border border-[#F97316]/35 hover:bg-[#F97316]/25'
    }`;

  const roleBadge = {
    STUDENT: { cls: 'bg-[#F97316]/15 text-[#FB923C] border-[#F97316]/30', Icon: GraduationCap, label: 'Student' },
    VENDOR: { cls: 'bg-[#F97316]/15 text-[#FB923C] border-[#F97316]/30', Icon: Store, label: 'Vendor Studio' },
    ADMIN: { cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30', Icon: ShieldCheck, label: 'Admin' },
  };

  const activeRole = roleBadge[user?.role] || {
    cls: 'bg-white/10 text-[#FAF7F5] border-white/15',
    Icon: GraduationCap,
    label: user?.role || 'Member',
  };
  const RoleIcon = activeRole.Icon;

  return (
    <header className="sticky top-0 z-30 bg-[#0F0D0C]/85 backdrop-blur-md border-b border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-4 sm:px-7 h-[72px] flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#F97316] to-[#EA580C] text-[#110F0E] font-extrabold flex items-center justify-center text-[13px] shadow-[0_4px_16px_rgba(249,115,22,0.3)] group-hover:scale-105 transition">
            NB
          </span>
          <div className="flex items-center gap-2.5">
            <span className="font-brand text-[20px] font-bold text-[#FAF7F5] tracking-tight">
              NearBuzz
            </span>
            {user?.role === 'VENDOR' && (
              <span className="hidden sm:inline-block text-[11px] text-[#FB923C] bg-[#F97316]/15 border border-[#F97316]/30 px-2.5 py-0.5 rounded-full font-bold">
                Vendor Studio
              </span>
            )}
          </div>
        </Link>

        <nav className="hidden sm:flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-full">
          <NavLink to="/" end className={linkClass}>
            <Compass className="w-3.5 h-3.5" />
            <span>Discover</span>
          </NavLink>
          <NavLink to="/feed" className={linkClass}>
            <Bell className="w-3.5 h-3.5" />
            <span>Updates</span>
          </NavLink>

          {user?.role === 'VENDOR' && (
            <NavLink to="/vendor" className={vendorLinkClass}>
              <Store className="w-3.5 h-3.5" />
              <span>My Shop</span>
            </NavLink>
          )}
          {user?.role === 'STUDENT' && (
            <NavLink to="/dashboard" className={linkClass}>
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved</span>
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkClass}>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user ? (
            <>
              <div className="hidden md:flex items-center gap-2 text-xs text-[#FAF7F5] bg-white/[0.05] border border-white/10 px-3 py-1.5 rounded-full">
                <RoleIcon className="w-3.5 h-3.5 text-[#FB923C]" />
                <span className="font-semibold max-w-[120px] truncate">{user.name}</span>
                <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${activeRole.cls}`}>
                  {activeRole.label}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs sm:text-[13px] font-semibold text-[#A8A29E] hover:text-rose-400 transition px-3 py-1.5 rounded-full hover:bg-white/[0.05] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs sm:text-[13px] font-extrabold px-4 py-2 rounded-full transition shadow-[0_6px_20px_rgba(249,115,22,0.28)]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

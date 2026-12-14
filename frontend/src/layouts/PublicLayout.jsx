import {
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import NotificationBell from '../components/NotificationBell';
import { ROLE_LABELS } from '../constants/enums';
import { useAuth } from '../context/useAuth';

export default function PublicLayout({ children }) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-[8px] text-sm font-medium transition-colors ${
      isActive ? 'bg-[#E9F4EF] text-[#0E6648]' : 'text-[#434A46] hover:bg-[#F0F0EC] hover:text-[#141715]'
    }`;

  const portalLink =
    user?.role === 'ADMIN'
      ? { to: '/admin', label: 'Quản trị', icon: ShieldCheck }
      : user?.role === 'EMPLOYER'
        ? { to: '/employer', label: 'Nhà tuyển dụng', icon: LayoutDashboard }
        : { to: '/candidate/applications', label: 'Hồ sơ của tôi', icon: FileText };

  const avatarSrc = resolveAssetUrl(user?.avatarUrl);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
      <a
        href="#main-content"
        className="visually-hidden focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[8px] focus:bg-[#0E6648] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Chuyển đến nội dung chính
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-[#141715]">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#0E6648] text-white">
                <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="text-[17px] tracking-tight">
                HT<span className="text-[#0E6648]">TuyểnDụng</span>
              </span>
            </Link>

            <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
              <NavLink to="/jobs" className={navLinkClass}>
                Việc làm
              </NavLink>
              <NavLink to="/companies" className={navLinkClass}>
                Công ty
              </NavLink>
              {isAuthenticated && (
                <NavLink to={portalLink.to} className={navLinkClass}>
                  {portalLink.label}
                </NavLink>
              )}
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated ? (
              <>
                <NotificationBell />
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-expanded={menuOpen}
                    className="flex items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-sm hover:bg-[#F7F7F4] cursor-pointer"
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={user?.fullName || 'Avatar'}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E9F4EF] text-xs font-bold text-[#0E6648]">
                        {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    )}
                    <div className="text-left leading-tight">
                      <p className="max-w-[140px] truncate text-xs font-semibold text-[#141715]">
                        {user?.fullName}
                      </p>
                      <p className="text-[11px] text-[#59615D]">{ROLE_LABELS[user?.role]}</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                  </button>

                  {menuOpen && (
                    <div className="animate-fade-in absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white p-1.5 shadow-lg">
                      <Link
                        to={portalLink.to}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm text-[#141715] hover:bg-[#F0F0EC]"
                      >
                        <portalLink.icon className="h-4 w-4 text-[#0E6648]" aria-hidden="true" />
                        {portalLink.label}
                      </Link>
                      {user?.role === 'CANDIDATE' && (
                        <>
                          <Link
                            to="/candidate/cvs"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm text-[#141715] hover:bg-[#F0F0EC]"
                          >
                            <FileText className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                            Quản lý CV
                          </Link>
                          <Link
                            to="/candidate/saved-jobs"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm text-[#141715] hover:bg-[#F0F0EC]"
                          >
                            <Heart className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                            Việc làm đã lưu
                          </Link>
                        </>
                      )}
                      <Link
                        to="/account/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm text-[#141715] hover:bg-[#F0F0EC]"
                      >
                        <User className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                        Tài khoản cá nhân
                      </Link>
                      <Link
                        to="/notifications"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm text-[#141715] hover:bg-[#F0F0EC]"
                      >
                        <Bell className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                        Thông báo
                      </Link>
                      <div className="my-1 border-t border-[var(--color-border)]" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-[8px] border border-[#C5C8C4] bg-white px-4 py-2 text-sm font-semibold text-[#141715] hover:bg-[#F0F0EC]"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            {isAuthenticated && <NotificationBell />}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#141715] hover:bg-[#F0F0EC] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="animate-fade-in border-t border-[var(--color-border)] bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <Link
                to="/jobs"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                Việc làm
              </Link>
              <Link
                to="/companies"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Công ty
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to={portalLink.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm font-semibold text-[#0E6648] hover:bg-[#E9F4EF]"
                  >
                    <portalLink.icon className="h-4 w-4" aria-hidden="true" />
                    {portalLink.label}
                  </Link>
                  <Link
                    to="/account/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Tài khoản cá nhân
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[8px] border border-[#C5C8C4] py-2 text-center text-sm font-semibold text-[#141715]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[8px] bg-[#D95B26] py-2 text-center text-sm font-semibold text-white"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {children || <Outlet />}
      </main>

      <footer className="mt-14 border-t border-[var(--color-border)] bg-white py-8 text-sm text-[#434A46]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-[#141715]">
            HT Tuyển Dụng – Nền tảng kết nối việc làm
          </p>
          <div className="flex items-center gap-6">
            <Link to="/jobs" className="hover:text-[#0E6648]">
              Việc làm
            </Link>
            <Link to="/companies" className="hover:text-[#0E6648]">
              Công ty
            </Link>
            <Link to="/register" className="hover:text-[#0E6648]">
              Đăng ký
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

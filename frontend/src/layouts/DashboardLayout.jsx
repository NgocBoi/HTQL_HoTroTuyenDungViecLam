import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Heart,
  KeyRound,
  LayoutDashboard,
  ScrollText,
  Send,
  User,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import PublicLayout from './PublicLayout';

const SIDEBAR_MENUS = {
  CANDIDATE: [
    { to: '/candidate/applications', label: 'Hồ sơ đã ứng tuyển', icon: Send },
    { to: '/candidate/cvs', label: 'Quản lý CV', icon: FileText },
    { to: '/candidate/saved-jobs', label: 'Việc làm đã lưu', icon: Bookmark },
    { to: '/candidate/followed-companies', label: 'Công ty theo dõi', icon: Heart },
    { to: '/notifications', label: 'Thông báo', icon: Bell },
    { to: '/account/profile', label: 'Thông tin cá nhân', icon: User },
    { to: '/account/password', label: 'Đổi mật khẩu', icon: KeyRound },
  ],
  EMPLOYER: [
    { to: '/employer', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/employer/company', label: 'Thông tin công ty', icon: Building2 },
    { to: '/employer/jobs', label: 'Tin tuyển dụng', icon: Briefcase },
    { to: '/employer/applications', label: 'Hồ sơ ứng viên', icon: ClipboardList },
    { to: '/notifications', label: 'Thông báo', icon: Bell },
    { to: '/account/profile', label: 'Tài khoản cá nhân', icon: User },
    { to: '/account/password', label: 'Đổi mật khẩu', icon: KeyRound },
  ],
  ADMIN: [
    { to: '/admin', label: 'Thống kê hệ thống', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Quản lý người dùng', icon: Users },
    { to: '/admin/companies', label: 'Quản lý công ty', icon: Building2 },
    { to: '/admin/jobs', label: 'Quản lý tin tuyển dụng', icon: Briefcase },
    { to: '/admin/audit-logs', label: 'Nhật ký quản trị', icon: ScrollText },
    { to: '/notifications', label: 'Thông báo', icon: Bell },
    { to: '/account/profile', label: 'Tài khoản cá nhân', icon: User },
    { to: '/account/password', label: 'Đổi mật khẩu', icon: KeyRound },
  ],
};

export default function DashboardLayout({ role }) {
  const items = SIDEBAR_MENUS[role] || SIDEBAR_MENUS.CANDIDATE;

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
        <aside className="w-full shrink-0 lg:w-64">
          <nav
            aria-label="Menu chức năng"
            className="flex flex-row gap-1 overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-white p-1.5 lg:sticky lg:top-22 lg:flex-col"
          >
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#E9F4EF] font-semibold text-[#0E6648]'
                      : 'font-medium text-[#434A46] hover:bg-[#F0F0EC] hover:text-[#141715]'
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </PublicLayout>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Network,
  GraduationCap,
  Code2,
  Sun,
  Moon,
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  X,
  School,
  UserCheck,
  User as UserIcon,
  Settings,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { UserRole } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface TopNavbarProps {
  title?: string;
  onMenuToggle?: () => void;
  isSidebarOpen?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ title, onMenuToggle, isSidebarOpen }) => {
  const { user, logout, notificationMessage, clearNotification } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  React.useEffect(() => {
    if (notificationMessage) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [notificationMessage, clearNotification]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const roleColors: Record<string, 'purple' | 'primary' | 'success' | 'warning' | 'default'> = {
    UNIVERSITY_ADMIN: 'warning',
    COLLEGE: 'purple',
    DEPARTMENT_COORDINATOR: 'purple',
    ADMIN: 'purple',
    INSTRUCTOR: 'primary',
    STUDENT: 'success',
  };

  const formatRoleLabel = (r?: UserRole | string) => {
    if (r === 'UNIVERSITY_ADMIN') return 'University Admin';
    if (r === 'COLLEGE') return 'College Admin';
    if (r === 'DEPARTMENT_COORDINATOR' || r === 'ADMIN') return 'Dept. Co-ordinator';
    if (r === 'INSTRUCTOR') return 'Instructor';
    if (r === 'STUDENT') return 'Student';
    return r || 'User';
  };

  const getRoleIcon = (role?: UserRole | string, className = 'w-4 h-4') => {
    switch (role) {
      case 'UNIVERSITY_ADMIN':
        return <Building2 className={`${className} text-amber-500`} />;
      case 'COLLEGE':
        return <School className={`${className} text-indigo-500`} />;
      case 'DEPARTMENT_COORDINATOR':
      case 'ADMIN':
        return <Network className={`${className} text-purple-500`} />;
      case 'INSTRUCTOR':
        return <GraduationCap className={`${className} text-blue-500`} />;
      case 'STUDENT':
        return <Code2 className={`${className} text-emerald-500`} />;
      default:
        return <UserCheck className={`${className} text-[var(--text-muted)]`} />;
    }
  };

  const avatarSrc =
    user?.avatar ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || user?.email || 'User')}`;

  const getSettingsRoute = () => {
    if (user?.role === 'UNIVERSITY_ADMIN') return '/university/settings';
    if (user?.role === 'DEPARTMENT_COORDINATOR' || user?.role === 'ADMIN' || user?.role === 'COLLEGE') {
      return '/coordinator/settings';
    }
    if (user?.role === 'INSTRUCTOR') return '/instructor/settings';
    return '/student/settings';
  };

  const getProfileRoute = () => {
    if (user?.role === 'INSTRUCTOR') return '/instructor/profile';
    if (user?.role === 'STUDENT') return '/student/profile';
    return getSettingsRoute();
  };

  return (
    <>
      <header className="h-16 border-b border-[var(--border-default)] bg-[var(--bg-surface)] sticky top-0 z-30 px-3 sm:px-6 md:px-8 flex items-center justify-between transition-colors duration-200">
        {/* Left Title / Hamburger + Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onMenuToggle && (
            <button
              onClick={onMenuToggle}
              className="lg:hidden p-2 rounded-lg bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] hover:border-[var(--border-hover)] text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center min-w-[40px] min-h-[40px] shrink-0"
              aria-label={isSidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
              title={isSidebarOpen ? 'Close Navigation' : 'Open Navigation'}
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[var(--text-secondary)] min-w-0">
            <span className="text-[var(--text-muted)] hidden sm:inline">Portal</span>
            <span className="text-[var(--border-hover)] hidden sm:inline">/</span>
            <span className="text-[var(--text-primary)] font-semibold truncate max-w-[140px] sm:max-w-[260px] md:max-w-none">
              {title || 'Overview'}
            </span>
            {user?.collegeCode && (
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] text-[var(--text-muted)]">
                <School className="w-2.5 h-2.5" />
                {user.collegeCode}
              </span>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Active Role Badge */}
          {user && (
            <Badge
              variant={roleColors[user.role] || 'default'}
              size="sm"
              className="hidden sm:inline-flex px-2.5 py-1 items-center gap-1.5 font-medium"
            >
              {getRoleIcon(user.role, 'w-3.5 h-3.5')}
              <span>{formatRoleLabel(user.role)}</span>
            </Badge>
          )}

          {/* Global Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors cursor-pointer shrink-0"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Notifications Icon Button */}
          <button
            onClick={() => {
              if (user?.role === 'UNIVERSITY_ADMIN') navigate('/university/notifications');
              else if (
                user?.role === 'DEPARTMENT_COORDINATOR' ||
                user?.role === 'ADMIN' ||
                user?.role === 'COLLEGE'
              ) {
                navigate('/coordinator/notifications');
              } else if (user?.role === 'INSTRUCTOR') navigate('/instructor/notifications');
              else navigate('/student/notifications');
            }}
            className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors cursor-pointer shrink-0"
            title="Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>

          {/* User Profile Menu Dropdown */}
          <div className="relative pl-1.5 sm:pl-2 border-l border-[var(--border-default)]">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2 text-left cursor-pointer p-1 rounded-xl hover:bg-[var(--bg-surface-hover)] transition"
              title="User profile & account management"
            >
              <div className="relative shrink-0">
                <img
                  src={avatarSrc}
                  alt={user?.name || 'User'}
                  className="w-8 h-8 rounded-full object-cover border border-[var(--border-default)] bg-[var(--bg-surface-secondary)]"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-surface)]" />
              </div>
              <div className="hidden lg:block text-left text-xs">
                <p className="font-medium text-[var(--text-primary)] leading-tight truncate max-w-[120px]">
                  {user?.name || 'Account'}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] truncate max-w-[120px]">
                  {user?.collegeCode || user?.email || ''}
                </p>
              </div>
              <ChevronDown className="w-3 h-3 text-[var(--text-muted)] hidden lg:block" />
            </button>

            {profileMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-72 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl shadow-[var(--modal-shadow)] z-50 p-2.5 text-xs space-y-2">
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={avatarSrc}
                        alt={user?.name || 'User'}
                        className="w-10 h-10 rounded-full object-cover border border-[var(--border-default)] bg-[var(--bg-surface)]"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--text-primary)] truncate">{user?.name}</p>
                        <p className="text-[10px] text-[var(--text-muted)] truncate">{user?.email}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Badge variant={user ? roleColors[user.role] : 'default'} size="sm" className="text-[9px] px-1.5 py-0">
                            {formatRoleLabel(user?.role)}
                          </Badge>
                          {user?.collegeCode && (
                            <span className="text-[9px] font-mono px-1 rounded bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-muted)]">
                              {user.collegeCode}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate(getProfileRoute());
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer text-left"
                  >
                    <UserIcon className="w-4 h-4 text-[var(--text-muted)]" />
                    <span>Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate(getSettingsRoute());
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer text-left"
                  >
                    <Settings className="w-4 h-4 text-[var(--text-muted)]" />
                    <span>Settings</span>
                  </button>

                  <div className="border-t border-[var(--border-default)] my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 transition cursor-pointer text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Floating Notification Toast */}
      {notificationMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-emerald-500/30 text-[var(--text-primary)] shadow-lg animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <p className="text-xs font-medium">{notificationMessage}</p>
          <button
            onClick={clearNotification}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] ml-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
};

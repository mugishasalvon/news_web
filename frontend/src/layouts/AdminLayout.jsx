import { useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, ShieldAlert, LayoutDashboard, Newspaper, Users, User, Image, BarChart3, Settings, AlertTriangle, Link, Tag, FolderOpen, BookOpen, Film, Activity } from 'lucide-react';
import ConfirmationMessageCard from '../components/dashboard/ConfirmationMessageCard';

const AdminLayout = () => {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'Sign out failed');
    }
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard', roles: [] },
    { icon: LayoutDashboard, label: 'Homepage', href: '/admin/homepage', roles: [] },
    { icon: User, label: 'Profile', href: '/admin/profile', roles: [] },
    { icon: Newspaper, label: 'News', href: '/admin/news', roles: ['author:news', 'author:full'] },
    { icon: FolderOpen, label: 'Categories', href: '/admin/categories', roles: ['admin'] },
    { icon: BookOpen, label: 'Stories', href: '/admin/stories', roles: ['author:stories_episodes', 'author:full'] },
    { icon: Film, label: 'Episodes', href: '/admin/episodes', roles: ['author:stories_episodes', 'author:full'] },
    { icon: Users, label: 'Authors', href: '/admin/authors', roles: ['admin'] },
    { icon: Activity, label: 'Author Activity', href: '/admin/author-activity', roles: ['admin'] },
    { icon: Image, label: 'Media Library', href: '/admin/media', roles: [] },
    { icon: BarChart3, label: 'Analytics', href: '/admin/analytics', roles: ['admin'] },
    { icon: AlertTriangle, label: 'Breaking News', href: '/admin/breaking', roles: ['admin'] },
    { icon: ShieldAlert, label: 'Comments', href: '/admin/comments', roles: ['admin'] },
    { icon: Link, label: 'Advertisements', href: '/admin/ads', roles: ['admin'] },
    { icon: Tag, label: 'Tags', href: '/admin/tags', roles: ['admin'] },
    { icon: Settings, label: 'Settings', href: '/admin/settings', roles: [] },
  ];

  const visibleItems = sidebarItems.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    if (userType === 'admin') return true;
    if (userType === 'author') {
      if (item.roles.includes('author')) return true;
      if (item.roles.includes(`author:${user?.role}`)) return true;
    }
    return false;
  });

  return (
    <div className="flex h-screen bg-gray-50">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}
      <aside className={`${mobileMenuOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 flex-col bg-slate-900 text-white md:static md:flex`}>
        <div className="p-6">
          <RouterLink to="/" aria-label="INTEGO NEWS home" className="inline-flex rounded-md bg-slate-950 px-2 py-1">
            <img src="/intego-news-logo.png" alt="INTEGO NEWS" className="h-8 w-auto" />
          </RouterLink>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {visibleItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.href}
              end={item.href === '/admin/dashboard'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700">
          {logoutError && <p role="alert" className="mb-2 text-xs text-red-300">{logoutError}</p>}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-300 hover:bg-red-900/20 rounded-lg transition"
          >
            <LogOut className="h-5 w-5" /> Sign out
          </button>
          <p className="text-xs text-slate-400 mt-2">{user?.name}</p>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded p-2 text-slate-600 hover:bg-gray-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.email}</span>
            <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-800">Sign out</button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {location.pathname !== '/admin/dashboard' && (
            <div className="mb-6">
              <ConfirmationMessageCard />
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

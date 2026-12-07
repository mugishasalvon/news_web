import { useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, ShieldAlert, LayoutDashboard, Newspaper, Users, User, Image, BarChart3, Settings, AlertTriangle, Link, Tag, FolderOpen, BookOpen, Film } from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'Sign out failed');
    }
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
    { icon: LayoutDashboard, label: 'Homepage', href: '/admin/homepage' },
    { icon: User, label: 'Profile', href: '/admin/profile' },
    { icon: Newspaper, label: 'News', href: '/admin/news' },
    { icon: FolderOpen, label: 'Categories', href: '/admin/categories' },
    { icon: BookOpen, label: 'Stories', href: '/admin/stories' },
    { icon: Film, label: 'Episodes', href: '/admin/episodes' },
    { icon: Users, label: 'Authors', href: '/admin/authors' },
    { icon: Image, label: 'Media Library', href: '/admin/media' },
    { icon: BarChart3, label: 'Analytics', href: '/admin/analytics' },
    { icon: AlertTriangle, label: 'Breaking News', href: '/admin/breaking' },
    { icon: ShieldAlert, label: 'Comments', href: '/admin/comments' },
    { icon: Link, label: 'Advertisements', href: '/admin/ads' },
    { icon: Tag, label: 'Tags', href: '/admin/tags' },
    { icon: Settings, label: 'Settings', href: '/admin/settings' },
  ];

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
          {sidebarItems.map((item) => (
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
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

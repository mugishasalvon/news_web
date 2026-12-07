import { useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthorAuth } from '../context/AuthorAuthContext';
import { LogOut, Menu, X, LayoutDashboard, Newspaper, User } from 'lucide-react';

const AuthorLayout = () => {
  const { author, logout } = useAuthorAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/author/login', { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'Sign out failed');
    }
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/author/dashboard' },
    { icon: Newspaper, label: 'My News', href: '/author/news' },
    { icon: User, label: 'Profile', href: '/author/profile' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close author navigation"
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
              end={item.href === '/author/dashboard'}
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
          <p className="text-xs text-slate-400 mt-2">{author?.name}</p>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close author navigation' : 'Open author navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded p-2 text-slate-600 hover:bg-gray-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="text-lg font-semibold">Author Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{author?.email}</span>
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

export default AuthorLayout;

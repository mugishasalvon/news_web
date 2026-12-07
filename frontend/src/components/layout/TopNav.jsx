import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Search, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const TopNav = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { dark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-gray-200 dark:border-slate-700">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-8">
          <Link to="/" aria-label="INTEGO NEWS home" className="flex shrink-0 items-center rounded-md bg-slate-950 dark:bg-slate-900 px-2 py-1">
            <img src="/intego-news-logo.png" alt="INTEGO NEWS" className="h-8 w-auto md:h-9" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">Home</Link>
            <Link to="/articles" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">Articles</Link>
            <Link to="/stories" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">Stories</Link>
            <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">About Us</Link>
            <Link to="/contact" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">Contact Us</Link>
            <Link to="/trending" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">Trending</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm rounded-full border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 transition" onClick={toggleTheme}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="text-slate-600 dark:text-slate-300">{dark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
        {menuOpen && (
          <nav className="grid grid-cols-2 gap-2 border-t border-gray-200 dark:border-slate-700 px-4 py-3 text-sm font-medium md:hidden bg-white dark:bg-slate-950">
            <Link to="/" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">Home</Link>
            <Link to="/articles" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">Articles</Link>
            <Link to="/stories" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">Stories</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">About Us</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">Contact Us</Link>
            <Link to="/trending" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">Trending</Link>
          </nav>
        )}
    </header>
  );
};

export default TopNav;

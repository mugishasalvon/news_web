import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Search, Sun, Moon, Globe, ChevronDown } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

const languageLabels = { en: 'English', fr: 'Français', rw: 'Kinyarwanda' };

const TopNav = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { dark, toggleTheme } = useTheme();
  const { lang, t, changeLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-gray-200 dark:border-slate-700">
      <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-4 lg:gap-8">
          <Link to="/" aria-label="INTEGO NEWS home" className="flex shrink-0 items-center rounded-md bg-slate-950 dark:bg-slate-900 px-2 py-1">
            <img src="/intego-news-logo.png" alt="INTEGO NEWS" className="h-8 w-auto md:h-9" />
          </Link>
          <nav className="hidden min-w-0 md:flex items-center gap-4 lg:gap-6 text-sm font-medium">
            <Link to="/" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('home')}</Link>
            <Link to="/articles" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('articles')}</Link>
            <Link to="/stories" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('stories')}</Link>
            <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('aboutUs')}</Link>
            <Link to="/contact" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('contactUs')}</Link>
            <Link to="/trending" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 transition">{t('trending')}</Link>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm rounded-full border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 transition" onClick={toggleTheme}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="text-slate-600 dark:text-slate-300">{dark ? t('light') : t('dark')}</span>
          </button>
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm rounded-full border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
              aria-label="Select language"
              aria-expanded={langOpen}
            >
              <Globe className="h-4 w-4" />
              <span className="text-slate-600 dark:text-slate-300">{languageLabels[lang]}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 py-1 z-50">
                {['en', 'fr', 'rw'].map((code) => (
                  <button
                    key={code}
                    onClick={() => { changeLanguage(code); setLangOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition ${lang === code ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400' : 'text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                  >
                    <span>{languageLabels[code]}</span>
                    {lang === code && <span className="ml-auto text-xs font-medium">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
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
            <Link to="/" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('home')}</Link>
            <Link to="/articles" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('articles')}</Link>
            <Link to="/stories" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('stories')}</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('aboutUs')}</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('contactUs')}</Link>
            <Link to="/trending" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800">{t('trending')}</Link>
          </nav>
        )}
    </header>
  );
};

export default TopNav;

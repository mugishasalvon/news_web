import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import api from '../../services/api';

const CategoryNav = () => {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    api.get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load categories'));
  }, []);

  const visibleCategories = categories.slice(0, 10);
  const moreCategories = categories.slice(10);

  return (
    <nav aria-label="News categories" className="sticky top-20 z-20 border-b border-gray-200 dark:border-slate-700 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm shadow-sm dark:shadow-none">
      <div className="max-w-7xl mx-auto min-w-0 px-4 py-2">
        {error && <p role="alert" className="py-2 text-sm text-red-600">{error}</p>}
        <div className="horizontal-scroll flex min-w-0 snap-x snap-mandatory items-center gap-x-4 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          <Link
            to="/stories"
            aria-current={location.pathname === '/stories' ? 'page' : undefined}
            className={`whitespace-nowrap px-2 py-2 text-sm font-medium border-b-2 transition ${
              location.pathname === '/stories'
                ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400'
            }`}
          >
            Stories
          </Link>
          {visibleCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              aria-current={location.pathname === `/category/${cat.slug}` ? 'page' : undefined}
              className={`whitespace-nowrap px-2 py-2 text-sm font-medium border-b-2 transition ${
                location.pathname === `/category/${cat.slug}`
                  ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                  : 'border-transparent text-gray-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400'
              }`}
            >
              {cat.name}
            </Link>
          ))}
          {moreCategories.length > 0 && (
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded px-2 py-2 text-sm font-medium text-gray-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400">
                More categories
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </summary>
              <div className="absolute right-0 left-auto top-full z-30 mt-1 grid w-[min(90vw,36rem)] grid-cols-2 gap-1 rounded-xl border border-gray-200 bg-white p-3 shadow-lg sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-900">
                {moreCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    aria-current={location.pathname === `/category/${cat.slug}` ? 'page' : undefined}
                    onClick={(event) => {
                      const dropdown = event.currentTarget.closest('details');
                      if (dropdown) dropdown.open = false;
                    }}
                    className={`rounded px-3 py-2 text-sm transition hover:bg-gray-100 dark:hover:bg-slate-800 ${
                      location.pathname === `/category/${cat.slug}`
                        ? 'font-semibold text-brand-600 dark:text-brand-400'
                        : 'text-gray-700 dark:text-slate-200'
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
    </nav>
  );
};

export default CategoryNav;

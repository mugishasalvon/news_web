import { useEffect, useState } from 'react';
import api from '../../services/api';
import NewsGrid from '../../components/news/NewsGrid';

const ArticlesPage = () => {
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/news', { params: { page, limit: 12 } })
      .then((res) => {
        if (!active) return;
        setArticles(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Failed to load articles');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Articles</h1>
      {error && <p role="alert" className="mb-6 text-sm text-red-600">{error}</p>}
      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
      ) : articles.length ? (
        <NewsGrid articles={articles} />
      ) : !error ? (
        <p className="py-12 text-center text-gray-500">No published articles yet.</p>
      ) : null}
      {!loading && totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded border px-4 py-2 text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded border px-4 py-2 text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ArticlesPage;

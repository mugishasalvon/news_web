import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const ManageNews = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const [optionError, setOptionError] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    category_id: '',
    author_id: '',
    from_date: '',
    to_date: '',
    sort: 'updated',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmAction, setConfirmAction] = useState('delete');
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/categories/admin'), api.get('/authors/admin')])
      .then(([categoryResponse, authorResponse]) => {
        if (!active) return;
        setCategories(categoryResponse.data.data || []);
        setAuthors(authorResponse.data.data || []);
      })
      .catch((err) => {
        if (active) setOptionError(err.response?.data?.message || 'Failed to load filter options');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/news/admin', {
      params: { page, limit: 20, status, ...filters },
    })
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
  }, [page, status, filters, refreshKey]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const handleDelete = (article) => {
    setError('');
    setConfirmTarget(article);
    setConfirmAction('delete');
    setConfirmOpen(true);
  };

  const handleTransition = (article, action) => {
    setError('');
    setConfirmTarget(article);
    setConfirmAction(action);
    setConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    setConfirming(true);
    try {
      if (confirmAction === 'delete') {
        await api.delete(`/news/${confirmTarget.id}`);
      } else {
        await api.patch(`/news/admin/${confirmTarget.id}/${confirmAction}`);
      }
      setRefreshKey((current) => current + 1);
      setMessage(`${confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1)} completed`);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${confirmAction} article`);
    } finally {
      setConfirmOpen(false);
      setConfirmTarget(null);
      setConfirming(false);
    }
  };

  if (loading && articles.length === 0) {
    return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Manage News</h1>
        <Link to="/admin/news/create" className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700">
          Create Article
        </Link>
      </div>
      {(error || optionError) && (
        <p role="alert" className="text-sm text-red-600">{error || optionError}</p>
      )}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="search"
          aria-label="Search articles"
          placeholder="Search title, subtitle, or slug"
          value={filters.q}
          onChange={(event) => updateFilter('q', event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1); }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">All articles</option>
          <option value="draft">Drafts</option>
          <option value="published">Published</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
          <option value="deleted">Recycle bin</option>
        </select>
        <select
          aria-label="Filter by category"
          value={filters.category_id}
          onChange={(event) => updateFilter('category_id', event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <select
          aria-label="Filter by author"
          value={filters.author_id}
          onChange={(event) => updateFilter('author_id', event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All authors</option>
          {authors.map((author) => <option key={author.id} value={author.id}>{author.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-xs text-gray-600">
          From
          <input
            type="date"
            aria-label="Publication date from"
            value={filters.from_date}
            onChange={(event) => updateFilter('from_date', event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2 py-2 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-600">
          To
          <input
            type="date"
            aria-label="Publication date to"
            value={filters.to_date}
            onChange={(event) => updateFilter('to_date', event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2 py-2 text-sm"
          />
        </label>
        <select
          aria-label="Sort articles"
          value={filters.sort}
          onChange={(event) => updateFilter('sort', event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="updated">Recently updated</option>
          <option value="newest">Newest created</option>
          <option value="oldest">Oldest created</option>
          <option value="title_asc">Title A–Z</option>
          <option value="title_desc">Title Z–A</option>
          <option value="popular">Most read</option>
          <option value="published">Recently published</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[780px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Author</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Reads</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
              <tr key={article.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3">
                  {article.status === 'deleted' ? (
                    <span className="font-medium text-gray-500">{article.title}</span>
                  ) : (
                    <Link to={`/admin/news/edit/${article.id}`} className="font-medium text-slate-900 hover:text-brand-600">
                      {article.title}
                    </Link>
                  )}
                  {article.published_at && (
                    <p className="mt-1 text-xs text-gray-500">{new Date(article.published_at).toLocaleDateString()}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{article.category_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{article.author_name}</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">{article.status}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{article.read_count}</td>
                <td className="space-x-3 px-4 py-3 text-right">
                  {article.status === 'deleted' ? (
                    <button onClick={() => handleTransition(article, 'restore')} className="text-sm font-medium text-green-700 hover:text-green-900">
                      Restore
                    </button>
                  ) : (
                    <>
                      {article.status === 'published' ? (
                        <>
                          <Link to={`/article/${article.slug}`} target="_blank" rel="noreferrer" className="text-sm text-brand-700 hover:text-brand-900">
                            Preview
                          </Link>
                          <button onClick={() => handleTransition(article, 'archive')} className="text-sm text-gray-600 hover:text-gray-900">
                            Archive
                          </button>
                        </>
                      ) : (
                        <button onClick={() => handleTransition(article, 'publish')} className="text-sm text-green-700 hover:text-green-900">
                          Publish
                        </button>
                      )}
                      <button onClick={() => handleDelete(article)} className="text-sm text-red-600 hover:text-red-800">
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {articles.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">No articles found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => current - 1)}
          className="rounded border px-3 py-2 text-sm disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
        <button
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((current) => current + 1)}
          className="rounded border px-3 py-2 text-sm disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {confirmOpen && confirmTarget && (
        <ConfirmDialog
          open={confirmOpen}
          title={confirmAction === 'delete' ? 'Delete article' : `${confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1)} article`}
          message={confirmAction === 'delete' ? `Are you sure you want to move "${confirmTarget.title}" to the recycle bin?` : `Are you sure you want to ${confirmAction} "${confirmTarget.title}"?`}
          confirmLabel={confirmAction === 'delete' ? 'Move to recycle bin' : confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1)}
          onConfirm={handleConfirmAction}
          onClose={() => { setConfirmOpen(false); setConfirmTarget(null); }}
          loading={confirming}
        />
      )}
    </div>
  );
};

export default ManageNews;
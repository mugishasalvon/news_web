import { useState, useEffect } from 'react';
import api from '../../services/api';

const Comments = () => {
  const [comments, setComments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get('/comments/admin', { params: { status: filter, q: query, page, limit: 20 } })
      .then((res) => {
        setComments(res.data.data || []);
        setPagination({ total: res.data.total || 0, totalPages: res.data.totalPages || 1 });
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load comments'))
      .finally(() => setLoading(false));
  }, [filter, query, page]);

  const handleStatus = async (id, status) => {
    setError('');
    try {
      const response = await api.put(`/comments/${id}/status`, { status });
      if (filter === 'all' || status === filter) {
        setComments((current) => current.map((comment) => comment.id === id ? response.data.data : comment));
      } else {
        setComments((current) => current.filter((comment) => comment.id !== id));
        setPagination((current) => ({
          total: Math.max(current.total - 1, 0),
          totalPages: Math.max(Math.ceil(Math.max(current.total - 1, 0) / 20), 1),
        }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this comment?')) return;
    setError('');
    try {
      await api.delete(`/comments/${id}`);
      setComments((current) => current.filter((comment) => comment.id !== id));
      setPagination((current) => ({
        total: Math.max(current.total - 1, 0),
        totalPages: Math.max(Math.ceil(Math.max(current.total - 1, 0) / 20), 1),
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Comments</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
        {['pending', 'approved', 'rejected', 'spam', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => { setFilter(s); setPage(1); }}
            className={`px-4 py-1.5 text-sm rounded-lg transition ${filter === s ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setPage(1); }}
          placeholder="Search name, email, or comment"
          aria-label="Search comments"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:max-w-sm"
        />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Content</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(comments || []).map((c) => (
              <tr key={c.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-gray-700">{c.guest_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-xs">{c.content}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${c.status === 'approved' ? 'bg-green-100 text-green-700' : c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {c.status !== 'approved' && <button onClick={() => handleStatus(c.id, 'approved')} className="text-sm text-green-600 hover:text-green-800 mr-2">Approve</button>}
                  {c.status !== 'rejected' && <button onClick={() => handleStatus(c.id, 'rejected')} className="text-sm text-red-600 hover:text-red-800 mr-2">Reject</button>}
                  {c.status !== 'spam' && <button onClick={() => handleStatus(c.id, 'spam')} className="text-sm text-orange-600 hover:text-orange-800 mr-2">Mark spam</button>}
                  <button onClick={() => handleDelete(c.id)} className="text-sm text-gray-600 hover:text-gray-800">Delete</button>
                </td>
              </tr>
            ))}
            {!comments.length && (
              <tr><td colSpan="4" className="px-4 py-6 text-center text-sm text-gray-500">No comments match this filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{pagination.total} comments</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            Previous
          </button>
          <span>Page {page} of {pagination.totalPages}</span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Comments;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const emptyForm = {
  news_id: '', title: '', is_active: true, sort_order: 0, priority: 0, starts_at: '', expires_at: '',
};

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const parsedValue = typeof value === 'string' && !/[zZ]|[+-]\d{2}:\d{2}$/.test(value)
    ? `${value.replace(' ', 'T')}Z`
    : value;
  const date = new Date(parsedValue);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const toSqlDateTime = (value) => (value ? new Date(value).toISOString().slice(0, 19).replace('T', ' ') : null);

const BreakingNews = () => {
  const [breaking, setBreaking] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/breaking'),
      api.get('/news/admin', { params: { status: 'published', limit: 100 } }),
    ])
      .then(([breakingRes, newsRes]) => {
        setBreaking(breakingRes.data.data || []);
        setArticles(newsRes.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load breaking news'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        news_id: Number(form.news_id),
        sort_order: Number(form.sort_order),
        priority: Number(form.priority),
        starts_at: toSqlDateTime(form.starts_at),
        expires_at: toSqlDateTime(form.expires_at),
      };
      if (editingId) {
        await api.put(`/admin/breaking/${editingId}`, payload);
      } else {
        await api.post('/admin/breaking', payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      const res = await api.get('/admin/breaking');
      setBreaking(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Create failed');
    }
  };

  const handleToggle = async (id, active) => {
    setError('');
    try {
      const res = await api.put(`/admin/breaking/${id}`, { is_active: !Boolean(Number(active)) });
      setBreaking((current) => current.map((b) => b.id === id ? res.data.data : b));
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove breaking news?')) return;
    setError('');
    try {
      await api.delete(`/admin/breaking/${id}`);
      setBreaking((current) => current.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  const availableArticles = articles.filter(
    (article) => !breaking.some((item) => String(item.news_id) === String(article.id) && item.id !== editingId)
  );

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      news_id: String(item.news_id),
      title: item.title,
      is_active: Boolean(Number(item.is_active)),
      sort_order: item.sort_order,
      priority: item.priority || 0,
      starts_at: toDateTimeLocal(item.starts_at),
      expires_at: toDateTimeLocal(item.expires_at),
    });
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Breaking News</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        {editingId && (
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-brand-700">Editing breaking news</p>
            <button type="button" onClick={cancelEdit} className="text-sm text-gray-500 underline">Cancel</button>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <select
            required
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            value={form.news_id}
            onChange={(e) => {
              const article = availableArticles.find((item) => String(item.id) === e.target.value);
              setForm((current) => ({
                ...current,
                news_id: e.target.value,
                title: article?.title || '',
              }));
            }}
          >
            <option value="">Select article</option>
            {availableArticles.map((article) => <option key={article.id} value={article.id}>{article.title}</option>)}
          </select>
          <input required maxLength={255} className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" placeholder="Ticker title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <label className="text-sm text-gray-600">
            Display order
            <input type="number" min="0" max="100000" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
          </label>
          <label className="text-sm text-gray-600">
            Priority
            <input type="number" min="0" max="255" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
          </label>
          <label className="text-sm text-gray-600">
            Starts at
            <input type="datetime-local" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          </label>
          <label className="text-sm text-gray-600">
            Expires at
            <input type="datetime-local" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Active
          </label>
          <button type="submit" disabled={!availableArticles.length && !editingId} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
            {editingId ? 'Save Breaking News' : 'Add Breaking'}
          </button>
        </div>
        {!availableArticles.length && <p className="text-sm text-gray-500">No published articles are available to add.</p>}
      </form>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Priority / Order</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Schedule</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Active</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(breaking || []).map((b) => (
              <tr key={b.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-gray-700">
                  <Link to={`/article/${b.slug}`} className="text-brand-600 hover:underline">{b.title}</Link>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{b.priority || 0} / {b.sort_order}</td>
                <td className="px-4 py-3 text-xs text-gray-600">
                  {b.starts_at ? new Date(b.starts_at).toLocaleString() : 'Now'}
                  {' – '}
                  {b.expires_at ? new Date(b.expires_at).toLocaleString() : 'No expiry'}
                </td>
                <td className="px-4 py-3 text-sm">
                  <button onClick={() => handleToggle(b.id, b.is_active)} className={`px-2 py-1 rounded text-xs font-medium ${b.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {b.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleEdit(b)} className="mr-3 text-sm text-brand-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(b.id)} className="text-sm text-red-600 hover:text-red-800">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BreakingNews;

import { useState, useEffect } from 'react';
import api from '../../services/api';

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', slug: '' });
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    api.get('/tags')
      .then((res) => setTags(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load tags'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let tag;
      if (editingId) {
        const res = await api.put(`/tags/${editingId}`, form);
        tag = res.data.data;
        setTags((current) => current.map((item) => item.id === editingId ? tag : item));
      } else {
        const res = await api.post('/tags', form);
        tag = res.data.data;
        setTags((current) => [...current, tag].sort((a, b) => a.name.localeCompare(b.name)));
      }
      setForm({ name: '', slug: '' });
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleEdit = (tag) => {
    setForm({ name: tag.name, slug: tag.slug });
    setEditingId(tag.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this tag?')) return;
    try {
      await api.delete(`/tags/${id}`);
      setTags((current) => current.filter((t) => t.id !== id));
      if (editingId === id) setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Tags</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        {editingId && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-brand-600 font-medium">Editing tag</span>
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', slug: '' }); }}
              className="text-xs text-gray-500 hover:text-gray-800 underline"
            >
              Cancel
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            placeholder="Tag name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            placeholder="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition">
            {editingId ? 'Update Tag' : 'Add Tag'}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Slug</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(tags || []).map((t) => (
              <tr key={t.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-gray-700">{t.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{t.slug}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleEdit(t)} className="text-sm text-brand-600 hover:text-brand-800 mr-2">Edit</button>
                  <button onClick={() => handleDelete(t.id)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
            {(tags?.length || 0) === 0 && (
              <tr><td colSpan="3" className="px-4 py-3 text-gray-400 text-center">No tags found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Tags;

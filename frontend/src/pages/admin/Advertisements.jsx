import { useState, useEffect } from 'react';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';

const emptyForm = {
  title: '', image_url: '', link_url: '', position: 'sidebar', is_active: true, starts_at: '', ends_at: '',
};

const positions = [
  ['homepage_top', 'Homepage top'],
  ['homepage_sidebar', 'Homepage sidebar'],
  ['between_cards', 'Between article cards'],
  ['article_sidebar', 'Article sidebar'],
  ['article_content', 'Article content'],
  ['footer', 'Footer'],
  ['sidebar', 'Sidebar'],
  ['header', 'Header'],
  ['inline', 'Inline'],
];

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

const Advertisements = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/ads/admin')
      .then((res) => setAds(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load advertisements'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const payload = {
        ...form,
        starts_at: toSqlDateTime(form.starts_at),
        ends_at: toSqlDateTime(form.ends_at),
      };
      const res = editingId
        ? await api.put(`/admin/ads/admin/${editingId}`, payload)
        : await api.post('/admin/ads', payload);
      setAds((current) => editingId
        ? current.map((ad) => ad.id === editingId ? res.data.data : ad)
        : [res.data.data, ...current]);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleEdit = (ad) => {
    setEditingId(ad.id);
    setForm({
      title: ad.title || '',
      image_url: ad.image_url || '',
      link_url: ad.link_url || '',
      position: ad.position,
      is_active: Boolean(Number(ad.is_active)),
      starts_at: toDateTimeLocal(ad.starts_at),
      ends_at: toDateTimeLocal(ad.ends_at),
    });
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const handleToggle = async (ad) => {
    setError('');
    try {
      const res = await api.put(`/admin/ads/admin/${ad.id}`, { is_active: !Boolean(Number(ad.is_active)) });
      setAds((current) => current.map((item) => item.id === ad.id ? res.data.data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this ad?')) return;
    setError('');
    try {
      await api.delete(`/admin/ads/admin/${id}`);
      setAds((current) => current.filter((ad) => ad.id !== id));
      if (editingId === id) cancelEdit();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Advertisements</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        {editingId && (
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-brand-700">Editing advertisement</p>
            <button type="button" onClick={cancelEdit} className="text-sm text-gray-500 underline">Cancel</button>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Title
            <input required maxLength={255} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Link URL
            <input type="url" maxLength={255} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Position
            <select className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
              {positions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="text-sm text-gray-700">
            Starts at
            <input type="datetime-local" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          </label>
          <label className="text-sm text-gray-700">
            Ends at
            <input type="datetime-local" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Active
          </label>
        </div>
        <LocalImageInput
          label="Advertisement image"
          value={form.image_url}
          onChange={(image_url) => setForm((current) => ({ ...current, image_url }))}
          subdir="ads"
        />
        <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700">
          {editingId ? 'Save Advertisement' : 'Add Ad'}
        </button>
      </form>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Position</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Schedule / Status</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Impressions</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Clicks</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(ads || []).map((ad) => (
              <tr key={ad.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-gray-700">{ad.title}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{ad.position}</td>
                <td className="px-4 py-3 text-xs text-gray-600">
                  {ad.is_active ? 'Active' : 'Inactive'} · {ad.starts_at ? new Date(ad.starts_at).toLocaleString() : 'Now'}
                  {' – '}
                  {ad.ends_at ? new Date(ad.ends_at).toLocaleString() : 'No end'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{ad.impressions}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{ad.clicks}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleEdit(ad)} className="mr-2 text-sm text-brand-600 hover:underline">Edit</button>
                  <button onClick={() => handleToggle(ad)} className="mr-2 text-sm text-gray-600 hover:underline">
                    {ad.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => handleDelete(ad.id)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
            {!ads.length && <tr><td colSpan="6" className="px-4 py-6 text-center text-sm text-gray-500">No advertisements found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Advertisements;

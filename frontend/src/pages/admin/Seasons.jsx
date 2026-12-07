import { useState, useEffect } from 'react';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';

const emptySeason = {
  story_id: '',
  season_number: 1,
  title: '',
  slug: '',
  description: '',
  thumbnail: '',
  thumbnail_position_x: 50,
  thumbnail_position_y: 50,
  status: 'draft',
  sort_order: 0,
  seo_title: '',
  seo_description: '',
};

const Seasons = () => {
  const [stories, setStories] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptySeason);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/stories/admin'),
      api.get('/admin/seasons/admin'),
    ])
      .then(([storyRes, seasonRes]) => {
        setStories(storyRes.data.data || []);
        setSeasons(seasonRes.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm(emptySeason);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        story_id: parseInt(form.story_id, 10),
        season_number: parseInt(form.season_number, 10) || 1,
        sort_order: parseInt(form.sort_order, 10) || 0,
        thumbnail_position_x: parseInt(form.thumbnail_position_x, 10) || 50,
        thumbnail_position_y: parseInt(form.thumbnail_position_y, 10) || 50,
      };
      const response = editingId
        ? await api.put(`/admin/seasons/${editingId}`, payload)
        : await api.post('/admin/seasons', payload);
      const savedSeason = response.data.data;
      setSeasons((current) => {
        const next = editingId
          ? current.map((season) => season.id === editingId ? savedSeason : season)
          : [...current, savedSeason];
        return next.sort((a, b) => a.season_number - b.season_number || a.title.localeCompare(b.title));
      });
      setMessage(editingId ? 'Season updated' : 'Season added');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (season) => {
    setForm({ ...emptySeason, ...season });
    setEditingId(season.id);
    setError('');
    setMessage('');
  };

  const handleToggle = async (season) => {
    setError('');
    try {
      const response = await api.put(`/admin/seasons/${season.id}`, { status: season.status === 'published' ? 'archived' : 'published' });
      setSeasons((current) => current.map((item) => item.id === season.id ? response.data.data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleDelete = async (season) => {
    if (!confirm(`Delete season "${season.title}"?`)) return;
    setError('');
    try {
      await api.delete(`/admin/seasons/${season.id}`);
      setSeasons((current) => current.filter((item) => item.id !== season.id));
      if (editingId === season.id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">Seasons</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">{editingId ? 'Edit season' : 'Add season'}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Story
            <select required value={form.story_id} onChange={(event) => setForm({ ...form, story_id: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2">
              <option value="">Select story</option>
              {stories.map((story) => (
                <option key={story.id} value={story.id}>{story.title}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Season number
            <input type="number" min="1" required value={form.season_number} onChange={(event) => setForm({ ...form, season_number: Number(event.target.value) || 1 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Title
            <input required maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Slug
            <input required maxLength={255} value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Description
            <textarea rows={3} value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Display order
            <input type="number" min="0" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            SEO title
            <input maxLength={255} value={form.seo_title || ''} onChange={(event) => setForm({ ...form, seo_title: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            SEO description
            <textarea rows={3} maxLength={255} value={form.seo_description || ''} onChange={(event) => setForm({ ...form, seo_description: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
        </div>
        <LocalImageInput
          label="Season thumbnail"
          subdir="seasons"
          value={form.thumbnail || ''}
          onChange={(thumbnail) => setForm((current) => ({ ...current, thumbnail }))}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Thumbnail position X (%)
            <input type="number" min="0" max="100" value={form.thumbnail_position_x} onChange={(event) => setForm({ ...form, thumbnail_position_x: Number(event.target.value) || 50 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Thumbnail position Y (%)
            <input type="number" min="0" max="100" value={form.thumbnail_position_y} onChange={(event) => setForm({ ...form, thumbnail_position_y: Number(event.target.value) || 50 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
        </div>
        {editingId && (
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="ml-2 rounded-lg border border-gray-300 px-3 py-2">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        )}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add season'}
          </button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-4 py-2 text-gray-700">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Story</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Season #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {seasons.map((season) => {
              const story = stories.find((s) => s.id === season.story_id);
              return (
                <tr key={season.id} className="border-b border-gray-100">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{story ? story.title : '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{season.season_number}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{season.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{season.status}</td>
                  <td className="space-x-3 px-4 py-3 text-right">
                    <button type="button" onClick={() => handleEdit(season)} className="text-sm text-brand-700 hover:text-brand-900">Edit</button>
                    <button type="button" onClick={() => handleToggle(season)} className="text-sm text-gray-600 hover:text-gray-900">
                      {season.status === 'published' ? 'Archive' : 'Publish'}
                    </button>
                    <button type="button" onClick={() => handleDelete(season)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                  </td>
                </tr>
              );
            })}
            {!seasons.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No seasons found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Seasons;

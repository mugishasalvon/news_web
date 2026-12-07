import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';

const emptyEpisode = {
  story_id: '',
  episode_number: 1,
  title: '',
  slug: '',
  description: '',
  content: '',
  thumbnail: '',
  thumbnail_position_x: 50,
  thumbnail_position_y: 50,
  duration: '',
  status: 'draft',
  sort_order: 0,
  seo_title: '',
  seo_description: '',
  published_at: '',
};

const Episodes = () => {
  const [stories, setStories] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyEpisode);
  const [editingId, setEditingId] = useState(null);
  const [selectedStoryId, setSelectedStoryId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/admin/stories/admin')
      .then((res) => setStories(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load stories'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStoryId) {
      setEpisodes([]);
      return;
    }
    api.get(`/admin/episodes/admin?story_id=${encodeURIComponent(selectedStoryId)}`)
      .then((res) => setEpisodes(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load episodes'));
  }, [selectedStoryId]);

  const resetForm = () => {
    setForm(emptyEpisode);
    setEditingId(null);
  };

  const handleStoryChange = (event) => {
    setSelectedStoryId(event.target.value);
    setForm({ ...emptyEpisode, story_id: event.target.value });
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
        episode_number: parseInt(form.episode_number, 10) || 1,
        thumbnail_position_x: parseInt(form.thumbnail_position_x, 10) || 50,
        thumbnail_position_y: parseInt(form.thumbnail_position_y, 10) || 50,
        duration: form.duration ? parseInt(form.duration, 10) : null,
        published_at: form.published_at || null,
      };
      const response = editingId
        ? await api.put(`/admin/episodes/${editingId}`, payload)
        : await api.post('/admin/episodes', payload);
      const savedEpisode = response.data.data;
      setEpisodes((current) => {
        const next = editingId
          ? current.map((episode) => episode.id === editingId ? savedEpisode : episode)
          : [...current, savedEpisode];
        return next.sort((a, b) => a.episode_number - b.episode_number || a.title.localeCompare(b.title));
      });
      setMessage(editingId ? 'Episode updated' : 'Episode added');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (episode) => {
    const { video_url, ...cleanEpisode } = episode;
    setForm({ ...emptyEpisode, ...cleanEpisode, story_id: String(episode.story_id) });
    setSelectedStoryId(String(episode.story_id));
    setEditingId(episode.id);
    setError('');
    setMessage('');
  };

  const handleToggle = async (episode) => {
    setError('');
    try {
      const response = await api.put(`/admin/episodes/${episode.id}`, { status: episode.status === 'published' ? 'archived' : 'published' });
      setEpisodes((current) => current.map((item) => item.id === episode.id ? response.data.data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleDelete = async (episode) => {
    if (!confirm(`Delete episode "${episode.title}"?`)) return;
    setError('');
    try {
      await api.delete(`/admin/episodes/${episode.id}`);
      setEpisodes((current) => current.filter((item) => item.id !== episode.id));
      if (editingId === episode.id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const currentStory = stories.find((s) => s.id === Number(selectedStoryId));

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">Episodes</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900 mb-4">Select Story</h2>
        <label className="text-sm font-medium text-gray-700">
          Story
          <select required disabled={loading || !stories.length} value={selectedStoryId} onChange={handleStoryChange} className="mt-1 w-full max-w-md rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100">
            <option value="">{loading ? 'Loading stories...' : 'Select story'}</option>
            {stories.map((story) => (
              <option key={story.id} value={story.id}>{story.title}</option>
            ))}
          </select>
        </label>
        {!loading && !error && !stories.length && (
          <p role="status" className="mt-3 text-sm text-gray-600">
            Create a story before adding episodes. <Link to="/admin/stories" className="font-medium text-brand-700 hover:text-brand-900">Go to Stories</Link>
          </p>
        )}
        {currentStory && (
          <span className="mt-4 text-sm text-gray-500 flex items-center">
            Managing episodes for: <span className="text-brand-600 font-medium">{currentStory.title}</span>
          </span>
        )}
      </div>

      {selectedStoryId && (
        <>
          <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">{editingId ? 'Edit episode' : 'Add episode'}</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">
                Episode number
                <input type="number" min="1" required value={form.episode_number} onChange={(event) => setForm({ ...form, episode_number: Number(event.target.value) || 1 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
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
                Content
                <textarea rows={4} value={form.content || ''} onChange={(event) => setForm({ ...form, content: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Duration (seconds)
                <input type="number" min="0" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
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
                <textarea rows={2} maxLength={255} value={form.seo_description || ''} onChange={(event) => setForm({ ...form, seo_description: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Published at
                <input type="datetime-local" value={form.published_at} onChange={(event) => setForm({ ...form, published_at: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
              </label>
            </div>
            <LocalImageInput
              label="Episode thumbnail"
              subdir="episodes"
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
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add episode'}
              </button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-4 py-2 text-gray-700">Cancel</button>}
            </div>
          </form>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Episode #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Duration</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {episodes.map((episode) => (
                  <tr key={episode.id} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{episode.episode_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{episode.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{episode.status}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{episode.duration ? `${episode.duration}s` : '-'}</td>
                    <td className="space-x-3 px-4 py-3 text-right">
                      <button type="button" onClick={() => handleEdit(episode)} className="text-sm text-brand-700 hover:text-brand-900">Edit</button>
                      <button type="button" onClick={() => handleToggle(episode)} className="text-sm text-gray-600 hover:text-gray-900">
                        {episode.status === 'published' ? 'Archive' : 'Publish'}
                      </button>
                      <button type="button" onClick={() => handleDelete(episode)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                    </td>
                  </tr>
                ))}
                {!episodes.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No episodes found.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Episodes;
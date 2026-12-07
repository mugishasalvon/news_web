import { useState, useEffect } from 'react';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';

const emptyAuthor = {
  name: '',
  email: '',
  bio: '',
  avatar: '',
  position: '',
  facebook_url: '',
  instagram_url: '',
  x_url: '',
  linkedin_url: '',
  youtube_url: '',
  is_active: true,
};

const Authors = () => {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyAuthor);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/authors/admin')
      .then((res) => setAuthors(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load authors'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm(emptyAuthor);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const response = editingId
        ? await api.put(`/authors/${editingId}`, form)
        : await api.post('/authors', form);
      const savedAuthor = response.data.data;
      setAuthors((current) => {
        const next = editingId
          ? current.map((author) => author.id === editingId ? savedAuthor : author)
          : [...current, savedAuthor];
        return next.sort((a, b) => a.name.localeCompare(b.name));
      });
      setMessage(editingId ? 'Author updated' : 'Author added');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (author) => {
    setForm({ ...emptyAuthor, ...author, is_active: Boolean(Number(author.is_active)) });
    setEditingId(author.id);
    setError('');
    setMessage('');
  };

  const handleToggle = async (author) => {
    setError('');
    try {
      const response = await api.put(`/authors/${author.id}`, { is_active: !Boolean(Number(author.is_active)) });
      setAuthors((current) => current.map((item) => item.id === author.id ? response.data.data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleDelete = async (author) => {
    if (!confirm(`Delete author "${author.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/authors/${author.id}`);
      setAuthors((current) => current.filter((item) => item.id !== author.id));
      if (editingId === author.id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">Authors</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">{editingId ? 'Edit author' : 'Add author'}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Full name
            <input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Email
            <input required type="email" maxLength={150} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Position
            <input maxLength={100} value={form.position || ''} onChange={(event) => setForm({ ...form, position: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Biography
            <textarea maxLength={5000} rows={3} value={form.bio || ''} onChange={(event) => setForm({ ...form, bio: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
        </div>
        <LocalImageInput
          label="Profile photograph"
          subdir="authors"
          value={form.avatar || ''}
          onChange={(avatar) => setForm((current) => ({ ...current, avatar }))}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['facebook_url', 'Facebook'],
            ['instagram_url', 'Instagram'],
            ['x_url', 'X'],
            ['linkedin_url', 'LinkedIn'],
            ['youtube_url', 'YouTube'],
          ].map(([field, label]) => (
            <label key={field} className="text-sm font-medium text-gray-700">
              {label} URL
              <input type="url" value={form[field] || ''} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
          ))}
        </div>
        {editingId && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} />
            Active author
          </label>
        )}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add author'}
          </button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-4 py-2 text-gray-700">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Author</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Email</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Position</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((author) => (
              <tr key={author.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{author.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{author.email}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{author.position || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{Number(author.is_active) ? 'Active' : 'Inactive'}</td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <button type="button" onClick={() => handleEdit(author)} className="text-sm text-brand-700 hover:text-brand-900">Edit</button>
                  <button type="button" onClick={() => handleToggle(author)} className="text-sm text-gray-600 hover:text-gray-900">
                    {Number(author.is_active) ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" onClick={() => handleDelete(author)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
            {!authors.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No authors found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Authors;

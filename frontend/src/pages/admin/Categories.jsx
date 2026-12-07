import { useState, useEffect } from 'react';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';

const emptyCategory = {
  name: '',
  slug: '',
  description: '',
  thumbnail: '',
  seo_title: '',
  seo_description: '',
  sort_order: 0,
  is_active: true,
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyCategory);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/categories/admin')
      .then((res) => setCategories(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load categories'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm(emptyCategory);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const response = editingId
        ? await api.put(`/categories/${editingId}`, form)
        : await api.post('/categories', form);
      const savedCategory = response.data.data;
      setCategories((current) => {
        const next = editingId
          ? current.map((category) => category.id === editingId ? savedCategory : category)
          : [...current, savedCategory];
        return next.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
      });
      setMessage(editingId ? 'Category updated' : 'Category added');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setForm({ ...emptyCategory, ...category, is_active: Boolean(Number(category.is_active)) });
    setEditingId(category.id);
    setError('');
    setMessage('');
  };

  const handleToggle = async (category) => {
    setError('');
    try {
      const response = await api.put(`/categories/${category.id}`, { is_active: !Boolean(Number(category.is_active)) });
      setCategories((current) => current.map((item) => item.id === category.id ? response.data.data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleDelete = async (category) => {
    if (!confirm(`Delete category "${category.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/categories/${category.id}`);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      if (editingId === category.id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">{editingId ? 'Edit category' : 'Add category'}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Name
            <input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Slug
            <input required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Description
            <textarea rows={3} maxLength={2000} value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Display order
            <input type="number" min="0" max="65535" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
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
          label="Category thumbnail"
          subdir="categories"
          value={form.thumbnail || ''}
          onChange={(thumbnail) => setForm((current) => ({ ...current, thumbnail }))}
        />
        {editingId && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} />
            Active category
          </label>
        )}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add category'}
          </button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-4 py-2 text-gray-700">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Slug</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Order</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{category.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{category.slug}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{category.sort_order}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{Number(category.is_active) ? 'Active' : 'Inactive'}</td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <button type="button" onClick={() => handleEdit(category)} className="text-sm text-brand-700 hover:text-brand-900">Edit</button>
                  <button type="button" onClick={() => handleToggle(category)} className="text-sm text-gray-600 hover:text-gray-900">
                    {Number(category.is_active) ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" onClick={() => handleDelete(category)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
            {!categories.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No categories found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Categories;

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ArticleContentEditor from '../../components/admin/ArticleContentEditor';
import LocalImageInput from '../../components/admin/LocalImageInput';

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const EditNews = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', subtitle: '', slug: '', content: '', featured_image: '',
    thumbnail_position_x: 50, thumbnail_position_y: 50,
    category_id: '', author_id: '', status: 'draft', is_featured: false, is_breaking: false,
    seo_title: '', seo_description: '', scheduled_at: '', tag_ids: []
  });
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/news/admin/${id}`), api.get('/categories'), api.get('/authors'), api.get('/tags')])
      .then(([art, c, a, t]) => {
        const article = art.data.data;
        setForm((current) => ({
          ...current,
          ...article,
          content: article.content || '',
          thumbnail_position_x: article.thumbnail_position_x ?? 50,
          thumbnail_position_y: article.thumbnail_position_y ?? 50,
          tag_ids: article.tag_ids || [],
          scheduled_at: toDateTimeLocal(article.scheduled_at),
        }));
        setCategories(c.data.data || []);
        setAuthors(a.data.data || []);
        setTags(t.data.data || []);
      })
      .catch(() => setError('Failed to load article'))
      .finally(() => setLoading(false));
  }, [id]);

  const validate = () => {
    if (!form.title.trim()) return 'Title is required';
    if (!form.slug.trim()) return 'Slug is required';
    if (!form.category_id) return 'Category is required';
    if (!form.author_id) return 'Author is required';
    if (!form.content.replace(/<[^>]*>/g, '').trim()) return 'Content is required';
    if (form.status === 'scheduled') {
      if (!form.scheduled_at) return 'A publication date is required for scheduled articles';
      if (new Date(form.scheduled_at) <= new Date()) return 'Scheduled publication must be in the future';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        category_id: parseInt(form.category_id, 10),
        author_id: parseInt(form.author_id, 10),
        is_featured: form.is_featured ? 1 : 0,
        is_breaking: form.is_breaking ? 1 : 0,
        scheduled_at: form.status === 'scheduled'
          ? new Date(form.scheduled_at).toISOString().slice(0, 19).replace('T', ' ')
          : null,
        featured_image: form.featured_image || null,
        seo_title: form.seo_title || null,
        seo_description: form.seo_description || null,
      };
      await api.put(`/news/${id}`, payload);
      navigate('/admin/news');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Edit Article</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
          <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
          <input required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.author_id} onChange={(e) => setForm({ ...form, author_id: e.target.value })}>
            <option value="">Select author</option>
            {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
          <select
            multiple
            value={form.tag_ids.map(String)}
            onChange={(event) => setForm((current) => ({
              ...current,
              tag_ids: Array.from(event.target.selectedOptions, (option) => Number(option.value)),
            }))}
            className="h-32 w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            {tags.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
          </select>
          <p className="mt-1 text-xs text-gray-500">Hold Ctrl (Windows) or Command (Mac) to select multiple tags.</p>
        </div>
        <LocalImageInput
          label="Article thumbnail"
          value={form.featured_image}
          onChange={(featured_image) => setForm((current) => ({ ...current, featured_image }))}
          positionX={form.thumbnail_position_x}
          positionY={form.thumbnail_position_y}
          onPositionChange={({ x, y }) => setForm((current) => ({
            ...current,
            thumbnail_position_x: x,
            thumbnail_position_y: y,
          }))}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <ArticleContentEditor
            content={form.content}
            onChange={(content) => setForm((current) => ({ ...current, content }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_breaking} onChange={(e) => setForm({ ...form, is_breaking: e.target.checked })} /> Breaking
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
        {form.status === 'scheduled' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Publish at</label>
            <input
              type="datetime-local"
              required
              min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
              value={form.scheduled_at}
              onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
            />
          </div>
        )}
        <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 transition">
          {loading ? 'Updating...' : 'Update Article'}
        </button>
      </form>
    </div>
  );
};

export default EditNews;

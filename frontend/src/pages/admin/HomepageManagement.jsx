import { useEffect, useState } from 'react';
import api from '../../services/api';

const HomepageManagement = () => {
  const [sections, setSections] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/homepage'),
      api.get('/news/admin', { params: { status: 'published', limit: 100 } }),
    ])
      .then(([sectionResponse, articleResponse]) => {
        setSections(sectionResponse.data.data || []);
        setArticles(articleResponse.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load homepage settings'))
      .finally(() => setLoading(false));
  }, []);

  const updateSection = (id, field, value) => {
    setSections((current) => current.map((section) => (
      section.id === id ? { ...section, [field]: value } : section
    )));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await api.put('/admin/homepage', {
        sections: sections.map((section) => ({
          ...section,
          is_enabled: Boolean(section.is_enabled),
          sort_order: Number(section.sort_order),
          article_limit: Number(section.article_limit),
          article_ids: section.article_ids.map(Number),
        })),
      });
      setSections(response.data.data || []);
      setMessage('Homepage settings saved');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save homepage settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Homepage Management</h1>
        <p className="mt-1 text-sm text-gray-600">Choose which published articles appear in each public homepage section.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <form onSubmit={handleSave} className="space-y-5">
        {sections.map((section) => (
          <section key={section.id} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="text-sm font-medium text-gray-700">
                Section title
                <input
                  required
                  maxLength={100}
                  value={section.title}
                  onChange={(event) => updateSection(section.id, 'title', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Display order
                <input
                  required
                  type="number"
                  min="0"
                  value={section.sort_order}
                  onChange={(event) => updateSection(section.id, 'sort_order', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Article limit
                <input
                  required
                  type="number"
                  min="1"
                  max="20"
                  value={section.article_limit}
                  onChange={(event) => updateSection(section.id, 'article_limit', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={Boolean(Number(section.is_enabled))}
                onChange={(event) => updateSection(section.id, 'is_enabled', event.target.checked)}
              />
              Show this section on the homepage
            </label>
            {section.section_key === 'latest' ? (
              <p className="text-sm text-gray-600">
                Latest Articles automatically shows the newest published stories, up to the article limit.
                Draft and scheduled stories appear only after they are published.
              </p>
            ) : (
              <label className="block text-sm font-medium text-gray-700">
                Selected articles
                <select
                  multiple
                  value={section.article_ids.map(String)}
                  onChange={(event) => updateSection(
                    section.id,
                    'article_ids',
                    Array.from(event.target.selectedOptions, (option) => Number(option.value)),
                  )}
                  className="mt-1 h-40 w-full rounded-lg border border-gray-300 px-3 py-2"
                >
                  {articles.map((article) => (
                    <option key={article.id} value={article.id}>{article.title}</option>
                  ))}
                </select>
                <span className="mt-1 block text-xs font-normal text-gray-500">Leave empty to populate automatically according to the section type.</span>
              </label>
            )}
          </section>
        ))}
        {!sections.length && <p className="rounded-xl border bg-white p-6 text-sm text-gray-500">No homepage sections are configured.</p>}
        <button
          type="submit"
          disabled={saving || !sections.length}
          className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save homepage settings'}
        </button>
      </form>
    </div>
  );
};

export default HomepageManagement;

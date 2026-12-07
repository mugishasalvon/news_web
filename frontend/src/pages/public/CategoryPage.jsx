import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import NewsGrid from '../../components/news/NewsGrid';
import FeaturedSection from '../../components/news/FeaturedSection';
import Trending from '../../components/sidebar/Trending';
import Recommended from '../../components/sidebar/Recommended';

const CategoryPage = () => {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, newsRes] = await Promise.all([
          api.get(`/categories/${slug}`),
          api.get(`/categories/${slug}/news?limit=12`),
        ]);
        setCategory(catRes.data.data);
        setArticles(newsRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load category');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  useEffect(() => {
    if (!category) return;
    document.title = category.seo_title || `${category.name} | INTEGO NEWS`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', category.seo_description || category.description || '');
  }, [category]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse h-96 bg-gray-200 rounded-2xl" />;
  if (!category) return <div role={error ? 'alert' : undefined} className="max-w-7xl mx-auto px-4 py-12 text-center text-gray-600">{error || 'Category not found'}</div>;

  const featuredArticles = articles.slice(0, 3);
  const latestArticles = articles.slice(3);
  const trendingArticles = [...articles]
    .sort((left, right) => Number(right.read_count || 0) - Number(left.read_count || 0))
    .slice(0, 6);
  const recommendedArticles = articles.slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <nav className="mb-6">
        <Link to="/" className="text-sm text-gray-500 hover:text-brand-600">Home</Link>
        <span className="text-gray-300 mx-1">/</span>
        <span className="text-sm font-bold text-slate-900">{category.name}</span>
      </nav>
      {category.thumbnail && <img src={category.thumbnail} alt="" className="mb-6 max-h-80 w-full rounded-2xl object-cover" />}
      <h1 className="text-3xl font-bold text-slate-900 mb-3">{category.name}</h1>
      {category.description && <p className="text-gray-600 mb-8">{category.description}</p>}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          {featuredArticles.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-slate-900">{category.name} Highlights</h2>
              <FeaturedSection articles={featuredArticles} headingLevel="h2" />
            </section>
          )}
          {latestArticles.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-slate-900">Latest {category.name} Articles</h2>
              <NewsGrid articles={latestArticles} />
            </section>
          )}
          {articles.length === 0 && (
            <p className="py-12 text-center text-gray-500">No published articles in this category yet.</p>
          )}
        </div>
        {articles.length > 0 && (
          <aside className="space-y-8 lg:col-span-4" aria-label={`${category.name} related articles`}>
            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <Trending articles={trendingArticles} title={`${category.name} Trending`} />
            </section>
            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <Recommended articles={recommendedArticles} title={`${category.name} Recommended`} />
            </section>
          </aside>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;

import { useState, useEffect } from 'react';
import api from '../../services/api';
import NewsGrid from '../../components/news/NewsGrid';

const TrendingPage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/news?limit=20&sort=read_count')
      .then((res) => setArticles(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse h-96 bg-gray-200 rounded-2xl" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Trending News</h1>
      <NewsGrid articles={articles} />
    </div>
  );
};

export default TrendingPage;

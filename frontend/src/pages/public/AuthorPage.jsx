import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import NewsGrid from '../../components/news/NewsGrid';

const socialLinks = [
  ['Facebook', 'facebook_url'],
  ['Instagram', 'instagram_url'],
  ['X', 'x_url'],
  ['LinkedIn', 'linkedin_url'],
  ['YouTube', 'youtube_url'],
];

const isSafeSocialUrl = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const AuthorPage = () => {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      api.get(`/authors/${id}`),
      api.get(`/authors/${id}/news`, { params: { page: 1, limit: 12 } }),
    ])
      .then(([authorResponse, articlesResponse]) => {
        setAuthor(authorResponse.data.data);
        setArticles(articlesResponse.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load author profile'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (author) document.title = `${author.name} | INTEGO NEWS`;
  }, [author]);

  if (loading) return <div className="mx-auto max-w-7xl animate-pulse rounded-2xl bg-gray-200 px-4 py-12 h-80" />;
  if (error || !author) {
    return <p role="alert" className="mx-auto max-w-7xl px-4 py-12 text-center text-red-600">{error || 'Author not found'}</p>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <nav className="text-sm text-gray-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{author.name}</span>
      </nav>
      <section className="flex flex-col gap-6 rounded-2xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center">
        {author.avatar
          ? <img src={author.avatar} alt={author.name} className="h-32 w-32 rounded-full object-cover" />
          : <div aria-hidden="true" className="flex h-32 w-32 items-center justify-center rounded-full bg-gray-100 text-3xl font-bold text-gray-500">{author.name.slice(0, 1)}</div>}
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-slate-900">{author.name}</h1>
          {author.position && <p className="mt-1 font-medium text-brand-700">{author.position}</p>}
          {author.bio && <p className="mt-3 max-w-3xl whitespace-pre-line text-gray-600">{author.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            {socialLinks.filter(([, field]) => author[field] && isSafeSocialUrl(author[field])).map(([label, field]) => (
              <a key={field} href={author[field]} target="_blank" rel="noreferrer" className="text-sm text-brand-700 hover:underline">
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>
      <section>
        <h2 className="mb-5 text-2xl font-bold text-slate-900">Articles by {author.name}</h2>
        {articles.length ? <NewsGrid articles={articles} /> : <p className="text-gray-500">No published articles by this author yet.</p>}
      </section>
    </div>
  );
};

export default AuthorPage;

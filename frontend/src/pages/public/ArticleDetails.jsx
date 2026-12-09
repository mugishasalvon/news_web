import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import useGoogleTranslation from '../../hooks/useGoogleTranslation';
import GoogleTranslateButton from '../../components/public/GoogleTranslateButton';

const ArticleDetails = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentForm, setCommentForm] = useState({ guest_name: '', guest_email: '', content: '' });
  const [commentError, setCommentError] = useState('');
  const [commentMessage, setCommentMessage] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const { lang } = useLanguage();

  useEffect(() => {
    const load = async () => {
      try {
        const [artRes, commentsRes, newsRes] = await Promise.all([
          api.get(`/news/${slug}`),
          api.get(`/comments/news/${slug}`),
          api.get('/news?limit=20'),
        ]);
        setArticle(artRes.data.data);
        setComments(commentsRes.data.data || []);
        const allNews = newsRes.data.data || [];
        setRelated(allNews.filter((a) => a.id !== artRes.data.data.id).slice(0, 12));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const translation = useGoogleTranslation({
    title: { text: article?.title || '' },
    subtitle: { text: article?.subtitle || '' },
    content: { text: article?.content || '', format: 'html' },
  }, lang);
  const translated = translation.translated || {};

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-12 animate-pulse h-96 bg-gray-200 rounded-2xl" />;
  if (!article) return <div className="max-w-3xl mx-auto px-4 py-12 text-center">Article not found</div>;

  const handleComment = async (e) => {
    e.preventDefault();
    setCommentError('');
    setCommentMessage('');
    try {
      const response = await api.post('/comments', { ...commentForm, news_id: article.id });
      setComments((current) => [...current, response.data.data]);
      setCommentForm({ guest_name: '', guest_email: '', content: '' });
      setCommentMessage('Your comment is now visible.');
    } catch (err) {
      setCommentError(err.response?.data?.message || 'Failed to post comment. Please try again.');
    }
  };

  const readingTime = Math.ceil((article.content || '').split(' ').length / 200) || 1;
  const date = new Date(article.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const articleUrl = `${window.location.origin}/article/${encodeURIComponent(article.slug)}`;
  const encodedArticleUrl = encodeURIComponent(articleUrl);
  const encodedArticleTitle = encodeURIComponent(article.title);

  const handleCopyLink = async () => {
    setShareMessage('');
    try {
      await navigator.clipboard.writeText(articleUrl);
      setShareMessage('Article link copied.');
    } catch {
      setShareMessage('Could not copy the link. Copy it from your browser address bar.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <nav className="mb-6">
        <Link to="/" className="text-sm text-gray-500 hover:text-brand-600">Home</Link>
        <span className="text-gray-300 mx-1">/</span>
        <Link to={`/category/${article.category_slug}`} className="text-sm text-gray-500 hover:text-brand-600">{article.category_name}</Link>
        <span className="text-gray-300 mx-1">/</span>
        <span className="text-sm text-slate-900">{article.title}</span>
      </nav>
      <article className="mb-8">
        <div className="mb-6">
          <GoogleTranslateButton {...translation} onClick={translation.translate} />
        </div>
        <div className="flex items-center gap-2 text-xs text-brand-600 font-semibold mb-2 uppercase tracking-wider">
          {article.category_name}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">{translated.title || article.title}</h1>
        {article.subtitle && <p className="text-lg text-gray-600 mb-6 italic">{translated.subtitle || article.subtitle}</p>}
        {article.featured_image && (
          <div className="mb-6 flex w-full justify-center overflow-hidden rounded-xl bg-gray-100">
            <img src={article.featured_image} alt={article.title} className="block h-auto max-h-[70vh] w-full object-contain" />
          </div>
        )}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-8 border-b border-gray-200 pb-4">
          <span className="flex items-center gap-2">
            <Link to={`/author/${article.author_id}`} className="flex items-center gap-2 hover:text-brand-700 transition">
              <img src={article.author_avatar || '/images/default-author.png'} alt={article.author_name} className="h-6 w-6 rounded-full object-cover border border-gray-200" />
              <span className="font-medium text-slate-900">{article.author_name}</span>
            </Link>
          </span>
          <span>{date}</span>
          <span>• {readingTime} min read</span>
        </div>
        {article.tags?.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2" aria-label="Article tags">
            {article.tags.map((tag) => (
              <span key={tag.id} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {tag.name}
              </span>
            ))}
          </div>
        )}
        <div className="prose prose-lg max-w-none text-gray-800 [&_img]:mx-auto [&_img]:rounded-lg" dangerouslySetInnerHTML={{ __html: translated.content || article.content }} />
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-gray-600">Share:</span>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedArticleUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedArticleUrl}&text=${encodedArticleTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            X
          </a>
          <a
            href={`https://wa.me/?text=${encodedArticleTitle}%20${encodedArticleUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-green-700 px-3 py-2 text-xs font-medium text-white hover:bg-green-800"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedArticleUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-sky-700 px-3 py-2 text-xs font-medium text-white hover:bg-sky-800"
          >
            LinkedIn
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="rounded-full border border-gray-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-gray-100"
          >
            Copy link
          </button>
          {shareMessage && <span role="status" className="text-xs text-gray-600">{shareMessage}</span>}
        </div>
      </article>

      <section className="mt-8 mb-12 border-t border-gray-200 pt-6">
        <div className="relative overflow-hidden">
          <div className="flex items-center gap-4 px-2 py-3 border-b border-gray-200 mb-2">
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Also reading</span>
            <span className="flex-1 h-[1px] bg-gray-200"></span>
          </div>
          <div className="flex gap-6 animate-marquee">
            {(related || []).concat(related || []).map((a, i) => (
              <Link
                key={`${a.id}-${i}`}
                to={`/article/${a.slug}`}
                className="whitespace-nowrap px-3 py-2 rounded-full border border-gray-200 bg-white hover:border-brand-600 hover:bg-brand-50 hover:text-brand-600 transition text-sm font-medium text-slate-700"
              >
                {a.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Comments</h2>
        {commentError && <p role="alert" className="mb-4 text-sm text-red-600">{commentError}</p>}
        {commentMessage && <p role="status" className="mb-4 text-sm text-green-700">{commentMessage}</p>}
        <div className="mb-8 space-y-4">
          {comments.map((c) => (
            <article key={c.id} className="border-b border-gray-100 pb-4 last:border-b-0">
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-slate-900 text-sm">{c.guest_name}</span>
                <span className="text-xs text-gray-500">{new Date(c.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-gray-700">{c.content}</p>
            </article>
          ))}
        </div>
        <form onSubmit={handleComment} className="space-y-4 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="guest_name"
              placeholder="Your name"
              maxLength={100}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
              value={commentForm.guest_name}
              onChange={(e) => setCommentForm({ ...commentForm, guest_name: e.target.value })}
              required
            />
            <input
              name="guest_email"
              type="email"
              placeholder="Email (optional)"
              maxLength={150}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
              value={commentForm.guest_email}
              onChange={(e) => setCommentForm({ ...commentForm, guest_email: e.target.value })}
            />
          </div>
          <textarea
            name="content"
            placeholder="Write a comment..."
            rows={4}
            maxLength={5000}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            value={commentForm.content}
            onChange={(e) => setCommentForm({ ...commentForm, content: e.target.value })}
            required
          />
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
            Post Comment
          </button>
        </form>
      </section>
    </div>
  );
};

export default ArticleDetails;

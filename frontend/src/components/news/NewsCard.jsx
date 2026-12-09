import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';

const NewsCard = ({ article, className = '' }) => {
  const date = new Date(article.published_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const readingTime = Math.ceil((article.content || '').split(' ').length / 200) || 1;
  const authorAvatar = article.author_avatar || '/images/default-author.png';

  return (
    <article className={`group min-w-0 ${className}`}>
      {article.featured_image && (
        <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-gray-200">
          <Link to={`/article/${article.slug}`} aria-label={`Read article: ${article.title}`} className="block h-full w-full">
            <img
              src={article.featured_image}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              style={{ objectPosition: `${article.thumbnail_position_x ?? 50}% ${article.thumbnail_position_y ?? 50}%` }}
              loading="lazy"
            />
          </Link>
          {article.is_featured && (
            <span className="absolute top-2 left-2 bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded">Featured</span>
          )}
        </div>
      )}
      <div className="flex min-w-0 items-start gap-1 mb-1">
        <span className="min-w-0 max-w-full truncate rounded bg-brand-50 px-2 py-1 text-[10px] font-medium text-brand-600 sm:text-xs">{article.category_name}</span>
        {article.is_breaking && (
          <span className="shrink-0 rounded border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-medium text-red-600 sm:text-xs">Breaking</span>
        )}
      </div>
      <Link to={`/article/${article.slug}`} className="block">
        <h3 className="text-sm font-bold leading-tight text-slate-900 transition group-hover:text-brand-600 sm:text-lg">{article.title}</h3>
      </Link>
      <div className="mt-2 flex min-w-0 flex-col items-start gap-1 text-[10px] text-gray-500 sm:flex-row sm:items-center sm:gap-4 sm:text-xs">
        <Link to={`/author/${article.author_id}`} className="flex min-w-0 max-w-full items-center gap-2 font-medium text-gray-600 transition hover:text-brand-600">
          <img src={authorAvatar} alt={article.author_name} className="h-5 w-5 rounded-full object-cover border border-gray-200" />
          <span className="truncate">{article.author_name}</span>
        </Link>
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4" /> {date} • {readingTime} min read
        </span>
      </div>
    </article>
  );
};

export default NewsCard;

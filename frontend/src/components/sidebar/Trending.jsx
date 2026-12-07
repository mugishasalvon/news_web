import { Link } from 'react-router-dom';

const Trending = ({ articles, title = 'Trending' }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-900 mb-3">{title}</h2>
      <div className="space-y-4">
        {articles.map((article, idx) => (
          <div key={article.id} className="flex gap-3">
            <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold shrink-0 text-gray-600">
              {idx + 1}
            </span>
            <Link to={`/article/${article.slug}`} className="group flex min-w-0 flex-1 gap-3">
              {article.featured_image && (
                <img
                  src={article.featured_image}
                  alt={article.title}
                  className="w-24 h-16 object-cover rounded-lg"
                  style={{ objectPosition: `${article.thumbnail_position_x ?? 50}% ${article.thumbnail_position_y ?? 50}%` }}
                  loading="lazy"
                />
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition line-clamp-2">{article.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{article.read_count} reads</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Trending;

import { Link } from 'react-router-dom';

const Recommended = ({ articles, title = 'Recommended' }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-900 mb-3">{title}</h2>
      <div className="space-y-4">
        {articles.map((article) => (
          <Link key={article.id} to={`/article/${article.slug}`} className="group flex gap-3">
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
              <p className="text-xs text-gray-500 mt-1">{article.category_name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Recommended;

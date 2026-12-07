import { Link } from 'react-router-dom';
import NewsCard from './NewsCard';

const FeaturedSection = ({ articles, headingLevel = 'h1' }) => {
  if (!articles || articles.length === 0) return null;
  const [featured, ...rest] = articles;
  const FeaturedTitle = headingLevel;

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className={rest.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 bg-gray-200">
            <Link to={`/article/${featured.slug}`} aria-label={`Read article: ${featured.title}`} className="block h-full w-full">
              <img
                src={featured.featured_image}
                alt={featured.title}
                className="w-full h-full object-cover"
                style={{ objectPosition: `${featured.thumbnail_position_x ?? 50}% ${featured.thumbnail_position_y ?? 50}%` }}
                loading="lazy"
              />
            </Link>
            {featured.is_breaking && (
              <span className="pointer-events-none absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded">Breaking</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <span>{featured.category_name}</span>
            <span>•</span>
            <span>{new Date(featured.published_at).toLocaleDateString()}</span>
          </div>
          <FeaturedTitle className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            <Link to={`/article/${featured.slug}`} className="hover:text-brand-600 transition">{featured.title}</Link>
          </FeaturedTitle>
          <p className="text-lg text-gray-600 mb-6">{featured.subtitle}</p>
        </article>
        <div className="lg:col-span-5 grid grid-cols-1 gap-6">
          {rest.map((article) => (
            <NewsCard key={article.id} article={article} className="border border-gray-200 p-4 rounded-xl hover:border-brand-300 transition" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturedSection;

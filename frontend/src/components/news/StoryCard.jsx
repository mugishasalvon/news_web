import { Link, useNavigate } from 'react-router-dom';
import { PlayCircle, Calendar, User } from 'lucide-react';

const StoryCard = ({ story }) => {
  const navigate = useNavigate();
  const episodeCount = story.episodes_count || 0;
  const authorAvatar = story.author_avatar || '/images/default-author.png';

  const goToAuthor = (e) => {
    e.stopPropagation();
    navigate(`/author/${story.author_id}`);
  };

  return (
    <Link
      to={`/story/${story.slug}`}
      className="block group"
      aria-label={`View story: ${story.title}`}
    >
      <article className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:border-brand-300 hover:shadow-xl transition-all duration-300 h-full flex flex-col">
        {story.thumbnail && (
          <div className="relative aspect-video overflow-hidden bg-gray-100">
            <img
              src={story.thumbnail}
              alt={story.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                <PlayCircle className="w-8 h-8 text-brand-600 ml-1" aria-hidden="true" />
              </div>
            </div>
            {episodeCount > 0 && (
              <span className="absolute top-3 right-3 bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                {episodeCount} episodes
              </span>
            )}
          </div>
        )}
        {!story.thumbnail && (
          <div className="aspect-video bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
            <PlayCircle className="w-16 h-16 text-brand-300" aria-hidden="true" />
          </div>
        )}
        <div className="p-5 flex flex-col flex-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full uppercase tracking-wider mb-3">
            Story
          </span>
          <h3 className="text-xl font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 mb-3 flex-1">
            {story.title}
          </h3>
          {story.author_name && (
            <div onClick={goToAuthor} className="flex items-center gap-2 cursor-pointer text-xs text-gray-600 hover:text-brand-600 mb-3">
              <img src={authorAvatar} alt={story.author_name} className="h-5 w-5 rounded-full object-cover border border-gray-200" />
              <span className="font-medium">{story.author_name}</span>
            </div>
          )}
          {story.description && (
            <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
              {story.description}
            </p>
          )}
          <div className="flex items-center gap-4 text-xs text-gray-500 border-t border-gray-100 pt-4 mt-auto">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {episodeCount} episode{episodeCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default StoryCard;

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, PlayCircle, Calendar, BookOpen } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import useGoogleTranslation from '../../hooks/useGoogleTranslation';
import GoogleTranslateButton from '../../components/public/GoogleTranslateButton';

const StoryDetails = () => {
  const { slug } = useParams();
  const [story, setStory] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { lang } = useLanguage();

  useEffect(() => {
    const load = async () => {
      try {
        const [storyRes, episodesRes] = await Promise.all([
          api.get(`/admin/stories/public?status=published`),
          api.get(`/admin/episodes/public`),
        ]);
        const allStories = storyRes.data.data || [];
        const foundStory = allStories.find((s) => s.slug === slug);
        if (!foundStory) {
          setError('Story not found');
          return;
        }
        setStory(foundStory);
        const allEpisodes = episodesRes.data.data || [];
        const storyEpisodes = allEpisodes
          .filter((e) => e.story_id === foundStory.id && e.status === 'published')
          .sort((a, b) => a.episode_number - b.episode_number);
        setEpisodes(storyEpisodes);
      } catch (err) {
        console.error(err);
        setError('Failed to load story');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const translation = useGoogleTranslation({
    title: { text: story?.title || '' },
    description: { text: story?.description || '' },
  }, lang);
  const translated = translation.translated || {};

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse h-96 bg-gray-200 rounded-2xl" />;
  if (error) return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-red-600">{error}</div>;
  if (!story) return <div className="max-w-7xl mx-auto px-4 py-12 text-center">Story not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600 transition">Home</Link>
        <span>/</span>
        <Link to="/stories" className="hover:text-brand-600 transition">Stories</Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate max-w-[200px]">{story.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content - 8 columns */}
        <main className="lg:col-span-8 space-y-10">
          {/* Story Hero */}
          <header className="space-y-6">
            <GoogleTranslateButton {...translation} onClick={translation.translate} />
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 bg-brand-50 px-3 py-1 rounded-full uppercase tracking-wider">
              Story
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
              {translated.title || story.title}
            </h1>
            {story.description && (
              <p className="text-xl text-gray-600 leading-relaxed max-w-3xl italic border-l-4 border-brand-500 pl-6">
                {translated.description || story.description}
              </p>
            )}
            {story.thumbnail && (
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-xl bg-gray-100">
                <img
                  src={story.thumbnail}
                  alt={story.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </header>

          {/* Episodes List in Main */}
          <section className="border-t border-gray-200 pt-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                  <BookOpen className="w-6 h-6 text-brand-600" aria-hidden="true" />
                  Episodes
                  <span className="text-xl font-normal text-gray-500">({episodes.length})</span>
                </h2>
                <p className="text-gray-500 mt-1">Select an episode to continue reading</p>
              </div>
              {episodes.length > 0 && (
                <Link
                  to={`/episode/${episodes[0].slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition"
                >
                  <PlayCircle className="w-4 h-4" aria-hidden="true" />
                  Start: Episode 1
                </Link>
              )}
            </div>

            {episodes.length === 0 ? (
              <div className="text-center py-16 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200">
                <PlayCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No episodes yet</h3>
                <p className="text-gray-500">Episodes will appear here once published.</p>
              </div>
            ) : (
              <div className="space-y-3" role="list" aria-label="Story episodes">
                {episodes.map((episode) => (
                  <Link
                    key={episode.id}
                    to={`/episode/${episode.slug}`}
                    className="group flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50 hover:shadow-lg transition-all duration-200"
                    role="listitem"
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-xl shadow-lg group-hover:scale-105 transition-transform">
                      {episode.episode_number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                        {episode.title}
                      </h3>
                      {episode.description && (
                        <p className="mt-1 text-gray-600 line-clamp-2 text-sm">{episode.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          Episode {episode.episode_number}
                        </span>
                        {episode.duration && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {Math.floor(episode.duration / 60)} min
                          </span>
                        )}
                      </div>
                    </div>
                    {episode.thumbnail && (
                      <div className="relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden group-hover:scale-105 transition-transform">
                        <img src={episode.thumbnail} alt={episode.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                            <PlayCircle className="w-4 h-4 text-brand-600 ml-0.5" aria-hidden="true" />
                          </div>
                        </div>
                      </div>
                    )}
                    {!episode.thumbnail && (
                      <div className="flex-shrink-0 w-24 h-24 rounded-lg bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
                        <PlayCircle className="w-6 h-6 text-brand-400" aria-hidden="true" />
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </section>
        </main>

        {/* Sidebar - 4 columns */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {/* Story Info Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-600" aria-hidden="true" />
                About this Story
              </h3>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-gray-500">Status</dt>
                  <dd className="font-medium text-slate-900 capitalize">{story.status}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Episodes</dt>
                  <dd className="font-medium text-slate-900">{episodes.length}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Total Duration</dt>
                  <dd className="font-medium text-slate-900">
                    {episodes.reduce((acc, e) => acc + (e.duration || 0), 0) > 0
                      ? `${Math.round(episodes.reduce((acc, e) => acc + (e.duration || 0), 0) / 60)} min`
                      : '—'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Quick Navigation */}
            {episodes.length > 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm">
                <h3 className="font-semibold text-slate-900 p-4 border-b border-gray-200 flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-brand-600" aria-hidden="true" />
                  Quick Jump
                </h3>
                <nav className="p-2 space-y-1" aria-label="Episode quick navigation">
                  {episodes.map((episode) => (
                    <Link
                      key={episode.id}
                      to={`/episode/${episode.slug}`}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-600 transition"
                    >
                      <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs">
                        {episode.episode_number}
                      </span>
                      <span className="flex-1 truncate font-medium">{episode.title}</span>
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {/* Share Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4">Share Story</h3>
              <div className="flex gap-2">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-lg bg-blue-600 text-white text-center text-sm font-medium hover:bg-blue-700 transition"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(story.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-lg bg-sky-500 text-white text-center text-sm font-medium hover:bg-sky-600 transition"
                >
                  X
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default StoryDetails;

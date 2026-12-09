import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import useGoogleTranslation from '../../hooks/useGoogleTranslation';
import GoogleTranslateButton from '../../components/public/GoogleTranslateButton';

const EpisodeDetails = () => {
  const { slug } = useParams();
  const [episode, setEpisode] = useState(null);
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { lang } = useLanguage();

  useEffect(() => {
    const load = async () => {
      try {
        const [episodesRes, storiesRes] = await Promise.all([
          api.get('/admin/episodes/public'),
          api.get('/admin/stories/public?status=published'),
        ]);
        const allEpisodes = episodesRes.data.data || [];
        const foundEpisode = allEpisodes.find((e) => e.slug === slug && e.status === 'published');
        if (!foundEpisode) {
          setError('Episode not found');
          return;
        }
        setEpisode(foundEpisode);
        const allStories = storiesRes.data.data || [];
        const foundStory = allStories.find((s) => s.id === foundEpisode.story_id);
        setStory(foundStory);
      } catch (err) {
        console.error(err);
        setError('Failed to load episode');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const translation = useGoogleTranslation({
    title: { text: episode?.title || '' },
    description: { text: episode?.description || '' },
    content: { text: episode?.content || '', format: 'html' },
  }, lang);
  const translated = translation.translated || {};

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-12 animate-pulse h-96 bg-gray-200 rounded-2xl" />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-red-600">{error}</div>;
  if (!episode) return <div className="max-w-3xl mx-auto px-4 py-12 text-center">Episode not found</div>;

  const date = new Date(episode.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const readingTime = Math.ceil((episode.content || '').split(' ').length / 200) || 1;
  const episodeUrl = `${window.location.origin}/episode/${encodeURIComponent(episode.slug)}`;
  const encodedEpisodeUrl = encodeURIComponent(episodeUrl);
  const encodedEpisodeTitle = encodeURIComponent(episode.title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(episodeUrl);
      alert('Episode link copied.');
    } catch {
      alert('Could not copy the link.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <nav className="mb-6">
        <Link to="/" className="text-sm text-gray-500 hover:text-brand-600">Home</Link>
        <span className="text-gray-300 mx-1">/</span>
        <Link to="/stories" className="text-sm text-gray-500 hover:text-brand-600">Stories</Link>
        <span className="text-gray-300 mx-1">/</span>
        {story && <Link to={`/story/${story.slug}`} className="text-sm text-gray-500 hover:text-brand-600">{story.title}</Link>}
        <span className="text-gray-300 mx-1">/</span>
        <span className="text-sm text-slate-900">Episode {episode.episode_number}: {episode.title}</span>
      </nav>

      <article className="mb-8">
        <div className="mb-6">
          <GoogleTranslateButton {...translation} onClick={translation.translate} />
        </div>
        <div className="flex items-center gap-2 text-xs text-brand-600 font-semibold mb-2 uppercase tracking-wider">
          Episode {episode.episode_number}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">{translated.title || episode.title}</h1>
        {episode.description && <p className="text-lg text-gray-600 mb-6 italic">{translated.description || episode.description}</p>}
        {episode.thumbnail && (
          <div className="mb-6 flex w-full justify-center overflow-hidden rounded-xl bg-gray-100">
            <img src={episode.thumbnail} alt={episode.title} className="block h-auto max-h-[50vh] w-full object-cover" />
          </div>
        )}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-8 border-b border-gray-200 pb-4">
          <span className="flex items-center gap-1">
            <span className="font-medium text-slate-900">{episode.episode_number}</span>
          </span>
          <span>{date}</span>
          <span>• {readingTime} min read</span>
        </div>
        <div className="prose prose-lg max-w-none text-gray-800 [&_img]:mx-auto [&_img]:rounded-lg" dangerouslySetInnerHTML={{ __html: translated.content || episode.content }} />
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-gray-600">Share:</span>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedEpisodeUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedEpisodeUrl}&text=${encodedEpisodeTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            X
          </a>
          <a
            href={`https://wa.me/?text=${encodedEpisodeTitle}%20${encodedEpisodeUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-green-700 px-3 py-2 text-xs font-medium text-white hover:bg-green-800"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedEpisodeUrl}`}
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
        </div>
      </article>

      {story && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4">More Episodes from {story.title}</h2>
          <Link to={`/story/${story.slug}`} className="inline-flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700">
            View all episodes →
          </Link>
        </section>
      )}
    </div>
  );
};

export default EpisodeDetails;

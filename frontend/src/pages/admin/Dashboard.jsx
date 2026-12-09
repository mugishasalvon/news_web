import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ConfirmationMessageCard from '../../components/dashboard/ConfirmationMessageCard';

const getGreetingKey = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'goodMorning';
  if (hour < 17) return 'goodAfternoon';
  if (hour < 20) return 'goodEvening';
  return 'goodNight';
};

  const AdminDashboard = () => {
  const { user, userType } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const isAuthor = userType === 'author';
  const role = user?.role;

  const [stats, setStats] = useState({});
  const [activity, setActivity] = useState([]);
  const [myNews, setMyNews] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [myEpisodes, setMyEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmType, setConfirmType] = useState('news');
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isAuthor) {
      const requests = [];
      if (role === 'news' || role === 'full') {
        requests.push(api.get(`/authors/${user.id}/news`).then((res) => setMyNews(res.data.data || [])));
      }
      if (role === 'stories_episodes' || role === 'full') {
        requests.push(api.get('/admin/stories/my').then((res) => setMyStories(res.data.data || [])));
        requests.push(api.get('/admin/episodes/my').then((res) => setMyEpisodes(res.data.data || [])));
      }
      requests.push(api.get('/authors/me/activity').then((res) => setActivity(res.data.data || [])));

      Promise.all(requests)
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
        .finally(() => setLoading(false));
    } else {
      api.get('/admin/dashboard')
        .then((res) => {
          setStats(res.data.stats || {});
          setActivity(res.data.recentActivity || []);
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
        .finally(() => setLoading(false));
    }
  }, [isAuthor, role, user?.id]);

  const handleDeleteNews = (item) => {
    setError('');
    setConfirmTarget(item);
    setConfirmType('news');
    setConfirmOpen(true);
  };

  const handleDeleteStory = (item) => {
    setError('');
    setConfirmTarget(item);
    setConfirmType('story');
    setConfirmOpen(true);
  };

  const handleDeleteEpisode = (item) => {
    setError('');
    setConfirmTarget(item);
    setConfirmType('episode');
    setConfirmOpen(true);
  };

  const handleConfirmAuthorAction = async () => {
    if (!confirmTarget) return;
    setConfirming(true);
    try {
      if (confirmType === 'news') {
        await api.delete(`/news/${confirmTarget.id}`);
        setMyNews((current) => current.filter((item) => item.id !== confirmTarget.id));
      } else if (confirmType === 'story') {
        await api.delete(`/admin/stories/${confirmTarget.id}`);
        setMyStories((current) => current.filter((item) => item.id !== confirmTarget.id));
      } else if (confirmType === 'episode') {
        await api.delete(`/admin/episodes/${confirmTarget.id}`);
        setMyEpisodes((current) => current.filter((item) => item.id !== confirmTarget.id));
      }
      setMessage(`${confirmType} deleted`);
      setConfirmOpen(false);
      setConfirmTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;
  if (isAuthor) {
    const roleLabel = role === 'news' ? 'News' : role === 'stories_episodes' ? 'Stories & Episodes' : 'Full Access';
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('authorDashboard')}</h1>
            <p className="text-gray-600">{t(getGreetingKey())}, {user?.name}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${role === 'full' ? 'bg-purple-100 text-purple-700' : role === 'stories_episodes' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
            Role: {roleLabel}
          </span>
        </div>
        <ConfirmationMessageCard message={message} error={error} onDismiss={() => { setMessage(''); setError(''); }} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Your Articles</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{myNews.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Your Stories</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{myStories.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Your Episodes</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{myEpisodes.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Recent Activity</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{activity.length}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {(role === 'news' || role === 'full') && (
            <Link to="/admin/news/create" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-700">Create article</Link>
          )}
          {(role === 'stories_episodes' || role === 'full') && (
            <>
              <Link to="/admin/stories" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Manage stories</Link>
              <Link to="/admin/episodes" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Manage episodes</Link>
            </>
          )}
          <Link to="/admin/profile" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile</Link>
          <Link to="/admin/settings" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Settings</Link>
        </div>
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-slate-900">Your Content</h2>
          </div>
          {(role === 'news' || role === 'full') && myNews.length > 0 && (
            <div className="overflow-x-auto border-b border-gray-200">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Title</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myNews.slice(0, 5).map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-gray-700">{item.title}</td>
                      <td className="px-4 py-3 text-gray-600">{item.status}</td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/news/edit/${item.id}`} className="text-brand-600 hover:text-brand-800 text-xs">Edit</Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteNews(item)}
                      className="ml-2 text-xs text-red-600 hover:text-red-800 underline"
                    >
                      Delete
                    </button>
                  </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(role === 'stories_episodes' || role === 'full') && myStories.length > 0 && (
            <div className="overflow-x-auto border-b border-gray-200">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Story Title</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Episodes</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myStories.slice(0, 5).map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-gray-700">{item.title}</td>
                      <td className="px-4 py-3 text-gray-600">{item.status}</td>
                      <td className="px-4 py-3 text-gray-600">{item.episodes_count || 0}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteStory(item)}
                          className="text-xs text-red-600 hover:text-red-800 underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(role === 'stories_episodes' || role === 'full') && myEpisodes.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Episode Title</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Story</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myEpisodes.slice(0, 5).map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-gray-700">{item.title}</td>
                      <td className="px-4 py-3 text-gray-600">{item.story_id ? 'Story #' + item.story_id : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{item.status}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteEpisode(item)}
                          className="text-xs text-red-600 hover:text-red-800 underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!myNews.length && !myStories.length && !myEpisodes.length && (
            <div className="p-8 text-center text-gray-500">No content yet. Create your first article, story, or episode.</div>
          )}
        </div>
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Entity</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                </tr>
              </thead>
              <tbody>
                {(activity || []).map((log) => (
                  <tr key={log.id} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-gray-700">{log.action}</td>
                    <td className="px-4 py-3 text-gray-600">{log.entity_type}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
                {(activity?.length || 0) === 0 && (
                  <tr><td colSpan="3" className="px-4 py-3 text-gray-400 text-center">No activity yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {confirmOpen && confirmTarget && (
          <ConfirmDialog
            open={confirmOpen}
            title={confirmType === 'news' ? 'Delete article' : confirmType === 'story' ? 'Delete story' : 'Delete episode'}
            message={`Are you sure you want to delete "${confirmTarget.title}"? This cannot be undone.`}
            confirmLabel="Delete"
            onConfirm={handleConfirmAuthorAction}
            onClose={() => { setConfirmOpen(false); setConfirmTarget(null); }}
            loading={confirming}
          />
        )}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('adminDashboard')}</h1>
          <p className="text-gray-600">{t(getGreetingKey())}, {user?.name}</p>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </div>
      <ConfirmationMessageCard message={message} error={error} onDismiss={() => { setMessage(''); setError(''); }} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          ['Published Articles', stats.publishedNews],
          ['Draft Articles', stats.draftNews],
          ['Scheduled Articles', stats.scheduledNews],
          ['Pending Comments', stats.pendingComments],
          ['Spam Comments', stats.spamComments],
          ['Archived Articles', stats.archivedNews],
          ['Recycle Bin', stats.deletedNews],
          ['Active Authors', stats.activeAuthors],
          ['Active Categories', stats.activeCategories],
          ['Active Advertisements', stats.activeAds],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{value ?? 0}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/news/create" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-700">Create article</Link>
        <Link to="/admin/stories" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Create story</Link>
        <Link to="/admin/comments" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Moderate comments</Link>
        <Link to="/admin/homepage" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Manage homepage</Link>
      </div>
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Entity</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Admin</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
              </tr>
            </thead>
            <tbody>
              {(activity || []).map((log) => (
                <tr key={log.id} className="border-b border-gray-100">
                  <td className="px-4 py-3 text-sm text-gray-700">{log.action}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{log.entity_type}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{log.admin_name || 'System'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {(activity?.length || 0) === 0 && (
                <tr><td colSpan="4" className="px-4 py-3 text-gray-400 text-center">No activity yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

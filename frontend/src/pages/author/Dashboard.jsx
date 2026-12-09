import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthorAuth } from '../../context/AuthorAuthContext';
import api from '../../services/api';
import { LogOut, Newspaper, Activity, User, Mail, LayoutDashboard } from 'lucide-react';
import ConfirmationMessageCard from '../../components/dashboard/ConfirmationMessageCard';

const AuthorDashboard = () => {
  const { author, logout } = useAuthorAuth();
  const navigate = useNavigate();
  const [activity, setActivity] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
      navigate('/author/login', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Sign out failed');
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [actRes, newsRes] = await Promise.all([
          api.get('/authors/me/activity'),
          api.get('/news?author_id=' + author.id),
        ]);
        setActivity(actRes.data.data || actRes.data || []);
        setNews(newsRes.data.data || newsRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    if (author) load();
  }, [author]);

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;
  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">
        <div className="p-6">
          <Link to="/" className="inline-flex rounded-md bg-slate-950 px-2 py-1">
            <img src="/intego-news-logo.png" alt="INTEGO NEWS" className="h-8 w-auto" />
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <Link
            to="/author/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm bg-slate-800 text-white"
          >
            <LayoutDashboard className="h-5 w-5" /> Dashboard
          </Link>
          <Link
            to="/author/news"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Newspaper className="h-5 w-5" /> My News
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-300 hover:bg-red-900/20 rounded-lg transition"
          >
            <LogOut className="h-5 w-5" /> Sign out
          </button>
          <p className="text-xs text-slate-400 mt-2">{author?.name}</p>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold">Author Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{author?.email}</span>
            <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-800">Sign out</button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <ConfirmationMessageCard message="" error={error} onDismiss={() => setError('')} />
          </div>
          <div className="grid gap-6 mb-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Author</h2>
              <p className="text-lg font-medium text-slate-900">{author?.name}</p>
              <p className="text-sm text-gray-600">{author?.email}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">My articles</h2>
              <p className="text-2xl font-bold text-slate-900">{news.length}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Recent activity</h2>
              <p className="text-2xl font-bold text-slate-900">{activity.length}</p>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="px-6 py-3 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="h-4 w-4" /> Recent activity
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Entity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-600">{new Date(item.created_at).toLocaleString()}</td>
                      <td className="px-6 py-3 text-sm font-medium text-slate-900">{item.action}</td>
                      <td className="px-6 py-3 text-sm text-gray-600">{item.entity_type}</td>
                      <td className="px-6 py-3 text-sm text-gray-600">{item.entity_id ?? '—'}</td>
                    </tr>
                  ))}
                  {!activity.length && (
                    <tr><td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">No activity recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthorDashboard;

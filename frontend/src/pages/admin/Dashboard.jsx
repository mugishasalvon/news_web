import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((res) => {
        setStats(res.data.stats || {});
        setActivity(res.data.recentActivity || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back to the admin panel</p>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </div>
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

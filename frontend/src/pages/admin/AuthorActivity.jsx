import { useState, useEffect } from 'react';
import api from '../../services/api';

const AuthorActivity = () => {
  const [activities, setActivities] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAuthor, setFilterAuthor] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/authors/admin')
      .then((res) => setAuthors(res.data.data || []))
      .catch(() => setAuthors([]));
  }, []);

  const loadActivity = () => {
    setLoading(true);
    const params = filterAuthor ? `?author_id=${filterAuthor}` : '';
    api.get(`/authors/admin/activity${params}`)
      .then((res) => setActivities(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load activity'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadActivity();
  }, [filterAuthor]);

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;
  if (error) return <div className="p-6 text-center text-red-600">{error}</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Author Activity</h1>
          <p className="text-gray-600">View all activity performed by authors across the platform.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={filterAuthor}
            onChange={(e) => setFilterAuthor(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="">All authors</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          <button onClick={loadActivity} className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700">
            Refresh
          </button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Time</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Author</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Action</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Entity</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Entity ID</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Details</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-gray-600">{new Date(item.created_at).toLocaleString()}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">
                  {item.author_name || (item.admin_name ? `Admin: ${item.admin_name}` : '—')}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.action}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.entity_type}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.entity_id ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => {
                      try {
                        const details = item.details ? JSON.parse(item.details) : null;
                        alert(details ? JSON.stringify(details, null, 2) : 'No details');
                      } catch (err) {
                        alert(item.details || 'No details');
                      }
                    }}
                    className="text-xs text-brand-600 hover:text-brand-900 underline"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
            {!activities.length && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-500">No author activity found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuthorActivity;

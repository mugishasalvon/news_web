import { useState, useEffect } from 'react';
import api from '../../services/api';

const Analytics = () => {
  const [data, setData] = useState({ totalViews: 0, periodViews: 0, byDay: [], topArticles: [], ads: {} });
  const [range, setRange] = useState(7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get('/admin/analytics', { params: { range } })
      .then((res) => setData(res.data.data || {}))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, [range]);

  if (loading && !data.byDay.length) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;
  const maxDailyViews = Math.max(1, ...(data.byDay || []).map((day) => Number(day.views)));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <label className="text-sm text-gray-600">
          Reporting range
          <select
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            className="ml-2 rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-gray-500 text-sm">All-time Views</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{data.totalViews || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-gray-500 text-sm">Views in Last {range} Days</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{data.periodViews || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-gray-500 text-sm">Ad Click-through Rate</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{Number(data.ads?.clickThroughRate || 0).toFixed(2)}%</p>
          <p className="mt-1 text-xs text-gray-500">{data.ads?.clicks || 0} clicks / {data.ads?.impressions || 0} impressions</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Views by Day · {range} days</h2>
          <ul className="space-y-2">
            {(data.byDay || []).map((d) => (
              <li key={String(d.date)} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
                <span className="text-gray-600">{new Date(d.date).toLocaleDateString()}</span>
                <span className="h-2 overflow-hidden rounded bg-gray-100">
                  <span className="block h-full rounded bg-brand-600" style={{ width: `${(Number(d.views) / maxDailyViews) * 100}%` }} />
                </span>
                <span className="text-right font-medium">{d.views}</span>
              </li>
            ))}
            {!data.byDay?.length && <li className="text-sm text-gray-500">No views recorded in this period.</li>}
          </ul>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Top Articles</h2>
          <ul className="space-y-2">
            {(data.topArticles || []).map((a) => (
              <li key={a.id} className="flex justify-between text-sm">
                <span className="text-gray-600 truncate max-w-xs">{a.title}</span>
                <span className="font-medium">{a.views} views</span>
              </li>
            ))}
            {!data.topArticles?.length && <li className="text-sm text-gray-500">No article views recorded in this period.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

import { useState, useEffect } from 'react';
import api from '../../services/api';

const MediaLibrary = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dimensions, setDimensions] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    api.get('/admin/media')
      .then((res) => setMedia(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load media'))
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setError('Choose an image to upload');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await api.post('/admin/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (!response.data?.success || !response.data?.data?.url) {
        throw new Error('Upload did not complete');
      }
      const mediaResponse = await api.get('/admin/media');
      setMedia(mediaResponse.data.data || []);
      setFile(null);
      event.target.reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this media?')) return;
    try {
      await api.delete(`/admin/media/${id}`);
      setMedia((current) => current.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCopyUrl = async (item) => {
    try {
      await navigator.clipboard.writeText(new URL(item.url, window.location.origin).toString());
      setCopiedId(item.id);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to copy image URL');
    }
  };

  const visibleMedia = media.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesType = typeFilter === 'all' || item.mime === typeFilter;
    return matchesSearch && matchesType;
  });

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Media Library</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <form onSubmit={handleUpload} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          disabled={uploading}
          onChange={(event) => setFile(event.target.files?.[0] || null)}
          className="flex-1 text-sm text-gray-700"
        />
        <button
          type="submit"
          disabled={uploading}
          className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Upload image'}
        </button>
      </form>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search media"
          placeholder="Search images..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          aria-label="Filter by image type"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">All image types</option>
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </div>
      {visibleMedia.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visibleMedia.map((item) => {
            const isUsed = Boolean(Number(item.is_used));
            return (
              <article key={item.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="aspect-video bg-gray-100">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    onLoad={(event) => {
                      const imageSize = `${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}`;
                      setDimensions((current) => ({ ...current, [item.id]: imageSize }));
                    }}
                  />
                </div>
                <div className="space-y-2 p-4">
                  <h2 className="truncate text-sm font-semibold text-slate-900" title={item.name}>{item.name}</h2>
                  <p className="text-xs text-gray-600">
                    {item.mime} · {((item.size || 0) / 1024).toFixed(1)} KB
                    {dimensions[item.id] ? ` · ${dimensions[item.id]}` : ''}
                  </p>
                  <p className="truncate text-xs text-gray-500" title={item.url}>{item.url}</p>
                  <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item)}
                      className="text-sm font-medium text-brand-600 hover:text-brand-800"
                    >
                      {copiedId === item.id ? 'Copied' : 'Copy URL'}
                    </button>
                    <button
                      type="button"
                      disabled={isUsed}
                      title={isUsed ? 'This image is in use' : 'Delete image'}
                      onClick={() => handleDelete(item.id)}
                      className="text-sm text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:text-gray-400"
                    >
                      {isUsed ? 'In use' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500">
          No images match your search.
        </p>
      )}
    </div>
  );
};

export default MediaLibrary;

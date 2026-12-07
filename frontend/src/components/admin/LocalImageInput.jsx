import { useState } from 'react';
import api from '../../services/api';
import ThumbnailCropper from './ThumbnailCropper';

const LocalImageInput = ({
  value,
  onChange,
  label,
  positionX = 50,
  positionY = 50,
  onPositionChange,
  subdir = 'news',
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const focalX = Number.isFinite(positionX) ? positionX : 50;
  const focalY = Number.isFinite(positionY) ? positionY : 50;

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await api.post(`/admin/media?subdir=${encodeURIComponent(subdir)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = response.data?.data?.url;
      if (!response.data?.success || !imageUrl) {
        throw new Error('Image upload did not complete');
      }
      onChange(imageUrl);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        disabled={uploading}
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-700"
      />
      <p className="mt-1 text-xs text-gray-500">Choose a JPG, PNG, or WebP image up to 5 MB.</p>
      {uploading && <p role="status" className="mt-2 text-sm text-gray-600">Uploading thumbnail...</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      {value && (
        <div className="mt-3 space-y-4">
          <div>
            <ThumbnailCropper
              imageUrl={value}
              positionX={focalX}
              positionY={focalY}
              onPositionChange={onPositionChange}
              aspectRatio={16 / 9}
              viewportSize={{ width: 400, height: 225 }}
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Remove thumbnail
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocalImageInput;

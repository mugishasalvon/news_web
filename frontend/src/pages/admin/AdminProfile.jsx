import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LocalImageInput from '../../components/admin/LocalImageInput';

const AdminProfile = () => {
  const { user, userType, updateUser } = useAuth();
  const navigate = useNavigate();
  const isAuthor = userType === 'author';

  const [profile, setProfile] = useState({ name: '', email: '', avatar: '', bio: '', position: '', facebook_url: '', instagram_url: '', x_url: '', linkedin_url: '', youtube_url: '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    if (isAuthor) {
      api.get('/authors/auth/me')
        .then((response) => setProfile(response.data.author || {}))
        .catch((err) => setProfileError(err.response?.data?.message || 'Failed to load profile'))
        .finally(() => setLoading(false));
    } else {
      api.get('/admin/auth/me')
        .then((response) => setProfile(response.data.admin || {}))
        .catch((err) => setProfileError(err.response?.data?.message || 'Failed to load profile'))
        .finally(() => setLoading(false));
    }
  }, [isAuthor]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError('');
    setProfileMessage('');
    try {
      if (isAuthor) {
        const response = await api.patch('/authors/auth/me', profile);
        setProfile(response.data.author || response.data.data || profile);
        updateUser(response.data.author || response.data.data || user);
      } else {
        const response = await api.patch('/admin/auth/me', profile);
        setProfile(response.data.admin || response.data.data || profile);
        updateUser(response.data.admin || response.data.data || user);
      }
      setProfileMessage('Profile updated');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    setPasswordError('');
    setPasswordMessage('');
    try {
      if (isAuthor) {
        // Authors set password via admin or their own endpoint; password change for authors is handled by admin set-password
        setPasswordMessage('Contact an administrator to set your author password.');
      } else {
        const response = await api.post('/admin/auth/password', passwords);
        setPasswordMessage(response.data.message || 'Password changed successfully');
        setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="animate-pulse rounded-xl bg-gray-200 p-6 h-64" />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{isAuthor ? 'Author Profile' : 'Admin Profile'}</h1>
        <p className="mt-1 text-sm text-gray-600">Update your account details.</p>
      </div>
      <form onSubmit={saveProfile} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Profile details</h2>
        {profileError && <p role="alert" className="text-sm text-red-600">{profileError}</p>}
        {profileMessage && <p role="status" className="text-sm text-green-700">{profileMessage}</p>}
        <label className="block text-sm font-medium text-gray-700">
          Name
          <input
            required
            minLength={2}
            maxLength={100}
            value={profile.name || ''}
            onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Email
          <input
            required
            type="email"
            maxLength={255}
            value={profile.email || ''}
            onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </label>
        {isAuthor && (
          <>
            <label className="block text-sm font-medium text-gray-700">
              Position
              <input
                maxLength={100}
                value={profile.position || ''}
                onChange={(event) => setProfile((current) => ({ ...current, position: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Biography
              <textarea
                maxLength={5000}
                rows={3}
                value={profile.bio || ''}
                onChange={(event) => setProfile((current) => ({ ...current, bio: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
          </>
        )}
        <LocalImageInput
          value={profile.avatar || ''}
          onChange={(avatar) => setProfile((current) => ({ ...current, avatar }))}
          label="Profile photo"
          subdir={isAuthor ? 'authors' : 'admins'}
        />
        <button
          type="submit"
          disabled={savingProfile}
          className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {savingProfile ? 'Saving...' : 'Save profile'}
        </button>
      </form>

      {!isAuthor && (
        <form onSubmit={changePassword} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
          {passwordError && <p role="alert" className="text-sm text-red-600">{passwordError}</p>}
          {passwordMessage && <p role="status" className="text-sm text-green-700">{passwordMessage}</p>}
          <label className="block text-sm font-medium text-gray-700">
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={passwords.current_password}
              onChange={(event) => setPasswords((current) => ({ ...current, current_password: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            New password
            <input
              required
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={passwords.new_password}
              onChange={(event) => setPasswords((current) => ({ ...current, new_password: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
            <span className="mt-1 block text-xs font-normal text-gray-500">Use at least 12 characters.</span>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Confirm new password
            <input
              required
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={passwords.confirm_password}
              onChange={(event) => setPasswords((current) => ({ ...current, confirm_password: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {savingPassword ? 'Changing...' : 'Change password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminProfile;

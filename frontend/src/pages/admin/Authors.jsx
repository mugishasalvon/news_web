import { useState, useEffect } from 'react';
import api from '../../services/api';
import LocalImageInput from '../../components/admin/LocalImageInput';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';

const emptyAuthor = {
  name: '',
  email: '',
  bio: '',
  avatar: '',
  position: '',
  facebook_url: '',
  instagram_url: '',
  x_url: '',
  linkedin_url: '',
  youtube_url: '',
  is_active: true,
  role: 'news',
};

const Authors = () => {
  const { userType } = useAuth();
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyAuthor);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [setPasswordOpen, setSetPasswordOpen] = useState(false);
  const [passwordAuthor, setPasswordAuthor] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [settingPassword, setSettingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmType, setConfirmType] = useState('delete');
  const [confirming, setConfirming] = useState(false);
  const [setRoleOpen, setSetRoleOpen] = useState(false);
  const [roleAuthor, setRoleAuthor] = useState(null);
  const [roleValue, setRoleValue] = useState('news');
  const [settingRole, setSettingRole] = useState(false);
  const [roleError, setRoleError] = useState('');
  const [roleMessage, setRoleMessage] = useState('');

  const roleOptions = [
    ['news', 'News only'],
    ['stories_episodes', 'Stories & Episodes'],
    ['full', 'Full access'],
  ];

  useEffect(() => {
    api.get('/authors/admin')
      .then((res) => setAuthors(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load authors'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm(emptyAuthor);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const response = editingId
        ? await api.put(`/authors/${editingId}`, { ...form, role: form.role })
        : await api.post('/authors', { ...form, role: form.role });
      const savedAuthor = response.data.data;
      setAuthors((current) => {
        const next = editingId
          ? current.map((author) => author.id === editingId ? savedAuthor : author)
          : [...current, savedAuthor];
        return next.sort((a, b) => a.name.localeCompare(b.name));
      });
      setMessage(editingId ? 'Author updated' : 'Author added');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (author) => {
    setForm({ ...emptyAuthor, ...author, is_active: Boolean(Number(author.is_active)) });
    setEditingId(author.id);
    setError('');
    setMessage('');
  };

  const handleToggle = async (author) => {
    setError('');
    setConfirmTarget(author);
    setConfirmType('toggle');
    setConfirmOpen(true);
  };

  const handleDelete = (author) => {
    setError('');
    setConfirmTarget(author);
    setConfirmType('delete');
    setConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    setConfirming(true);
    try {
      if (confirmType === 'delete') {
        await api.delete(`/authors/${confirmTarget.id}`);
        setAuthors((current) => current.filter((item) => item.id !== confirmTarget.id));
        if (editingId === confirmTarget.id) resetForm();
        setMessage('Author deleted');
      } else if (confirmType === 'toggle') {
        const response = await api.put(`/authors/${confirmTarget.id}`, { is_active: !Boolean(Number(confirmTarget.is_active)) });
        setAuthors((current) => current.map((item) => item.id === confirmTarget.id ? response.data.data : item));
        setMessage('Author status updated');
      }
      setConfirmOpen(false);
      setConfirmTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setConfirming(false);
    }
  };

  const openSetPassword = (author) => {
    setPasswordAuthor(author);
    setNewPassword('');
    setPasswordError('');
    setPasswordMessage('');
    setSetPasswordOpen(true);
  };

  const closeSetPassword = () => {
    setSetPasswordOpen(false);
    setPasswordAuthor(null);
    setNewPassword('');
    setPasswordError('');
    setPasswordMessage('');
  };

  const handleSetPassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');
    if (!passwordAuthor) return;
    setSettingPassword(true);
    try {
      await api.put(`/authors/${passwordAuthor.id}/password`, { password: newPassword });
      setPasswordMessage('Password updated');
      setNewPassword('');
      setSettingPassword(false);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to set password');
      setSettingRole(false);
    }
  };

  const openSetRole = (author) => {
    setRoleAuthor(author);
    setRoleValue(author.role || 'news');
    setRoleError('');
    setRoleMessage('');
    setSetRoleOpen(true);
  };

  const closeSetRole = () => {
    setSetRoleOpen(false);
    setRoleAuthor(null);
    setRoleValue('news');
    setRoleError('');
    setRoleMessage('');
  };

  const handleSetRole = async (event) => {
    event.preventDefault();
    setRoleError('');
    setRoleMessage('');
    if (!roleAuthor) return;
    setSettingRole(true);
    try {
      await api.put(`/authors/${roleAuthor.id}/role`, { role: roleValue });
      setRoleMessage('Role updated');
      setAuthors((current) => current.map((item) => item.id === roleAuthor.id ? { ...item, role: roleValue } : item));
      setRoleValue('');
      setSettingRole(false);
    } catch (err) {
      setRoleError(err.response?.data?.message || 'Failed to set role');
      setSettingRole(false);
    }
  };

  if (loading) return <div className="p-6 animate-pulse bg-gray-200 rounded-xl h-64" />;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">Authors</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">{editingId ? 'Edit author' : 'Add author'}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Full name
            <input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Email
            <input required type="email" maxLength={150} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Position
            <input maxLength={100} value={form.position || ''} onChange={(event) => setForm({ ...form, position: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Biography
            <textarea maxLength={5000} rows={3} value={form.bio || ''} onChange={(event) => setForm({ ...form, bio: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
        </div>
        <LocalImageInput
          label="Profile photograph"
          subdir="authors"
          value={form.avatar || ''}
          onChange={(avatar) => setForm((current) => ({ ...current, avatar }))}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['facebook_url', 'Facebook'],
            ['instagram_url', 'Instagram'],
            ['x_url', 'X'],
            ['linkedin_url', 'LinkedIn'],
            ['youtube_url', 'YouTube'],
          ].map(([field, label]) => (
            <label key={field} className="text-sm font-medium text-gray-700">
              {label} URL
              <input type="url" value={form[field] || ''} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
          ))}
        </div>
        {editingId && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} />
            Active author
          </label>
        )}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add author'}
          </button>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-4 py-2 text-gray-700">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Author</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Email</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Role</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((author) => (
              <tr key={author.id} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{author.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{author.email}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${author.role === 'full' ? 'bg-purple-100 text-purple-700' : author.role === 'stories_episodes' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                    {author.role === 'news' ? 'News' : author.role === 'stories_episodes' ? 'Stories & Episodes' : 'Full'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{Number(author.is_active) ? 'Active' : 'Inactive'}</td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <button type="button" onClick={() => handleEdit(author)} className="text-sm text-brand-700 hover:text-brand-900">Edit</button>
                  <button type="button" onClick={() => openSetPassword(author)} className="text-sm text-purple-700 hover:text-purple-900">Set password</button>
                  <button type="button" onClick={() => openSetRole(author)} className="text-sm text-indigo-700 hover:text-indigo-900">Set role</button>
                  <button type="button" onClick={() => handleToggle(author)} className="text-sm text-gray-600 hover:text-gray-900">
                    {Number(author.is_active) ? 'Deactivate' : 'Activate'}
                  </button>
                  {userType !== 'author' && (
                    <button type="button" onClick={() => handleDelete(author)} className="text-sm text-red-600 hover:text-red-800">Delete</button>
                  )}
                </td>
              </tr>
            ))}
            {!authors.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No authors found.</td></tr>}
          </tbody>
        </table>
      </div>

      {setPasswordOpen && passwordAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={closeSetPassword}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900 mb-1">Set password for {passwordAuthor.name}</h2>
            <p className="text-sm text-gray-600 mb-4">{passwordAuthor.email}</p>
            {passwordError && <p role="alert" className="text-sm text-red-600 mb-4">{passwordError}</p>}
            {passwordMessage && <p role="status" className="text-sm text-green-700 mb-4">{passwordMessage}</p>}
            <form onSubmit={handleSetPassword} className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                New password
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </label>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={closeSetPassword} disabled={settingPassword} className="rounded-lg border px-4 py-2 text-gray-700 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={settingPassword} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
                  {settingPassword ? 'Setting...' : 'Set password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {setRoleOpen && roleAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={closeSetRole}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900 mb-1">Set role for {roleAuthor.name}</h2>
            <p className="text-sm text-gray-600 mb-4">{roleAuthor.email}</p>
            {roleError && <p role="alert" className="text-sm text-red-600 mb-4">{roleError}</p>}
            {roleMessage && <p role="status" className="text-sm text-green-700 mb-4">{roleMessage}</p>}
            <form onSubmit={handleSetRole} className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Role
                <select
                  required
                  value={roleValue}
                  onChange={(e) => setRoleValue(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                >
                  {roleOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  {roleValue === 'news' ? 'Can manage news only.' : roleValue === 'stories_episodes' ? 'Can manage stories and episodes only.' : 'Can manage all sections.'}
                </p>
              </label>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={closeSetRole} disabled={settingRole} className="rounded-lg border px-4 py-2 text-gray-700 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={settingRole} className="rounded-lg bg-brand-600 px-4 py-2 text-white transition hover:bg-brand-700 disabled:opacity-50">
                  {settingRole ? 'Setting...' : 'Set role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmOpen && confirmTarget && (
        <ConfirmDialog
          open={confirmOpen}
          title={confirmType === 'delete' ? 'Delete author' : 'Change author status'}
          message={confirmType === 'delete' ? `Are you sure you want to delete "${confirmTarget.name}"? This cannot be undone.` : `Are you sure you want to ${Boolean(Number(confirmTarget.is_active)) ? 'deactivate' : 'activate'} "${confirmTarget.name}"?`}
          confirmLabel={confirmType === 'delete' ? 'Delete author' : 'Confirm'}
          onConfirm={handleConfirmAction}
          onClose={() => { setConfirmOpen(false); setConfirmTarget(null); }}
          loading={confirming}
        />
      )}
    </div>
  );
};

export default Authors;

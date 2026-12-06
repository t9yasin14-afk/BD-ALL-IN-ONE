import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AdminLayout } from './AdminLayout';

interface AdminUserRow {
  id: number;
  email: string;
  fullName: string;
  isSuspended: boolean;
  emailVerified: boolean;
  createdAt: string;
  roles: string[];
}

export function AdminUsersPage() {
  const { lang, getToken, profile } = useApp();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        setNotice('Authentication session expired. Please sign in again.');
        return;
      }
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.items ?? []);
      } else {
        setNotice('Failed to load users.');
      }
    } catch {
      setNotice('Network error loading users.');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUser = async (id: number, payload: { isSuspended?: boolean; role?: string }) => {
    setNotice('');
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data.error || 'Failed to update user.');
        return;
      }
      setNotice('User permissions updated.');
      await loadUsers();
    } catch {
      setNotice('Network error updating user.');
    }
  };

  return (
    <AdminLayout title={lang === 'bn' ? 'ব্যবহারকারী ব্যবস্থাপনা' : 'User Management'}>
      <div className="space-y-4">
        {notice && <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{notice}</div>}

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading users...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const primaryRole = u.roles.includes('admin')
                    ? 'admin'
                    : u.roles.includes('moderator')
                    ? 'moderator'
                    : 'user';
                  const isSelf = u.id === profile?.id;

                  return (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{u.fullName || '—'}</div>
                        <div className="font-mono text-slate-500">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={primaryRole}
                          disabled={isSelf}
                          onChange={(e) => updateUser(u.id, { role: e.target.value })}
                          className="h-8 px-2 bg-white border border-slate-300 rounded disabled:opacity-50"
                        >
                          <option value="user">user</option>
                          <option value="moderator">moderator</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold ${
                            u.isSuspended ? 'text-[#D92638]' : 'text-[#006A4E]'
                          }`}
                        >
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 tabular-nums">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => updateUser(u.id, { isSuspended: !u.isSuspended })}
                            className={`px-3 py-1.5 rounded border text-xs font-medium ${
                              u.isSuspended
                                ? 'border-[#006A4E]/40 text-[#006A4E] hover:bg-emerald-50'
                                : 'border-red-300 text-red-700 hover:bg-red-50'
                            }`}
                          >
                            {u.isSuspended ? 'Restore' : 'Suspend'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

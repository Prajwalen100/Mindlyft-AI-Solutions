import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Search, Shield, Trash2 } from 'lucide-react';
import { adminFetch } from '../adminApi';
import { AdminModal, ConfirmDialog, StatusBadge, inputCls, labelCls } from '../components/AdminUi';

interface AdminAccountRow {
  id: number;
  fullName: string;
  email: string;
  roleId: number;
  roleSlug: string;
  roleName: string;
  isActive: boolean;
  lastLoginAt: string | null;
}

interface RolePerm {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canPublish: boolean;
}

interface RoleRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  permissions: RolePerm[];
}

interface ActivityRow {
  id: number;
  adminName: string;
  adminEmail: string;
  module: string;
  action: string;
  entityLabel: string;
  status: string;
  details: string;
  createdAt: string;
}

export function AdminUsersModule({
  currentAdminId,
  notify,
}: {
  currentAdminId: number;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [users, setUsers] = useState<AdminAccountRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAccountRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminAccountRow | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    try {
      const [uRes, rRes] = await Promise.all([
        adminFetch<{ users: AdminAccountRow[] }>('/api/admin/users'),
        adminFetch<{ roles: RoleRow[] }>('/api/admin/roles'),
      ]);
      setUsers(uRes.users);
      setRoles(rRes.roles);
      setSelectedRoleId((prev) => prev ?? rRes.roles.find((r) => r.slug !== 'super_admin')?.id ?? rRes.roles[0]?.id ?? null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load admin users.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setRoleId(roles.find((r) => r.slug === 'content_manager')?.id || roles[0]?.id || 1);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (u: AdminAccountRow) => {
    setEditing(u);
    setFullName(u.fullName);
    setEmail(u.email);
    setPassword('');
    setRoleId(u.roleId);
    setIsActive(u.isActive);
    setModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await adminFetch(`/api/admin/users/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            fullName,
            roleId,
            isActive,
            ...(password ? { password } : {}),
          }),
        });
        notify('success', `Updated admin "${fullName}".`);
      } else {
        await adminFetch('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, password, roleId, isActive }),
        });
        notify('success', `Created admin account "${email}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Admin account deleted.');
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const togglePerm = (module: string, field: keyof Omit<RolePerm, 'module'>) => {
    if (!selectedRole || selectedRole.slug === 'super_admin') return;
    setRoles((prev) =>
      prev.map((r) =>
        r.id === selectedRole.id
          ? {
              ...r,
              permissions: r.permissions.map((p) =>
                p.module === module ? { ...p, [field]: !p[field] } : p
              ),
            }
          : r
      )
    );
  };

  const savePermissions = async () => {
    if (!selectedRole) return;
    try {
      await adminFetch(`/api/admin/roles/${selectedRole.id}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissions: selectedRole.permissions }),
      });
      notify('success', `Saved permissions for role "${selectedRole.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update permissions.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">
            Admin Users &amp; Permissions
          </h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Manage admin accounts and module-level RBAC permissions (Super Admin, Content Manager, Editor, Viewer).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Admin User</span>
        </button>
      </div>

      {/* Admin Users Table */}
      <div className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2DCF3] text-[11px] font-semibold uppercase tracking-wider text-[#625985] bg-white/[0.02]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2F6] text-xs sm:text-sm">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-semibold text-[#171133]">{u.fullName}</td>
                  <td className="py-3 px-4 text-[#433A63]">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAE3F9] text-[#433A63] border border-[#C7B8EA]">
                      {u.roleName}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={u.isActive ? 'active' : 'inactive'} />
                  </td>
                  <td className="py-3 px-4 text-xs text-[#625985]">{u.lastLoginAt || 'Never'}</td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    {u.id !== currentAdminId && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permission Matrix */}
      <div className="rounded-2xl bg-white border border-[#E2DCF3] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#433A63]" />
            <h3 className="font-display font-bold text-base text-[#171133]">Role Permission Matrix</h3>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedRoleId ?? ''}
              onChange={(e) => setSelectedRoleId(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133]"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            {selectedRole && selectedRole.slug !== 'super_admin' && (
              <button
                type="button"
                onClick={savePermissions}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
              >
                Save Role Permissions
              </button>
            )}
          </div>
        </div>

        {selectedRole && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2DCF3] text-[#625985] uppercase text-[10px]">
                  <th className="py-2 px-3">Module</th>
                  <th className="py-2 px-3 text-center">View</th>
                  <th className="py-2 px-3 text-center">Create</th>
                  <th className="py-2 px-3 text-center">Edit</th>
                  <th className="py-2 px-3 text-center">Delete</th>
                  <th className="py-2 px-3 text-center">Publish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2F6]">
                {selectedRole.permissions.map((p) => (
                  <tr key={p.module}>
                    <td className="py-2 px-3 font-semibold text-[#171133] capitalize">{p.module}</td>
                    {(['canView', 'canCreate', 'canEdit', 'canDelete', 'canPublish'] as const).map(
                      (field) => (
                        <td key={field} className="py-2 px-3 text-center">
                          <input
                            type="checkbox"
                            disabled={selectedRole.slug === 'super_admin'}
                            checked={p[field]}
                            onChange={() => togglePerm(p.module, field)}
                            className="cursor-pointer disabled:opacity-50"
                          />
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal open={modalOpen} title={editing ? `Edit Admin: ${editing.email}` : 'Create Admin Account'} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div>
            <label className={labelCls}>Full Name *</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email *</label>
            <input type="email" required disabled={Boolean(editing)} value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} disabled:opacity-50`} />
          </div>
          <div>
            <label className={labelCls}>{editing ? 'New Password (leave blank to keep current)' : 'Password (min 8 chars) *'}</label>
            <input type="password" required={!editing} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Role</label>
            <select value={roleId} onChange={(e) => setRoleId(Number(e.target.value))} className={inputCls}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <span>Account Active</span>
          </label>
          <div className="pt-3 border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Admin</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Admin Account?"
        message={`Delete "${deleteTarget?.email}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function ActivityLogsModule({
  notify,
}: {
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [logs, setLogs] = useState<ActivityRow[]>([]);
  const [moduleFilter, setModuleFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ logs: ActivityRow[] }>(
        `/api/admin/activity-logs?module=${encodeURIComponent(moduleFilter)}&search=${encodeURIComponent(search)}`
      );
      setLogs(data.logs);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load logs.');
    }
  }, [moduleFilter, search, notify]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-[#171133]">Change History</h2>
        <p className="text-xs sm:text-sm text-[#625985]">
          Every change made in this panel: who did it, what changed and when.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#625985] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by admin, entity, or action..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border border-[#DCD5F0] text-xs text-[#171133]"
        >
          <option value="">All Modules</option>
          <option value="pages">Pages</option>
          <option value="sections">Sections</option>
          <option value="portfolio">Portfolio</option>
          <option value="products">Products</option>
          <option value="services">Services</option>
          <option value="rnd">R&amp;D</option>
          <option value="team">Team</option>
          <option value="events">Events</option>
          <option value="navigation">Navigation</option>
          <option value="media">Media</option>
          <option value="seo">SEO</option>
          <option value="settings">Settings</option>
          <option value="users">Users</option>
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2DCF3] text-[11px] font-semibold uppercase tracking-wider text-[#625985] bg-white/[0.02]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Content Changed</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2F6] text-xs">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-mono text-[#625985] whitespace-nowrap">{l.createdAt}</td>
                  <td className="py-3 px-4 text-[#171133] font-medium">{l.adminName}</td>
                  <td className="py-3 px-4 uppercase text-[#5A3B8C] font-semibold">{l.module}</td>
                  <td className="py-3 px-4 text-[#433A63]">{l.action}</td>
                  <td className="py-3 px-4 text-[#171133]">
                    <div>{l.entityLabel}</div>
                    {l.details && <div className="text-[11px] text-[#625985]">{l.details}</div>}
                  </td>
                  <td className="py-3 px-4"><StatusBadge status={l.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

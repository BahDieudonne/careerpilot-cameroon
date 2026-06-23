import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiSearch, FiUserX, FiUserCheck, FiTrash2, FiChevronDown } from 'react-icons/fi';
import { timeAgo } from '../../utils/constants';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedUser, setExpandedUser] = useState(null);
  const [actioning, setActioning] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { search, role: roleFilter, status: statusFilter, page, limit: 20 } });
      setUsers(data.data);
      setTotal(data.total);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { const t = setTimeout(fetchUsers, 300); return () => clearTimeout(t); }, [search, roleFilter, statusFilter, page]);

  const handleSuspend = async (id, name) => {
    if (!confirm(`Suspend ${name}? They won't be able to log in.`)) return;
    setActioning(id);
    try {
      await api.patch(`/admin/users/${id}/suspend`);
      toast.success(`${name} suspended`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    } finally {
      setActioning(null);
    }
  };

  const handleActivate = async (id, name) => {
    setActioning(id);
    try {
      await api.patch(`/admin/users/${id}/activate`);
      toast.success(`${name} activated`);
      fetchUsers();
    } catch (_) { toast.error('Failed'); }
    finally { setActioning(null); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`PERMANENTLY delete ${name}? This cannot be undone.`)) return;
    setActioning(id);
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      setUsers(users.filter((u) => u._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    } finally {
      setActioning(null);
    }
  };

  const ROLE_COLORS = { admin: 'badge-red', employer: 'badge-blue', jobseeker: 'badge-green' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">User Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{total.toLocaleString()} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-48 relative">
          <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email..." className="input-field pl-9 py-2 text-sm" />
        </div>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="input-field py-2 text-sm w-auto">
          <option value="">All Roles</option>
          <option value="jobseeker">Job Seekers</option>
          <option value="employer">Employers</option>
          <option value="admin">Admins</option>
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field py-2 text-sm w-auto">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user._id} className={`card overflow-hidden transition-all ${user.isSuspended ? 'opacity-70 border-red-200 dark:border-red-900/50' : ''}`}>
              <div
                className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                onClick={() => setExpandedUser(expandedUser === user._id ? null : user._id)}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center font-bold text-primary-600 dark:text-primary-400 flex-shrink-0">
                    {user.fullName?.[0]}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{user.fullName}</p>
                    <span className={ROLE_COLORS[user.role] || 'badge-gray'}>{user.role}</span>
                    {user.isSuspended && <span className="badge-red">Suspended</span>}
                    {user.isEmailVerified && <span className="text-green-500 text-xs">âœ“ Verified</span>}
                  </div>
                  <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                    <span>{user.email}</span>
                    <span>Joined {timeAgo(user.createdAt)}</span>
                    {user.region && <span>ðŸ“ {user.region}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  {user.isSuspended ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleActivate(user._id, user.fullName); }}
                      disabled={actioning === user._id}
                      className="p-2 rounded-lg text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors disabled:opacity-50"
                      title="Activate"
                    >
                      <FiUserCheck size={16} />
                    </button>
                  ) : user.role !== 'admin' ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleSuspend(user._id, user.fullName); }}
                      disabled={actioning === user._id}
                      className="p-2 rounded-lg text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors disabled:opacity-50"
                      title="Suspend"
                    >
                      <FiUserX size={16} />
                    </button>
                  ) : null}
                  {user.role !== 'admin' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(user._id, user.fullName); }}
                      disabled={actioning === user._id}
                      className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  )}
                  <FiChevronDown size={14} className={`text-slate-400 transition-transform ${expandedUser === user._id ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {expandedUser === user._id && (
                <div className="border-t border-slate-100 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-800/50 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div><p className="text-slate-400 mb-0.5">Phone</p><p className="text-slate-700 dark:text-slate-300 font-medium">{user.phone || 'â€”'}</p></div>
                  <div><p className="text-slate-400 mb-0.5">Education</p><p className="text-slate-700 dark:text-slate-300 font-medium">{user.educationLevel || 'â€”'}</p></div>
                  <div><p className="text-slate-400 mb-0.5">Experience</p><p className="text-slate-700 dark:text-slate-300 font-medium">{user.experienceLevel || 'â€”'}</p></div>
                  <div><p className="text-slate-400 mb-0.5">Profile</p><p className="text-slate-700 dark:text-slate-300 font-medium">{user.profileCompleteness || 0}% complete</p></div>
                  {user.skills?.length > 0 && (
                    <div className="col-span-2 md:col-span-4">
                      <p className="text-slate-400 mb-1.5">Skills</p>
                      <div className="flex flex-wrap gap-1">{user.skills.slice(0, 8).map((s) => <span key={s} className="px-2 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-slate-600 dark:text-slate-300">{s}</span>)}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {Math.ceil(total / 20) > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(page - 1)} disabled={page === 1} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
          <span className="flex items-center text-sm text-slate-600 dark:text-slate-400 px-3">Page {page} of {Math.ceil(total / 20)}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= Math.ceil(total / 20)} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;



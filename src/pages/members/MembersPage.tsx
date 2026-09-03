import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Mail, Phone, Clock, Search, ShieldCheck, Trash2, RefreshCw, AlertTriangle, CheckCircle2, UserX } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';

export const MembersPage: React.FC = () => {
  const { users, currentUser, refreshMembers, deleteMember } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const filtered = users.filter(u => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'All' || u.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshMembers();
    setIsRefreshing(false);
    setActionNotice({ type: 'success', message: 'Members roster synchronized with live database.' });
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;
    setIsDeleting(true);
    const res = await deleteMember(memberToDelete.id);
    setIsDeleting(false);
    if (res.success) {
      setActionNotice({ type: 'success', message: res.message || `Member ${memberToDelete.fullName} removed.` });
      setMemberToDelete(null);
    } else {
      setActionNotice({ type: 'error', message: res.error || 'Failed to delete member.' });
    }
    setTimeout(() => setActionNotice(null), 4000);
  };

  const canDeleteMembers = currentUser?.role === 'Super Admin' || currentUser?.role === 'Club Head' || currentUser?.role === 'Core Team Lead';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Registered Members Roster</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              {users.length} Registered
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            View all students and coordinators registered in the Vector Stack database. Filter by department or search by roll email.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors disabled:opacity-50"
            title="Refresh list from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>Sync</span>
          </button>
          <Link
            to="/skills-verification"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Skill Proofs</span>
          </Link>
        </div>
      </div>

      {/* Action Notice */}
      {actionNotice && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
            actionNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {actionNotice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-medium">{actionNotice.message}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search registered members by name or smail ID..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={deptFilter}
          onChange={e => setDeptFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-700 text-xs w-full sm:w-auto"
        >
          <option value="All">All Departments ({users.length})</option>
          <option value="Core Team">Core Team</option>
          <option value="Software & AI">Software & AI</option>
          <option value="Media & Design">Media & Design</option>
          <option value="Robotics & Hardware">Robotics & Hardware</option>
          <option value="Events & Operations">Events & Operations</option>
        </select>
      </div>

      {/* Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(u => {
          const isCurrent = currentUser?.id === u.id;
          return (
            <div key={u.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3 relative group">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={u.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                    alt={u.fullName}
                    className="w-11 h-11 rounded-xl object-cover ring-2 ring-slate-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-slate-900 text-sm truncate">{u.fullName}</h3>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-700">
                          You
                        </span>
                      )}
                    </div>
                    <span className="inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900">
                      {u.role}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">{u.department} • Year {u.academicYear}</p>
                  </div>
                </div>

                {/* Delete button (accessible to Admins or for deleting test members) */}
                {canDeleteMembers && !isCurrent && (
                  <button
                    type="button"
                    onClick={() => setMemberToDelete(u)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title={`Delete registration for ${u.fullName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate font-mono text-[11px] text-slate-700">{u.email}</span>
                </div>
                {u.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{u.phone}</span>
                  </div>
                )}
                {u.joinedDate && (
                  <div className="text-[10px] text-slate-400">
                    Registered: {new Date(u.joinedDate).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-50">
                <Link to="/availability" className="text-[11px] font-semibold text-amber-700 hover:underline flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Schedule
                </Link>
                <Link to="/roles" className="text-[11px] font-bold text-blue-600 hover:underline">
                  Permissions →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <UserX className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">No registered members match your search</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or reset the department filter to view all club members.
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {memberToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Member Registration</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
              <p className="text-slate-500 text-[11px] font-semibold">User Details:</p>
              <p className="font-bold text-slate-900 text-sm">{memberToDelete.fullName}</p>
              <p className="font-mono text-slate-600 text-xs">{memberToDelete.email}</p>
              <p className="text-slate-500 text-[11px] mt-1">{memberToDelete.department} • Role: {memberToDelete.role}</p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Deleting this member will permanently remove their credentials from the database. They will no longer be able to sign in, and their roll email will become available for new registration.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 shadow-xs"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

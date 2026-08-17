import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { usersAPI } from '../../services/api';
import { Badge, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await usersAPI.getAdmin();
      setUsers(res.data.data);
    } catch (e) {
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (id: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'banned' : 'active';
      await usersAPI.toggleStatus(id, newStatus);
      toast.success(`User status updated to ${newStatus}`);
      fetchUsers();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-black text-slate-900">Customers</h1>
        <p className="text-slate-500">Manage registered users and accounts.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>User</th>
              <th>Contact</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                      {u.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-slate-800">{u.name}</span>
                  </div>
                </td>
                <td>
                  <p className="text-sm text-slate-800">{u.email}</p>
                  <p className="text-xs text-slate-500">{u.phone}</p>
                </td>
                <td><Badge variant={u.role === 'admin' ? 'info' : 'default'}>{u.role}</Badge></td>
                <td><Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge></td>
                <td className="text-slate-500 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="text-right">
                  {u.role !== 'admin' && (
                    <button 
                      onClick={() => toggleStatus(u.id, u.status)}
                      className={`p-2 rounded-lg transition-colors ${u.status === 'active' ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}
                      title={u.status === 'active' ? 'Ban User' : 'Unban User'}
                    >
                      {u.status === 'active' ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;

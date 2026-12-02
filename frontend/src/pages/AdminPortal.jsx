import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, Users, FileText, Store, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AdminPortal = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = () => {
    setLoading(true);
    Promise.all([
      api.getAdminOverview(),
      api.getUsers(),
      api.getAuditLogs()
    ]).then(([ovRes, userRes, logRes]) => {
      if (ovRes.success) setOverview(ovRes.data);
      if (userRes.success) setUsersList(userRes.data || []);
      if (logRes.success) setAuditLogs(logRes.data || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadAdminData();
  }, [user]);

  const handleApproveSeller = async (sellerId, action) => {
    try {
      const res = await api.approveSeller(sellerId, action);
      if (res.success) {
        alert(res.message);
        loadAdminData();
      }
    } catch (err) {
      alert("Failed to process seller application.");
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const res = await api.updateUserRole(userId, newRole);
      if (res.success) {
        alert(res.message);
        loadAdminData();
      } else {
        alert(res.message || "Failed to update role.");
      }
    } catch (err) {
      alert("Failed to update user role.");
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400 text-sm">Please sign in as Admin to view this page.</p>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open-auth'))}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="text-center py-20 space-y-4 max-w-md mx-auto">
        <ShieldCheck className="w-12 h-12 text-rose-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-100">Admin Access Required</h2>
        <p className="text-xs text-slate-400">Only platform administrators can access this page.</p>
      </div>
    );
  }

  if (loading) return <div className="text-center py-20 text-slate-400">Loading Admin Control Center...</div>;

  const metrics = overview?.metrics || {
    totalRevenue: 0, platformCommission: 0, totalOrders: 0, totalCustomers: 0,
    totalSellers: 0, totalProducts: 0, pendingSellerApprovals: 0
  };

  return (
    <div className="space-y-8 pb-16">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border-rose-500/30">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/40">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-100">Admin Control Panel</h1>
            <p className="text-xs text-slate-400 mt-0.5">Approve sellers, manage roles, monitor risk</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Registered Users</div>
          <div className="text-2xl font-black text-cyan-400">{usersList.length}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Approved Sellers</div>
          <div className="text-2xl font-black text-emerald-400">{metrics.totalSellers}</div>
          <div className="text-[10px] text-amber-400 font-bold mt-1">{metrics.pendingSellerApprovals} pending</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Orders</div>
          <div className="text-2xl font-black text-indigo-400">{metrics.totalOrders}</div>
          <div className="text-[10px] text-slate-500 mt-1">Revenue: ৳{metrics.totalRevenue?.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Products</div>
          <div className="text-2xl font-black text-purple-400">{metrics.totalProducts}</div>
        </div>
      </div>

      <section className="glass-card p-6 rounded-2xl border-amber-500/30 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="font-bold text-amber-300 text-base flex items-center gap-2">
            <Store className="w-5 h-5 text-amber-400" /> Pending Seller Applications
          </h3>
        </div>

        {overview?.pendingSellers && overview.pendingSellers.length > 0 ? (
          <div className="space-y-3">
            {overview.pendingSellers.map((sel) => (
              <div key={sel._id || sel.id} className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-bold text-slate-100 text-sm">Store: "{sel.storeName}"</div>
                  <div className="text-slate-300 mt-0.5">
                    Applicant: <strong>{sel.userId?.name || sel.userName || 'Unknown'}</strong> ({sel.userId?.email || sel.userEmail})
                  </div>
                  {sel.description && <div className="text-slate-400 text-[11px] italic mt-1">"{sel.description}"</div>}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleApproveSeller(sel._id || sel.id, 'approve')}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleApproveSeller(sel._id || sel.id, 'reject')}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 text-xs font-bold border border-rose-500/40"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 italic">
            No pending seller requests.
          </div>
        )}
      </section>

      <section className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-400" /> User Management
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Seller Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {usersList.map((u) => (
                <tr key={u._id || u.id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-3 font-bold text-slate-200">{u.name}</td>
                  <td className="py-3 px-3 text-slate-300">{u.email}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${u.role === 'admin' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                      u.role === 'seller' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                        'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-400 capitalize">{u.sellerStatus || 'none'}</td>
                  <td className="py-3 px-3 text-right space-x-1">
                    {u.role !== 'seller' && (
                      <button
                        onClick={() => handleUpdateRole(u._id || u.id, 'seller')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 font-bold text-[10px] border border-emerald-500/40"
                      >
                        Make Seller
                      </button>
                    )}
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleUpdateRole(u._id || u.id, 'admin')}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 font-bold text-[10px] border border-rose-500/40"
                      >
                        Make Admin
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" /> Audit Trail
        </h3>

        <div className="space-y-2 text-xs max-h-60 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log._id || log.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-cyan-400">{log.action}</span>
                <span className="text-slate-300 ml-2">— {log.details}</span>
              </div>
              <span className="text-[10px] text-slate-500">{new Date(log.createdAt || log.timestamp).toLocaleString()}</span>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <div className="text-slate-500 italic text-center py-4">No audit entries yet.</div>
          )}
        </div>
      </section>

    </div>
  );
};
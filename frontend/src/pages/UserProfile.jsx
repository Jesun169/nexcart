import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, CheckCircle2, Clock, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const UserProfile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [storeName, setStoreName] = useState('');
  const [storeDesc, setStoreDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400 text-sm">Please sign in to view your profile.</p>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open-auth'))}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleApplySeller = async (e) => {
    e.preventDefault();
    if (!storeName.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.requestSellerStatus(storeName, storeDesc);
      if (res.success) {
        alert("Seller application submitted! An admin will review it.");
        window.location.reload();
      } else {
        alert(res.message || "Failed to submit seller request.");
      }
    } catch (err) {
      alert("Error submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">

      <div className="glass-panel p-6 rounded-2xl border-slate-800 flex items-center gap-6">
        <img
          src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"}
          alt={user.name}
          className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-400 shadow-xl"
        />
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-100">{user.name}</h1>
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase">
              {user.role}
            </span>
          </div>
          <div className="text-xs text-slate-400">{user.email}</div>
          <div className="text-[11px] text-slate-500">Registered Platform Member</div>
        </div>
      </div>

      <section className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Store className="w-5 h-5 text-emerald-400" /> Seller Account Status
          </h2>
        </div>

        {user.role === 'seller' || user.sellerStatus === 'approved' ? (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Approved Seller Store
            </div>
            <p className="text-slate-300">
              Your store is approved. You can publish products, set stock thresholds, and view sales revenue metrics.
            </p>
            <button
              onClick={() => navigate('/seller')}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
            >
              Open Seller Portal →
            </button>
          </div>
        ) : user.sellerStatus === 'pending' ? (
          <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Clock className="w-5 h-5 text-amber-400 animate-pulse" /> Application Pending Approval
            </div>
            <p className="text-slate-300">
              Your application is in the Admin Approval Queue. An admin must approve it before you can sell.
            </p>
          </div>
        ) : (
          <form onSubmit={handleApplySeller} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
              <strong>Want to sell on NexCart?</strong> Fill out your store details to submit a seller privilege request.
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Store / Business Name:</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Apex Electronics Ltd"
                className="w-full glass-input px-3 py-2 rounded-xl"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Store Description:</label>
              <textarea
                rows={3}
                value={storeDesc}
                onChange={(e) => setStoreDesc(e.target.value)}
                placeholder="Tell the admin what products you plan to list..."
                className="w-full glass-input px-3 py-2 rounded-xl"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !storeName.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-40"
            >
              <Send className="w-4 h-4" /> Submit Seller Application
            </button>
          </form>
        )}
      </section>

    </div>
  );
};
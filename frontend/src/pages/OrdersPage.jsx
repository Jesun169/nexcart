import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { OrderTimeline } from '../components/OrderTimeline';

export const OrdersPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api.getUserOrders().then(res => {
      if (res.success) setOrders(res.data || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400 text-sm">Please sign in to view your orders.</p>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open-auth'))}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      <div className="glass-panel p-6 rounded-2xl border-slate-800">
        <h1 className="text-3xl font-black text-slate-100 tracking-tight">Order History</h1>
        <p className="text-xs text-slate-400 mt-1">Track status timelines and delivery</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl border-slate-800 text-slate-400 text-xs">
          No orders yet.
          <button onClick={() => navigate('/shop')} className="ml-2 text-cyan-400 font-bold hover:underline">
            Browse catalog →
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const orderId = order._id || order.id;
            return (
              <div key={orderId} className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <div className="font-extrabold text-sm text-cyan-400">Order #{orderId?.slice(-8)}</div>
                    <div className="text-[11px] text-slate-400">
                      Placed {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                      {order.orderStatus}
                    </span>
                    <span className="text-sm font-black text-slate-100">৳{order.totalAmount?.toLocaleString()}</span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 border border-slate-700"
                    >
                      Track <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                      <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-200 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {item.quantity}x • ৳{item.price?.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl glass-panel p-6 rounded-2xl border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-100 text-base">
                  Order #{selectedOrder._id?.slice(-8) || selectedOrder.id}
                </h3>
                <p className="text-xs text-slate-400">
                  Payment: {selectedOrder.paymentMethod} • Trx: {selectedOrder.transactionId}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <OrderTimeline timeline={selectedOrder.timeline} currentStatus={selectedOrder.orderStatus} />

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2">
              <div className="font-bold text-slate-300">Dispatch Log:</div>
              {selectedOrder.timeline?.map((t, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px]">
                  <span className="text-cyan-400 font-semibold">{t.status}:</span>
                  <span className="text-slate-300">{t.note}</span>
                  <span className="text-slate-500 text-[10px]">{new Date(t.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Store, Plus, Package, Trash2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SellerPortal = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Electronics & Gadgets',
    price: '',
    originalPrice: '',
    stock: '',
    description: '',
    images: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800'
  });

  const loadSellerData = () => {
    setLoading(true);
    Promise.all([
      api.getSellerDashboard(),
      api.getSellerInventory()
    ]).then(([dashRes, invRes]) => {
      if (dashRes.success) setDashboard(dashRes.data);
      if (invRes.success) setInventory(invRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.role !== 'seller' && user?.role !== 'admin') return;
    loadSellerData();
  }, [user]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price || !newProd.stock) return;

    try {
      const res = await api.createProduct({
        ...newProd,
        price: Number(newProd.price),
        originalPrice: newProd.originalPrice ? Number(newProd.originalPrice) : undefined,
        stock: Number(newProd.stock),
        images: [newProd.images]
      });
      if (res.success) {
        alert("Product created successfully!");
        setShowAddModal(false);
        setNewProd({
          name: '',
          category: 'Electronics & Gadgets',
          price: '',
          originalPrice: '',
          stock: '',
          description: '',
          images: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800'
        });
        loadSellerData();
      } else {
        alert(res.message || "Failed to create product.");
      }
    } catch (err) {
      alert("Error publishing product.");
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Delete "${productName}"?`)) return;
    try {
      const res = await api.deleteProduct(productId);
      if (res.success) {
        alert(res.message);
        loadSellerData();
      } else {
        alert(res.message || "Failed to delete.");
      }
    } catch (err) {
      alert("Failed to delete product.");
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, newStatus, `Updated to ${newStatus} by Seller`);
      if (res.success) {
        alert(`Order updated to ${newStatus}`);
        loadSellerData();
      } else {
        alert(res.message || "Failed to update.");
      }
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400 text-sm">Please sign in to access the Seller Portal.</p>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open-auth'))}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (user.role !== 'seller' && user.role !== 'admin') {
    return (
      <div className="text-center py-20 space-y-4 max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-100">Seller Access Required</h2>
        <p className="text-xs text-slate-400">You need an approved seller account to view this page. Apply from your profile.</p>
      </div>
    );
  }

  if (loading) return <div className="text-center py-20 text-slate-400">Loading Seller Dashboard...</div>;

  const metrics = dashboard?.metrics || { grossSales: 0, platformCommission: 0, netEarnings: 0, totalOrders: 0, totalProducts: 0 };

  return (
    <div className="space-y-8 pb-16">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border-emerald-500/30">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-100">{dashboard?.storeName || 'Store Dashboard'}</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Status: <span className="text-emerald-400 font-bold uppercase">{dashboard?.status || 'Approved'}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Gross Sales</div>
          <div className="text-2xl font-black text-cyan-400">৳{metrics.grossSales?.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Commission (5%)</div>
          <div className="text-2xl font-black text-rose-400">৳{metrics.platformCommission?.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Net Earnings</div>
          <div className="text-2xl font-black text-emerald-400">৳{metrics.netEarnings?.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-slate-800">
          <div className="text-xs text-slate-400 font-semibold mb-1">Active Products</div>
          <div className="text-2xl font-black text-indigo-400">{inventory?.items?.length || metrics.totalProducts}</div>
        </div>
      </div>

      <section className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" /> Inventory & Stock
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3">Stock</th>
                <th className="py-2.5 px-3">Days Remaining</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {inventory?.items?.map((item) => (
                <tr key={item.productId} className="hover:bg-slate-900/60">
                  <td className="py-3 px-3 font-bold text-slate-200">{item.productName}</td>
                  <td className="py-3 px-3 font-semibold text-slate-300">{item.availableStock} units</td>
                  <td className="py-3 px-3 font-extrabold text-cyan-400">{item.daysRemaining} days</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.stockStatus === 'LOW_STOCK' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                        item.stockStatus === 'CRITICAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                          'bg-emerald-500/20 text-emerald-300'
                      }`}>
                      {item.stockStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => handleDeleteProduct(item.productId, item.productName)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {(!inventory?.items || inventory.items.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-slate-500 italic">No products yet. Click "Add Product" to get started.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-base">Recent Orders</h3>
        <div className="space-y-3">
          {dashboard?.recentOrders && dashboard.recentOrders.length > 0 ? (
            dashboard.recentOrders.map((ord) => (
              <div key={ord._id || ord.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-bold text-cyan-400">Order #{ord._id?.slice(-8) || ord.id}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Total: ৳{ord.totalAmount?.toLocaleString()} • Status: <strong className="text-slate-200">{ord.orderStatus}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {['Processing', 'Shipped', 'Delivered'].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateOrderStatus(ord._id || ord.id, st)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold border border-slate-700"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-slate-400 italic">No active orders yet.</div>
          )}
        </div>
      </section>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-xl glass-panel p-6 rounded-2xl border border-emerald-500/30 space-y-4">
            <h3 className="font-bold text-slate-100 text-base">Publish New Product</h3>
            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Product Title:</label>
                <input type="text" required value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" placeholder="e.g. Wireless Ergonomic Mouse" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Category:</label>
                  <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl text-slate-100">
                    <option value="Electronics & Gadgets" className="bg-slate-900">Electronics & Gadgets</option>
                    <option value="Fashion & Apparel" className="bg-slate-900">Fashion & Apparel</option>
                    <option value="Home & Kitchen" className="bg-slate-900">Home & Kitchen</option>
                    <option value="Sports & Fitness" className="bg-slate-900">Sports & Fitness</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Selling Price (BDT):</label>
                  <input type="number" required value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" placeholder="e.g. 2500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Original Price (optional):</label>
                  <input type="number" value={newProd.originalPrice} onChange={(e) => setNewProd({ ...newProd, originalPrice: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" placeholder="e.g. 3000" />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Initial Stock:</label>
                  <input type="number" required value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" placeholder="e.g. 25" />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Image URL:</label>
                <input type="text" value={newProd.images} onChange={(e) => setNewProd({ ...newProd, images: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Description:</label>
                <textarea rows={3} value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="w-full glass-input px-3 py-2 rounded-xl" />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold">
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
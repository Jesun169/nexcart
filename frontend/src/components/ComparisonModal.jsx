import React from 'react';
import { X, Check, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const ComparisonModal = ({ isOpen, onClose, items = [] }) => {
  const { addToCart } = useCart();

  if (!isOpen || items.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-5xl glass-panel rounded-2xl border border-cyan-500/30 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              Side-by-Side Product Comparison
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                {items.length} Items Selected
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">Comparing technical specifications, ratings, prices, and availability</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((prod) => (
            <div key={prod.id} className="glass-card rounded-xl p-4 flex flex-col justify-between border-slate-700/80">
              <div>
                <img src={prod.images?.[0]} alt={prod.name} className="w-full h-44 rounded-lg object-cover mb-4" />
                <div className="font-bold text-slate-100 text-base mb-1">{prod.name}</div>
                <div className="text-xs text-slate-400 mb-2">By {prod.brand} • {prod.sellerName}</div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg font-extrabold text-cyan-400">৳{prod.price?.toLocaleString()}</span>
                  {prod.originalPrice > prod.price && (
                    <span className="text-xs text-slate-500 line-through">৳{prod.originalPrice?.toLocaleString()}</span>
                  )}
                  <span className="ml-auto text-xs text-amber-400 flex items-center gap-1 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {prod.rating}
                  </span>
                </div>

                {/* Specs Table */}
                <div className="space-y-2 border-t border-slate-800 pt-3 text-xs">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Specifications</div>
                  {prod.specifications && Object.entries(prod.specifications).map(([key, val]) => (
                    <div key={key} className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">{key}:</span>
                      <span className="text-slate-200 font-medium text-right">{val}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Stock Availability:</span>
                    <span className={`font-bold ${prod.stock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {prod.stock > 0 ? `${prod.stock} Units In Stock` : 'Out of Stock'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => { addToCart(prod); onClose(); }}
                className="mt-6 w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Sparkles, ShieldCheck, Truck, RefreshCw, Lock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-20 border-t border-slate-800/80 glass-panel bg-slate-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Features Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-slate-800/80">
          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200">Express Delivery</div>
              <div className="text-[11px] text-slate-400">Guaranteed nationwide shipping</div>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200">Verified Sellers</div>
              <div className="text-[11px] text-slate-400">100% Admin audited products</div>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200">Secure Payment</div>
              <div className="text-[11px] text-slate-400">bKash, SSLCommerz & Cards</div>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-10 h-10 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200">Easy Returns</div>
              <div className="text-[11px] text-slate-400">7-day hassle-free refund policy</div>
            </div>
          </div>
        </div>

        {/* Bottom credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>NexCart — Intelligent Multi-Vendor E-Commerce Platform © 2026. Production Ready.</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer">Seller Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

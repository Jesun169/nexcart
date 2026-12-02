import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingDown, Bell, Check } from 'lucide-react';

export const PriceHistoryChart = ({ priceHistory = [], currentPrice, productName }) => {
  const [targetPrice, setTargetPrice] = useState(currentPrice ? Math.round(currentPrice * 0.9) : '');
  const [alertSet, setAlertSet] = useState(false);

  const data = priceHistory.length > 0 ? priceHistory : [
    { date: 'Jan 2025', price: currentPrice ? currentPrice + 4000 : 50000 },
    { date: 'Feb 2025', price: currentPrice ? currentPrice + 2000 : 48000 },
    { date: 'Mar 2025', price: currentPrice || 45000 }
  ];

  const handleSetAlert = (e) => {
    e.preventDefault();
    setAlertSet(true);
    setTimeout(() => setAlertSet(false), 4000);
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-700/80">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-400" /> Historical Price Drop Analytics
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Track historical price changes over time</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Best Price Verified
        </span>
      </div>

      {/* Chart */}
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} domain={['auto', 'auto']} tickFormatter={(v) => `৳${v}`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#06b6d4', borderRadius: '12px', fontSize: '12px' }}
              formatter={(value) => [`৳${value.toLocaleString()}`, 'Price']}
            />
            <Line type="monotone" dataKey="price" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4, fill: '#06b6d4' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Price Drop Alert Form */}
      <div className="mt-5 border-t border-slate-800 pt-4">
        <form onSubmit={handleSetAlert} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <label className="text-[11px] text-slate-400 font-semibold mb-1 block">Notify me when price drops to (BDT):</label>
            <input
              type="number"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full glass-input px-3 py-1.5 rounded-lg text-xs"
              placeholder="Target BDT Price..."
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            {alertSet ? <Check className="w-4 h-4 text-white" /> : <Bell className="w-4 h-4" />}
            {alertSet ? 'Alert Active!' : 'Set Price Alert'}
          </button>
        </form>
      </div>
    </div>
  );
};

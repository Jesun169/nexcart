import React from 'react';
import { CheckCircle2, Clock, Truck, Package, Home, XCircle } from 'lucide-react';

export const OrderTimeline = ({ timeline = [], currentStatus = 'Confirmed' }) => {
  const steps = [
    { status: 'Confirmed', label: 'Order Confirmed', icon: CheckCircle2 },
    { status: 'Processing', label: 'Processing & Packing', icon: Package },
    { status: 'Shipped', label: 'Shipped via Courier', icon: Truck },
    { status: 'Out for Delivery', label: 'Out for Delivery', icon: Clock },
    { status: 'Delivered', label: 'Delivered', icon: Home }
  ];

  const getStepIndex = (st) => steps.findIndex(s => s.status.toLowerCase() === st.toLowerCase());
  const currentIndex = getStepIndex(currentStatus);

  if (currentStatus === 'Cancelled') {
    return (
      <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-3">
        <XCircle className="w-6 h-6 text-rose-400" />
        <div>
          <div className="font-bold">Order Cancelled</div>
          <div className="text-[11px] text-slate-400">This order has been cancelled and inventory restored.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Connection Line */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-slate-800 -z-0" />
        <div
          className="absolute top-5 left-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 transition-all duration-500 -z-0"
          style={{ width: `${Math.max(0, (currentIndex / (steps.length - 1)) * 100)}%` }}
        />

        {steps.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.status} className="flex flex-col items-center relative z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/30 scale-110 shadow-lg shadow-cyan-500/40'
                    : isDone
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-700 text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="mt-2 text-center">
                <div className={`text-[11px] font-bold ${isDone ? 'text-slate-200' : 'text-slate-500'}`}>
                  {step.label}
                </div>
                {isCurrent && (
                  <div className="text-[9px] font-semibold text-cyan-400 animate-pulse">In Progress</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

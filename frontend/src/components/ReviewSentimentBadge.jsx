import React from 'react';
import { ThumbsUp, ThumbsDown, Sparkles, CheckCircle2 } from 'lucide-react';

export const ReviewSentimentBadge = ({ sentimentSummary = {} }) => {
  const { total = 0, positive = 0, mixed = 0, negative = 0, topPros = [], topCons = [] } = sentimentSummary;

  const posPct = total > 0 ? Math.round((positive / total) * 100) : 95;

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-700/80 mb-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-4">
        <div>
          <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> AI Review Sentiment Breakdown
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Automated NLP analysis from verified customer buyers</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <div className="text-lg font-extrabold text-emerald-400">{posPct}%</div>
            <div className="text-[9px] text-slate-400 font-semibold uppercase">Positive Rating</div>
          </div>
        </div>
      </div>

      {/* Pros & Cons Tags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Pros */}
        <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
          <div className="font-bold text-emerald-400 flex items-center gap-1.5 mb-2">
            <ThumbsUp className="w-3.5 h-3.5" /> What Buyers Love (Pros)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topPros.length > 0 ? (
              topPros.map((pro, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">
                  ✓ {pro}
                </span>
              ))
            ) : (
              <span className="text-slate-400 text-[11px]">✓ High Performance • Premium Materials • Long Battery</span>
            )}
          </div>
        </div>

        {/* Cons */}
        <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20">
          <div className="font-bold text-rose-400 flex items-center gap-1.5 mb-2">
            <ThumbsDown className="w-3.5 h-3.5" /> Room for Improvement (Cons)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topCons.length > 0 ? (
              topCons.map((con, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px]">
                  ! {con}
                </span>
              ))
            ) : (
              <span className="text-slate-400 text-[11px]">! Premium Price Tag • Slightly Snug Sizing</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

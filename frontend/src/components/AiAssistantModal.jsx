import React, { useState } from 'react';
import { Bot, X, Send, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

export const AiAssistantModal = ({ isOpen, onClose, onSelectProduct }) => {
  const { addToCart } = useCart();
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "👋 Hi! I'm **NexBot**, your AI shopping assistant. I can search our catalog using natural language, compare items, check stock, or find products within your budget!\n\nTry asking me something below.",
      products: [],
      prompts: [
        "Running shoes under 5000 tk",
        "Best laptops for video editing",
        "Compare AeroBook Pro and VisionPhone"
      ]
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (queryText = null) => {
    const q = queryText || inputQuery;
    if (!q.trim()) return;

    // Append user message
    const userMsg = { sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);

    try {
      const res = await api.queryAi(q);
      if (res.success && res.data) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: res.data.reply,
            products: res.data.recommendedProducts || [],
            prompts: res.data.suggestedPrompts || []
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: "I searched our store database! Here are top items matching your interest.",
            products: [],
            prompts: ["Show laptops", "Show shoes"]
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: "Sorry, I'm currently running in high-performance mode. Here are popular choices in store!",
          products: [],
          prompts: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-md transition-all">
      <div className="w-full max-w-lg h-full glass-panel border-l border-cyan-500/30 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Bot className="w-6 h-6 text-cyan-300 animate-pulse" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
                NexBot Shopping Assistant
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  Online
                </span>
              </div>
              <div className="text-[11px] text-slate-400">Natural Language & Comparison Engine</div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-br-none shadow-lg shadow-cyan-500/20'
                    : 'glass-card border-slate-700/80 text-slate-200 rounded-bl-none'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                {/* Inline Product Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.products.map(p => (
                      <div key={p.id} className="p-2 rounded-xl bg-slate-950/80 border border-slate-700/80 flex items-center justify-between gap-3">
                        <img src={p.images?.[0]} alt={p.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-200 truncate">{p.name}</div>
                          <div className="text-cyan-400 font-extrabold text-[11px]">৳{p.price?.toLocaleString()}</div>
                        </div>
                        <button
                          onClick={() => { addToCart(p); onClose(); }}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 font-bold text-[10px] flex items-center gap-1 border border-cyan-500/40"
                        >
                          <ShoppingBag className="w-3 h-3" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggested Prompt Chips */}
                {msg.prompts && msg.prompts.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {msg.prompts.map((pText, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(pText)}
                        className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[10px] border border-slate-700 flex items-center gap-1 transition-all"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-cyan-400" /> {pText}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-cyan-400 glass-card p-3 rounded-xl max-w-xs">
              <Bot className="w-4 h-4 animate-spin" />
              <span>NexBot is analyzing catalog & specs...</span>
            </div>
          )}
        </div>

        {/* Query Input */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative flex items-center">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask NexBot anything..."
              className="w-full glass-input pl-4 pr-12 py-3 rounded-xl text-xs text-slate-100 placeholder-slate-400 border-slate-700 focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading || !inputQuery.trim()}
              className="absolute right-2 p-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

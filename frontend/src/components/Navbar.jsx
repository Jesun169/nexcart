import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, Bot, Search, ShieldCheck, Store, Bell, Sparkles, LogIn } from 'lucide-react';
import { useUser, useClerk, Show, SignInButton, UserButton } from "@clerk/react";
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { cartItems } = useCart();
  const { wishlist } = useWishlist();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Get role from Clerk's public metadata (set in Clerk Dashboard)
  const userRole = user?.publicMetadata?.role || 'customer';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const notifications = [
    { id: 1, title: 'Price Drop Alert! 🎉', desc: 'HyperPace Nitro Running Shoes dropped to ৳4,800', time: '10m ago' },
    { id: 2, title: 'Order Shipped 🚚', desc: 'Order #ORD-2025-9981 is out for delivery', time: '2h ago' }
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const handleOpenAi = () => window.dispatchEvent(new CustomEvent('open-ai'));

  const goTo = (path) => {
    navigate(path);
    setShowUserMenu(false);
    setShowNotifMenu(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
    navigate('/');
  };

  if (!isLoaded) {
    return (
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 backdrop-blur-xl h-16 flex items-center justify-center">
        <div className="text-xs text-slate-400">Loading...</div>
      </header>
    );
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full glass-panel border-b border-white/10 backdrop-blur-xl transition-all duration-300 ${scrolled ? 'shadow-2xl' : 'shadow-xl'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? 'h-16' : 'h-20'
            }`}
        >
          {/* Logo */}
          <button onClick={() => goTo('/')} className="flex items-center gap-3 group">
            <div
              className={`rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 transition-all duration-300 group-hover:scale-105 ${scrolled ? 'w-9 h-9' : 'w-11 h-11'
                }`}
            >
              <Sparkles className={`text-white animate-pulse transition-all duration-300 ${scrolled ? 'w-5 h-5' : 'w-6 h-6'}`} />
            </div>
            <span
              className={`font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent transition-all duration-300 ${scrolled ? 'text-xl' : 'text-2xl'
                }`}
            >
              NexCart
            </span>
          </button>

          {/* Search */}
          <div className="flex-1 max-w-xl hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products or try: 'Running shoes under 5000 tk'..."
                className="w-full glass-input pl-11 pr-24 py-2.5 rounded-full text-sm text-slate-100 placeholder-slate-400 border border-slate-700/60 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 shadow-inner transition-all"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 px-4 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-xs rounded-full transition-all shadow-md shadow-cyan-500/20"
              >
                AI Search
              </button>
            </form>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={handleOpenAi}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600/80 to-indigo-600/80 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-xs border border-violet-400/30 shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-105"
            >
              <Bot className="w-4 h-4 text-cyan-300 animate-bounce" />
              <span className="hidden sm:inline">NexBot AI</span>
            </button>

            <Show when="signed-in">
              {userRole === 'seller' && (
                <button
                  onClick={() => goTo('/seller')}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${isActive('/seller')
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-emerald-400 border-slate-700'
                    }`}
                >
                  <Store className="w-4 h-4" />
                  <span className="hidden sm:inline">Seller Portal</span>
                </button>
              )}

              {userRole === 'admin' && (
                <button
                  onClick={() => goTo('/admin')}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${isActive('/admin')
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-md shadow-rose-500/20'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-rose-400 border-slate-700'
                    }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin Panel</span>
                </button>
              )}
            </Show>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 relative transition-all"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full" />
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl p-3 shadow-2xl border border-slate-700/80 z-50">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <span className="text-xs font-bold text-slate-200">Notifications</span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                      {notifications.length} New
                    </span>
                  </div>
                  <div className="space-y-2">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 text-xs cursor-pointer transition-colors"
                      >
                        <div className="font-semibold text-cyan-300">{n.title}</div>
                        <div className="text-slate-400 text-[11px] mt-0.5">{n.desc}</div>
                        <div className="text-[9px] text-slate-500 text-right mt-1">{n.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => goTo('/wishlist')}
              className={`p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 relative transition-all ${isActive('/wishlist') ? 'text-rose-400 border border-rose-500/40' : 'text-slate-300'
                }`}
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => goTo('/cart')}
              className={`p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 relative transition-all ${isActive('/cart') ? 'text-cyan-400 border border-cyan-500/40' : 'text-slate-300'
                }`}
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full">
                  {totalCartCount}
                </span>
              )}
            </button>

            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all transform hover:scale-105">
                  <LogIn className="w-4 h-4" /> Sign In / Register
                </button>
              </SignInButton>
            </Show>

            <Show when="signed-in">
              <div className="relative">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-8 h-8 rounded-full border border-cyan-400',
                    },
                  }} />
              </div>
            </Show>
          </div>
        </div>
      </div>
    </header>
  );
};
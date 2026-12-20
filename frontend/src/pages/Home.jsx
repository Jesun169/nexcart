import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Bot, ShoppingBag, Heart, Star, ArrowRight, Scale, Zap } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ParallaxHero } from '../components/ParallaxHero';
import { CountUp } from '../components/CountUp';

export const Home = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareItems, setCompareItems] = useState([]);

  useEffect(() => {
    Promise.all([
      api.getProducts(),
      api.getRecommendations(),
      api.getCategories(),
    ])
      .then(([prodRes, recRes, catRes]) => {
        if (prodRes.success) setProducts(prodRes.data || []);
        if (recRes.success) setRecommendations(recRes.data || []);
        if (catRes.success) setCategories(catRes.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleToggleCompare = (product) => {
    const id = product.id || product._id;
    if (compareItems.some((item) => (item.id || item._id) === id)) {
      setCompareItems(compareItems.filter((item) => (item.id || item._id) !== id));
    } else {
      if (compareItems.length >= 3) {
        alert('You can compare up to 3 products at a time.');
        return;
      }
      setCompareItems([...compareItems, product]);
    }
  };

  const openAi = () => window.dispatchEvent(new CustomEvent('open-ai'));
  const openCompare = () => window.dispatchEvent(new CustomEvent('open-compare'));
  const goToProduct = (product) => navigate(`/product/${product.id || product._id}`);
  const goToShop = () => navigate('/shop');
  const goToCategory = (category) =>
    navigate(`/shop?category=${encodeURIComponent(category)}`);

  // Category color presets (cycling)
  const categoryStyles = [
    'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
    'from-rose-500/20 to-pink-500/20 text-rose-400 border-rose-500/30',
    'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
    'from-violet-500/20 to-purple-500/20 text-violet-400 border-violet-500/30',
  ];

  // Count products per category
  const categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-16 pb-12">

      {/* Hero */}
      <ParallaxHero
        className="rounded-3xl border border-cyan-500/30 glass-panel shadow-2xl"
        background={
          <>
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
          </>
        }
      >
        <div className="p-8 sm:p-12">
          <div className="max-w-3xl space-y-6 relative z-10" data-reveal>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" /> Next-Gen Multi-Vendor Shopping Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Discover Smart Deals with{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                AI Intelligence
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              NexCart combines natural language search, real-time price history tracking, verified review sentiment analysis, and intelligent recommendations for customers, sellers, and platform owners.
            </p>

            <div className="pt-2">
              <div className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-cyan-400" /> Try Natural Language Shopping Prompts:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Black running shoes under 5000 tk',
                  'Laptop with 36GB RAM for video editing',
                  'Flagship titanium smartphone',
                  'Espresso machine under 40000 tk',
                ].map((prompt, i) => (
                  <button
                    key={i}
                    onClick={openAi}
                    className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-xs border border-slate-700/80 flex items-center gap-2 transition-all hover:border-cyan-400/50 shadow-md"
                  >
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>"{prompt}"</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={goToShop}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/25 flex items-center gap-2 transition-all"
              >
                Explore All Products <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={openAi}
                className="px-6 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold text-sm flex items-center gap-2 transition-all"
              >
                <Bot className="w-4 h-4" /> Chat with NexBot AI
              </button>
            </div>
          </div>
        </div>
      </ParallaxHero>

      {/* Floating Compare Bar */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-6 right-6 z-40 glass-panel border border-cyan-500/40 p-4 rounded-2xl shadow-2xl flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-bold text-slate-100">
              {compareItems.length} Products Ready to Compare
            </span>
          </div>
          <button
            onClick={openCompare}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-md shadow-cyan-500/20"
          >
            Compare Now
          </button>
          <button
            onClick={() => setCompareItems([])}
            className="text-xs text-slate-400 hover:text-rose-400"
          >
            Clear
          </button>
        </div>
      )}

      {/* Categories Grid — dynamic from backend */}
      <section className="space-y-6">
        <div className="flex items-center justify-between" data-reveal>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Explore Top Categories</h2>
            <p className="text-xs text-slate-400 mt-1">Multi-vendor authenticated store departments</p>
          </div>
          <button onClick={goToShop} className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="text-xs text-slate-400 py-8 text-center">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="text-xs text-slate-400 py-8 text-center">No categories yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-reveal-stagger>
            {categories.map((cat, idx) => (
              <div
                key={cat}
                onClick={() => goToCategory(cat)}
                className={`glass-card p-6 rounded-2xl border cursor-pointer flex items-center gap-4 transition-all hover:scale-[1.02] bg-gradient-to-br ${categoryStyles[idx % categoryStyles.length]
                  }`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-950/60 flex items-center justify-center border border-white/10 shadow-lg">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{cat}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {categoryCounts[cat] || 0} items
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="space-y-6" data-reveal>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> Recommended For You
            </h2>
            <p className="text-xs text-slate-400 mt-1">AI calculated based on catalog affinity and category popularity</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-reveal-stagger>
            {recommendations.slice(0, 4).map((prod) => {
              const id = prod.id || prod._id;
              const p = { ...prod, id };
              return (
                <ProductCard
                  key={id}
                  product={p}
                  onSelect={() => goToProduct(p)}
                  onAddToCart={() => addToCart(p)}
                  onToggleWishlist={() => toggleWishlist(id)}
                  isWishlisted={isInWishlist(id)}
                  onToggleCompare={() => handleToggleCompare(p)}
                  isCompared={compareItems.some((i) => (i.id || i._id) === id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Trending */}
      <section className="space-y-6">
        <div className="flex items-center justify-between" data-reveal>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Trending Products Marketplace</h2>
            <p className="text-xs text-slate-400 mt-1">Verified stock items from approved multi-vendor stores</p>
          </div>
          <button onClick={goToShop} className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal-stagger>
          {products.slice(0, 6).map((prod) => {
            const id = prod.id || prod._id;
            const p = { ...prod, id };
            return (
              <ProductCard
                key={id}
                product={p}
                onSelect={() => goToProduct(p)}
                onAddToCart={() => addToCart(p)}
                onToggleWishlist={() => toggleWishlist(id)}
                isWishlisted={isInWishlist(id)}
                onToggleCompare={() => handleToggleCompare(p)}
                isCompared={compareItems.some((i) => (i.id || i._id) === id)}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ProductCard — unchanged */
export const ProductCard = ({
  product,
  onSelect,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onToggleCompare,
  isCompared,
}) => {
  return (
    <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col justify-between group">
      <div className="relative">
        <img
          src={product.images?.[0]}
          alt={product.name}
          onClick={onSelect}
          className="w-full h-52 object-cover cursor-pointer group-hover:scale-105 transition-transform duration-500"
        />
        {product.discount > 0 && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-500 text-white font-extrabold text-[10px] shadow-lg">
            -{product.discount}% OFF
          </span>
        )}
        <button
          onClick={onToggleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${isWishlisted ? 'bg-rose-500 text-white' : 'bg-slate-950/60 text-slate-300 hover:text-rose-400'
            }`}
        >
          <Heart className="w-4 h-4 fill-current" />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{product.brand}</span>
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400" /> {product.rating} ({product.reviewCount || 12})
            </span>
          </div>

          <h3
            onClick={onSelect}
            className="font-bold text-slate-100 text-sm hover:text-cyan-400 cursor-pointer line-clamp-2 transition-colors"
          >
            {product.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{product.description}</p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-black text-cyan-400">
                ৳{product.price?.toLocaleString()}
              </span>
              {product.originalPrice > product.price && (
                <span className="ml-2 text-xs text-slate-500 line-through">
                  ৳{product.originalPrice?.toLocaleString()}
                </span>
              )}
            </div>
            <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isCompared}
                onChange={onToggleCompare}
                className="rounded border-slate-700 text-cyan-500 focus:ring-0"
              />
              <span>Compare</span>
            </label>
          </div>

          <button
            onClick={onAddToCart}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};
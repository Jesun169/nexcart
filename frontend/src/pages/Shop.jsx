import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';
import { ProductCard } from './Home';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export const Shop = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const searchQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState(300000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [nlpMeta, setNlpMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [compareItems, setCompareItems] = useState([]);

  const fetchCatalog = () => {
    setLoading(true);
    const params = {};
    if (selectedCategory) params.category = selectedCategory;
    if (maxPrice < 300000) params.maxPrice = maxPrice;
    if (minRating > 0) params.rating = minRating;
    if (sortBy) params.sort = sortBy;
    if (searchQuery) params.nlp = searchQuery;

    api.getProducts(params)
      .then(res => {
        if (res.success) {
          setProducts(res.data || []);
          setNlpMeta(res.nlpMeta);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCatalog();
  }, [selectedCategory, maxPrice, minRating, sortBy, searchQuery]);

  const categories = [
    'All Categories',
    'Electronics & Gadgets',
    'Fashion & Apparel',
    'Home & Kitchen',
    'Sports & Fitness'
  ];

  const handleToggleCompare = (product) => {
    const id = product.id || product._id;
    if (compareItems.some(item => (item.id || item._id) === id)) {
      setCompareItems(compareItems.filter(item => (item.id || item._id) !== id));
    } else {
      if (compareItems.length >= 3) {
        alert("You can compare up to 3 products at a time.");
        return;
      }
      setCompareItems([...compareItems, product]);
    }
  };

  const clearSearch = () => {
    searchParams.delete('q');
    setSearchParams(searchParams);
  };

  const goToProduct = (product) => navigate(`/product/${product.id || product._id}`);

  return (
    <div className="space-y-8 pb-12">

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border-slate-800">
        <div>
          <h1 className="text-3xl font-black text-slate-100 tracking-tight">Marketplace Catalog</h1>
          <p className="text-xs text-slate-400 mt-1">Browse verified products across all authenticated sellers</p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400 font-semibold">Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="glass-input px-3 py-2 rounded-xl text-xs font-semibold focus:border-cyan-400"
          >
            <option value="newest" className="bg-slate-900">Newest Arrivals</option>
            <option value="price-low" className="bg-slate-900">Price: Low to High</option>
            <option value="price-high" className="bg-slate-900">Price: High to Low</option>
            <option value="rating" className="bg-slate-900">Highest Rated</option>
          </select>
        </div>
      </div>

      {nlpMeta && searchQuery && (
        <div className="glass-card p-4 rounded-xl border border-cyan-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <div>
              <div className="font-bold text-slate-200">Natural Language Filter Applied: "{searchQuery}"</div>
              <div className="text-[11px] text-slate-400">
                Extracted Constraints: {JSON.stringify(nlpMeta.extractedFilters || {})}
              </div>
            </div>
          </div>
          <button onClick={clearSearch} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="glass-card p-6 rounded-2xl border-slate-800/80 space-y-6 h-fit">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="font-bold text-slate-200 text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" /> Catalog Filters
            </div>
            <button
              onClick={() => { setSelectedCategory(''); setMaxPrice(300000); setMinRating(0); clearSearch(); }}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              Reset
            </button>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Category</div>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === 'All Categories' ? '' : cat)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${(selectedCategory === cat || (!selectedCategory && cat === 'All Categories'))
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                      : 'hover:bg-slate-800/60 text-slate-400'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-2">
              <span>Max Budget:</span>
              <span className="text-cyan-400">৳{maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="300000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div className="border-t border-slate-800 pt-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Minimum Rating</div>
            <div className="flex gap-2">
              {[0, 4.0, 4.5, 4.8].map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${minRating === r
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                >
                  {r === 0 ? 'All' : `${r}★+`}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="text-center py-20 text-slate-400 text-xs">Loading marketplace catalog...</div>
          ) : products.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-2xl border-slate-800">
              <h3 className="text-lg font-bold text-slate-200">No matching products found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Try loosening your filters, adjusting the max budget slider, or clearing the search keywords.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal-stagger>
              {products.map((prod) => {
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
                    isCompared={compareItems.some(i => (i.id || i._id) === id)}
                  />
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
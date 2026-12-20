import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Star, ShoppingBag } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

export const Shop = ({ onSelectProduct }) => {
  const { addToCart } = useCart();

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category') || 'All Categories';
  const initialQuery = params.get('q') || '';
  const initialSort = params.get('sort') || 'newest';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialQuery);
  const [sort, setSort] = useState(initialSort);
  const [maxBudget, setMaxBudget] = useState(300000);
  const [minRating, setMinRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCategories()
      .then((res) => {
        if (res.success) setCategories(res.data || []);
      })
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = { sort };
    if (selectedCategory && selectedCategory !== 'All Categories') {
      query.category = selectedCategory;
    }
    if (search.trim()) query.search = search.trim();
    if (maxBudget < 300000) query.maxPrice = maxBudget;
    if (minRating > 0) query.minRating = minRating;

    api
      .getProducts(query)
      .then((res) => {
        if (res.success) setProducts(res.data || []);
        else setProducts([]);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search, sort, maxBudget, minRating]);

  const allCategories = useMemo(
    () => ['All Categories', ...categories],
    [categories]
  );

  const reset = () => {
    setSelectedCategory('All Categories');
    setSearch('');
    setSort('newest');
    setMaxBudget(300000);
    setMinRating(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-16">
      {/* Sidebar */}
      <aside className="space-y-6">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Filter className="w-4 h-4 text-cyan-400" /> Catalog Filters
            </h3>
            <button
              onClick={reset}
              className="text-[11px] text-cyan-400 font-semibold hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Category
            </div>
            <div className="space-y-1">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-800/60'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span>Max Budget</span>
              <span className="text-cyan-400">৳{maxBudget.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={300000}
              step={1000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Minimum Rating
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[0, 4, 4.5, 4.8].map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${minRating === r
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                >
                  {r === 0 ? 'All' : `${r}★+`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="lg:col-span-3 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full text-sm bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-full text-sm bg-slate-900 border border-slate-700 text-slate-100"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-xs text-slate-400">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-2xl border border-slate-800">
            <div className="font-bold text-slate-200 text-sm mb-1">No matching products found</div>
            <div className="text-[11px] text-slate-400">
              Try loosening your filters, adjusting the max budget slider, or clearing the search keywords.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {products.map((product) => {
              const id = product._id || product.id;
              return (
                <div
                  key={id}
                  className="glass-card rounded-2xl border border-slate-800 overflow-hidden cursor-pointer hover:border-cyan-500/40 transition-all"
                >
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    onClick={() => onSelectProduct?.(product)}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-3 space-y-1">
                    <div className="font-bold text-slate-100 text-xs truncate">{product.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{product.sellerName}</div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="font-black text-cyan-400 text-sm">
                        ৳{product.price?.toLocaleString()}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, ShieldCheck, RefreshCw, Sparkles, MessageSquare, Send, ArrowLeft } from 'lucide-react';
import { PriceHistoryChart } from '../components/PriceHistoryChart';
import { ReviewSentimentBadge } from '../components/ReviewSentimentBadge';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const ProductDetail = ({ productId, onBack, onSelectProduct }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('Standard');
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    api.getProductById(productId).then(res => {
      if (res.success && res.data) {
        setProductData(res.data);
        setSelectedImage(res.data.images?.[0] || '');
        setSelectedVariant(res.data.variants?.[0]?.name || 'Standard');
      }
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [productId]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    if (!user) {
      window.dispatchEvent(new CustomEvent('open-auth'));
      return;
    }

    setReviewSubmitting(true);
    try {
      const res = await api.addReview({
        productId: productData.id || productData._id,
        rating: reviewRating,
        comment: reviewComment,
      });

      if (res.success) {
        alert("Review submitted successfully!");
        setReviewComment('');
        const updated = await api.getProductById(productId);
        if (updated.success) setProductData(updated.data);
      } else {
        alert(res.message || 'Failed to submit review.');
      }
    } catch (err) {
      alert("Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading product detail...</div>;
  }

  if (!productData) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400 text-sm">Product not found.</p>
        <button onClick={onBack} className="mt-4 text-cyan-400 text-xs font-bold hover:underline">Go back</button>
      </div>
    );
  }

  const id = productData.id || productData._id;

  return (
    <div className="space-y-12 pb-16">

      <button onClick={onBack} className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-2 border-slate-800 overflow-hidden">
            <img
              src={selectedImage || productData.images?.[0]}
              alt={productData.name}
              className="w-full h-[400px] object-cover rounded-xl"
            />
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {productData.images?.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="thumb"
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-20 rounded-xl object-cover cursor-pointer border-2 transition-all ${(selectedImage === img || (!selectedImage && i === 0))
                    ? 'border-cyan-400 scale-105'
                    : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                {productData.category}
              </span>
              <span className="text-xs text-slate-400">• Sold by <strong className="text-slate-200">{productData.sellerName}</strong></span>
            </div>

            <h1 className="text-3xl font-black text-slate-100 tracking-tight leading-snug">{productData.name}</h1>

            <div className="flex items-center gap-4 mt-2 text-xs">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400" /> {productData.rating} ({productData.reviewCount || 0} Reviews)
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Stock: {productData.stock} Available
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-3xl font-black text-cyan-400">৳{productData.price?.toLocaleString()}</div>
              {productData.originalPrice > productData.price && (
                <div className="text-xs text-slate-500 line-through mt-0.5">৳{productData.originalPrice?.toLocaleString()}</div>
              )}
            </div>
            {productData.discount > 0 && (
              <span className="px-3 py-1 rounded-full bg-rose-500 text-white font-extrabold text-xs">
                Save {productData.discount}%
              </span>
            )}
          </div>

          {productData.variants && productData.variants.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block">Variant:</label>
              <div className="flex flex-wrap gap-2">
                {productData.variants.map((v) => (
                  <button
                    key={v.id || v.name}
                    onClick={() => setSelectedVariant(v.name)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${selectedVariant === v.name
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                  >
                    {v.name} - ৳{v.price?.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center glass-input rounded-xl border border-slate-700">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 text-slate-300 hover:text-white text-sm">-</button>
              <span className="px-4 py-2 font-bold text-xs">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(productData.stock || 99, quantity + 1))} className="px-3 py-2 text-slate-300 hover:text-white text-sm">+</button>
            </div>

            <button
              onClick={() => addToCart(productData, selectedVariant, quantity)}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25"
            >
              <ShoppingBag className="w-4 h-4" /> Add {quantity} to Cart
            </button>

            <button
              onClick={() => toggleWishlist(id)}
              className={`p-3 rounded-xl border transition-all ${isInWishlist(id)
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : 'glass-card border-slate-800 text-slate-400 hover:text-rose-400'
                }`}
            >
              <Heart className="w-5 h-5 fill-current" />
            </button>
          </div>

          <div className="glass-card p-4 rounded-xl border-slate-800 text-xs text-slate-300 leading-relaxed">
            <div className="font-bold text-slate-100 mb-1">Product Description</div>
            {productData.description}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100">Technical Specifications</h3>
          <div className="space-y-2 text-xs">
            {productData.specifications && Object.entries(productData.specifications).map(([key, val]) => (
              <div key={key} className="flex justify-between py-2 border-b border-slate-800/80">
                <span className="text-slate-400 font-medium">{key}</span>
                <span className="text-slate-100 font-bold">{val}</span>
              </div>
            ))}
          </div>
        </div>

        <PriceHistoryChart
          priceHistory={productData.priceHistory}
          currentPrice={productData.price}
          productName={productData.name}
        />
      </div>

      <section className="space-y-6 pt-6 border-t border-slate-800">
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Customer Reviews & Sentiment</h2>

        <ReviewSentimentBadge sentimentSummary={productData.sentimentSummary} />

        <div className="space-y-4">
          {productData.reviews && productData.reviews.length > 0 ? (
            productData.reviews.map((rev) => (
              <div key={rev._id || rev.id} className="glass-card p-4 rounded-xl border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt="user" className="w-7 h-7 rounded-full object-cover" />
                    <span className="font-bold text-slate-200">{rev.userName}</span>
                    {rev.verifiedPurchase && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-slate-300 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          ) : (
            <div className="text-xs text-slate-400 italic">No reviews yet. Be the first to leave feedback!</div>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="glass-card p-5 rounded-2xl border-slate-800 space-y-4">
          <div className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" /> Leave a Review
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Your Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                className={`p-1 text-sm ${star <= reviewRating ? 'text-amber-400' : 'text-slate-600'}`}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            rows={3}
            placeholder="Write your honest review..."
            className="w-full glass-input p-3 rounded-xl text-xs text-slate-100 placeholder-slate-400 border-slate-700"
          />

          <button
            type="submit"
            disabled={reviewSubmitting || !reviewComment.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-40"
          >
            <Send className="w-4 h-4" /> Submit Review
          </button>
        </form>
      </section>

    </div>
  );
};
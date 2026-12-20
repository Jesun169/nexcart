import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, CheckCircle2, Lock, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export const CartCheckout = ({ onOrderSuccess }) => {
  const navigate = useNavigate();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    appliedCoupon,
    setAppliedCoupon,
  } = useCart();
  const { user } = useAuth();

  const [step, setStep] = useState('cart');
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const [shippingAddress, setShippingAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    postalCode: user?.address?.postalCode || '',
  });

  useEffect(() => {
    if (user?.address) {
      setShippingAddress((prev) => ({
        street: prev.street || user.address.street || '',
        city: prev.city || user.address.city || '',
        postalCode: prev.postalCode || user.address.postalCode || '',
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [processing, setProcessing] = useState(false);
  const [orderResult, setOrderResult] = useState(null);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    api.getCoupons().then((res) => {
      if (res.success) {
        const found = res.data.find(
          (c) => c.code.toUpperCase() === couponInput.toUpperCase()
        );
        if (found) {
          if (subtotal < found.minPurchase) {
            setCouponError(
              `Minimum purchase requirement is ৳${found.minPurchase.toLocaleString()}`
            );
          } else {
            setAppliedCoupon(found);
            setCouponInput('');
          }
        } else {
          setCouponError('Invalid or expired coupon code.');
        }
      }
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!user) {
      alert('Please sign in to place an order.');
      return;
    }

    if (
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.postalCode
    ) {
      alert('Please fill in your shipping address.');
      return;
    }

    // Validate every cart item has a valid ObjectId
    const invalid = cartItems.filter(
      (item) => !OBJECT_ID_RE.test(String(item.productId || ''))
    );
    if (invalid.length > 0) {
      alert(
        'Your cart contains outdated items. Please remove them and add products again from the Shop page.'
      );
      return;
    }

    setProcessing(true);

    try {
      const payload = {
        items: cartItems.map((item) => ({
          productId: item.productId,
          variantName: item.variantName || 'Standard',
          quantity: item.quantity,
        })),
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon?.code || null,
      };

      const res = await api.createOrder(payload);
      if (res.success && res.data) {
        setOrderResult(res.data);
        clearCart();
        setStep('success');
        if (onOrderSuccess) onOrderSuccess(res.data);
      } else {
        let msg = res.message || 'Order creation failed.';
        if (res.error?.details?.length) {
          msg += '\n' + res.error.details.map((d) => `${d.field}: ${d.message}`).join('\n');
        }
        alert(msg);
      }
    } catch (err) {
      alert('Order checkout failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (cartItems.length === 0 && step !== 'success') {
    return (
      <div className="glass-card p-12 text-center rounded-3xl border-slate-800 max-w-md mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-100">Your Shopping Cart is Empty</h2>
        <p className="text-xs text-slate-400">Discover top deals and add items to your cart.</p>
        <button
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      <div className="flex items-center justify-between glass-panel p-4 rounded-2xl border-slate-800 text-xs font-bold">
        <span className={step === 'cart' ? 'text-cyan-400 font-extrabold' : 'text-slate-400'}>
          1. Shopping Cart
        </span>
        <span className="text-slate-600">→</span>
        <span className={step === 'checkout' ? 'text-cyan-400 font-extrabold' : 'text-slate-400'}>
          2. Delivery & Payment
        </span>
        <span className="text-slate-600">→</span>
        <span className={step === 'success' ? 'text-emerald-400 font-extrabold' : 'text-slate-400'}>
          3. Order Confirmation
        </span>
      </div>

      {step === 'cart' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-slate-100">
              Review Cart Items ({cartItems.length})
            </h2>
            {cartItems.map((item, i) => (
              <div
                key={i}
                className="glass-card p-4 rounded-2xl border-slate-800 flex items-center justify-between gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-100 text-sm truncate">{item.name}</div>
                  <div className="text-xs text-slate-400">
                    Variant: {item.variantName || 'Standard'}
                  </div>
                  <div className="text-xs font-bold text-cyan-400 mt-1">
                    ৳{item.price?.toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center glass-input rounded-xl border border-slate-700 text-xs">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.variantName || 'Standard', -1)
                      }
                      className="px-2.5 py-1 text-slate-300"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 font-bold text-slate-100">{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.variantName || 'Standard', 1)
                      }
                      className="px-2.5 py-1 text-slate-300"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() =>
                      removeFromCart(item.productId, item.variantName || 'Standard')
                    }
                    className="p-2 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-800 space-y-6 h-fit">
            <h3 className="font-bold text-slate-100 text-base">Order Summary</h3>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-cyan-400" /> Coupon Code:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="e.g. NEX10"
                  className="w-full px-3 py-1.5 rounded-xl text-xs uppercase bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-slate-700"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <div className="text-[11px] text-rose-400 font-semibold">{couponError}</div>
              )}
              {appliedCoupon && (
                <div className="text-[11px] text-emerald-400 font-bold flex items-center justify-between">
                  <span>✓ Applied: {appliedCoupon.code}</span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="text-slate-400 hover:text-rose-400"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2 text-xs border-t border-slate-800 pt-4">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span className="font-semibold text-slate-200">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Coupon Discount:</span>
                  <span>-৳{discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Shipping Fee:</span>
                <span className="font-semibold text-slate-200">
                  {shippingFee === 0 ? 'FREE' : `৳${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-100 border-t border-slate-800 pt-3">
                <span>Total Amount:</span>
                <span className="text-cyan-400">৳{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setStep('checkout')}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 'checkout' && (
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" /> Shipping Address
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">
                    Street Address:
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.street}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, street: e.target.value })
                    }
                    placeholder="House / Road / Area"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">City:</label>
                    <input
                      type="text"
                      required
                      value={shippingAddress.city}
                      onChange={(e) =>
                        setShippingAddress({ ...shippingAddress, city: e.target.value })
                      }
                      placeholder="e.g. Dhaka"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">
                      Postal Code:
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingAddress.postalCode}
                      onChange={(e) =>
                        setShippingAddress({
                          ...shippingAddress,
                          postalCode: e.target.value,
                        })
                      }
                      placeholder="e.g. 1213"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border-slate-800 space-y-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-400" /> Payment Method
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'bKash', name: 'bKash', desc: 'Mobile Banking' },
                  { id: 'SSLCommerz', name: 'Card', desc: 'Visa / MasterCard' },
                  { id: 'COD', name: 'Cash on Delivery', desc: 'Pay when delivered' },
                ].map((pay) => (
                  <div
                    key={pay.id}
                    onClick={() => setPaymentMethod(pay.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === pay.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                  >
                    <div className="font-bold text-xs text-slate-100">{pay.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{pay.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-800 space-y-6 h-fit">
            <h3 className="font-bold text-slate-100 text-base">Order Total</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span className="font-semibold text-slate-200">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Shipping:</span>
                <span className="font-semibold text-slate-200">৳{shippingFee}</span>
              </div>
              <div className="flex justify-between text-lg font-black text-cyan-400 border-t border-slate-800 pt-3">
                <span>Final Payable:</span>
                <span>৳{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 disabled:opacity-50"
            >
              {processing ? 'Verifying Payment...' : 'Confirm & Place Order'}
            </button>
          </div>
        </form>
      )}

      {step === 'success' && orderResult && (
        <div className="glass-card p-8 rounded-3xl border-emerald-500/40 text-center space-y-6 max-w-2xl mx-auto my-8">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/30">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              {paymentMethod === 'COD'
                ? 'Order Confirmed — Pay on Delivery'
                : 'Payment Verified & Confirmed'}
            </span>
            <h2 className="text-2xl font-black text-slate-100 mt-2">
              Order Placed Successfully!
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {orderResult.transactionId
                ? `Transaction Reference: ${orderResult.transactionId}`
                : 'Cash on Delivery — pay when your order arrives.'}
            </p>
          </div>

          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/25"
          >
            Track Order Status →
          </button>
        </div>
      )}
    </div>
  );
};
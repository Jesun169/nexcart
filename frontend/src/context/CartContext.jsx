import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const STORAGE_KEY = 'nexcart_cart';
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

// Accept only a valid 24-hex ObjectId string
const isValidObjectId = (v) => typeof v === 'string' && OBJECT_ID_RE.test(v);

// Build a clean cart item. Returns null if the id is not a valid ObjectId.
const normalizeProduct = (product, quantity = 1, variantName = 'Standard') => {
  const rawId =
    product._id ||
    product.productId ||
    product.id ||
    (typeof product === 'string' ? product : null);

  const productId = rawId ? String(rawId) : null;

  if (!isValidObjectId(productId)) {
    console.error('Cart: invalid productId, refusing to add', {
      rawId,
      product,
    });
    return null;
  }

  return {
    productId,
    name: product.name || 'Product',
    price: Number(product.price) || 0,
    image: product.image || product.images?.[0] || '',
    sellerId: product.sellerId ? String(product.sellerId) : null,
    sellerName: product.sellerName || '',
    variantName: variantName || 'Standard',
    quantity: Number(quantity) || 1,
  };
};

// Clean items loaded from localStorage — drops invalid ones
const sanitizeCart = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const rawId = item.productId || item._id || item.id;
      const productId = rawId ? String(rawId) : null;
      if (!isValidObjectId(productId)) return null;
      return {
        productId,
        name: item.name || 'Product',
        price: Number(item.price) || 0,
        image: item.image || item.images?.[0] || '',
        sellerId: item.sellerId ? String(item.sellerId) : null,
        sellerName: item.sellerName || '',
        variantName: item.variantName || 'Standard',
        quantity: Number(item.quantity) || 1,
      };
    })
    .filter(Boolean);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return sanitizeCart(JSON.parse(raw));
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore quota errors
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1, variantName = 'Standard') => {
    const normalized = normalizeProduct(product, quantity, variantName);
    if (!normalized) {
      alert('Could not add this product to cart. Please refresh and try again.');
      return;
    }

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === normalized.productId &&
          i.variantName === normalized.variantName
      );

      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + normalized.quantity,
        };
        return next;
      }
      return [...prev, normalized];
    });
  };

  const updateQuantity = (productId, variantName = 'Standard', delta) => {
    if (!isValidObjectId(String(productId))) return;

    setCartItems((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === String(productId) &&
            (item.variantName || 'Standard') === variantName
          ) {
            const newQty = (item.quantity || 1) + delta;
            if (newQty <= 0) return null;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId, variantName = 'Standard') => {
    if (!isValidObjectId(String(productId))) return;

    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === String(productId) &&
            (item.variantName || 'Standard') === variantName
          )
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  const discountAmount = appliedCoupon
    ? Math.min(
      appliedCoupon.type === 'percentage'
        ? (subtotal * appliedCoupon.discountValue) / 100
        : appliedCoupon.discountValue,
      appliedCoupon.maxDiscount ?? Infinity
    )
    : 0;

  const FREE_SHIPPING_THRESHOLD = 10000;
  const SHIPPING_FEE = 120;
  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        appliedCoupon,
        setAppliedCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
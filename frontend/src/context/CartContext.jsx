import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const STORAGE_KEY = 'nexcart_cart';

// Normalize any product-like object into a consistent cart item with productId
const normalizeProduct = (product, quantity = 1, variantName = 'Standard') => {
  const productId =
    product.productId ||
    product._id ||
    product.id ||
    (typeof product === 'string' ? product : null);

  if (!productId) {
    console.error('Cart: cannot add product without an id', product);
    return null;
  }

  return {
    productId: String(productId),
    name: product.name || 'Product',
    price: Number(product.price) || 0,
    image: product.image || product.images?.[0] || '',
    sellerId: product.sellerId || null,
    sellerName: product.sellerName || '',
    variantName: variantName || 'Standard',
    quantity: Number(quantity) || 1,
  };
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      // Migration: ensure old items get a productId
      return parsed
        .map((item) => {
          const id = item.productId || item._id || item.id;
          if (!id) return null;
          return {
            productId: String(id),
            name: item.name || 'Product',
            price: Number(item.price) || 0,
            image: item.image || item.images?.[0] || '',
            sellerId: item.sellerId || null,
            sellerName: item.sellerName || '',
            variantName: item.variantName || 'Standard',
            quantity: Number(item.quantity) || 1,
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore quota errors
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1, variantName = 'Standard') => {
    const normalized = normalizeProduct(product, quantity, variantName);
    if (!normalized) return;

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          (i.productId || i._id || i.id) === normalized.productId &&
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
    if (!productId) return;

    setCartItems((prev) =>
      prev
        .map((item) => {
          const id = item.productId || item._id || item.id;
          if (id === String(productId) && (item.variantName || 'Standard') === variantName) {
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
    if (!productId) return;

    setCartItems((prev) =>
      prev.filter((item) => {
        const id = item.productId || item._id || item.id;
        return !(
          id === String(productId) &&
          (item.variantName || 'Standard') === variantName
        );
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  // Derived values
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
  const shippingFee = subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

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
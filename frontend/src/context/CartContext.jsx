import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('nexcart_cart');
    return saved ? JSON.parse(saved) : [
      {
        productId: 'prd-103',
        name: 'HyperPace Nitro Elite Running Shoes',
        variantName: 'Size 42 / Black',
        price: 4800,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
        sellerId: 'sel-103',
        stock: 42
      }
    ];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    localStorage.setItem('nexcart_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, variantName = 'Standard', quantity = 1) => {
    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.productId === product.id && item.variantName === variantName);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex].quantity = Math.min(newQty, product.stock || 99);
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            variantName,
            price: product.price,
            quantity,
            image: product.images?.[0] || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400',
            sellerId: product.sellerId,
            stock: product.stock || 50
          }
        ];
      }
    });
  };

  const updateQuantity = (productId, variantName, delta) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.productId === productId && item.variantName === variantName) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          return { ...item, quantity: Math.min(newQty, item.stock) };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId, variantName) => {
    setCartItems(prev => prev.filter(item => !(item.productId === productId && item.variantName === variantName)));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discountAmount = Math.min((subtotal * appliedCoupon.discountValue) / 100, appliedCoupon.maxDiscount || Infinity);
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const shippingFee = subtotal > 10000 || cartItems.length === 0 ? 0 : 120;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartContext.Provider value={{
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
      setAppliedCoupon
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

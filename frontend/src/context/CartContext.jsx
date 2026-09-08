import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [coupon, setCoupon] = useState(() => {
    try {
      const savedCoupon = localStorage.getItem('nexus_coupon');
      return savedCoupon ? JSON.parse(savedCoupon) : null;
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem('nexus_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (coupon) {
      localStorage.setItem('nexus_coupon', JSON.stringify(coupon));
    } else {
      localStorage.removeItem('nexus_coupon');
    }
  }, [coupon]);

  const addToCart = (product, qty = 1) => {
    setCartItems((prevItems) => {
      const existItem = prevItems.find((x) => x.product === (product._id || product.product));
      const effectivePrice = Number(product.discountPrice > 0 ? product.discountPrice : product.price);
      const mainImage = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : (product.image || '');

      if (existItem) {
        return prevItems.map((x) =>
          x.product === existItem.product
            ? { ...x, qty: Math.min(product.stock || 99, x.qty + qty) }
            : x
        );
      } else {
        return [
          ...prevItems,
          {
            product: product._id || product.product,
            title: product.title,
            image: mainImage,
            price: effectivePrice,
            originalPrice: product.price,
            stock: product.stock !== undefined ? product.stock : 10,
            category: product.category,
            qty: Number(qty),
          },
        ];
      }
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product === productId
          ? { ...item, qty: Math.min(item.stock, qty) }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((x) => x.product !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
    setCoupon(null);
    localStorage.removeItem('nexus_cart');
    localStorage.removeItem('nexus_coupon');
  };

  const applyCoupon = (code) => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === 'SAVE20') {
      const discountData = { code: 'SAVE20', percentage: 20, description: '20% Special Discount' };
      setCoupon(discountData);
      return { success: true, message: '🎉 20% discount applied to your order!' };
    } else if (cleanCode === 'NEXUS10') {
      const discountData = { code: 'NEXUS10', percentage: 10, description: '10% Welcome Discount' };
      setCoupon(discountData);
      return { success: true, message: '🎉 10% discount applied!' };
    } else {
      return { success: false, message: 'Invalid coupon code. Try using SAVE20' };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  // Calculations
  const itemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const itemsPrice = Number(
    cartItems.reduce((acc, item) => acc + item.price * item.qty, 0).toFixed(2)
  );

  const discountAmount = coupon
    ? Number(((itemsPrice * coupon.percentage) / 100).toFixed(2))
    : 0;

  const discountedItemsPrice = Math.max(0, itemsPrice - discountAmount);

  // Free shipping threshold: $100
  const shippingPrice = itemsPrice === 0 || discountedItemsPrice >= 100 ? 0 : 15.0;

  // 8% tax
  const taxPrice = Number((discountedItemsPrice * 0.08).toFixed(2));

  // Total
  const totalPrice = Number((discountedItemsPrice + shippingPrice + taxPrice).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        coupon,
        itemsCount,
        itemsPrice,
        discountAmount,
        shippingPrice,
        taxPrice,
        totalPrice,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

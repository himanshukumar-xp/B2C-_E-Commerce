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

  const [savedForLater, setSavedForLater] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_saved_for_later');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [superCoins, setSuperCoins] = useState(() => {
    try {
      const coins = localStorage.getItem('nexus_supercoins');
      return coins ? Number(coins) : 240;
    } catch (e) {
      return 240;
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
    localStorage.setItem('nexus_saved_for_later', JSON.stringify(savedForLater));
  }, [savedForLater]);

  useEffect(() => {
    localStorage.setItem('nexus_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('nexus_supercoins', String(superCoins));
  }, [superCoins]);

  useEffect(() => {
    if (coupon) {
      localStorage.setItem('nexus_coupon', JSON.stringify(coupon));
    } else {
      localStorage.removeItem('nexus_coupon');
    }
  }, [coupon]);

  const addToCart = (product, qty = 1) => {
    setCartItems((prevItems) => {
      const pId = product._id || product.product;
      const existItem = prevItems.find((x) => x.product === pId);
      const effectivePrice = Number(product.discountPrice > 0 ? product.discountPrice : product.price);
      const originalPrice = Number(product.price || effectivePrice);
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
            product: pId,
            title: product.title,
            image: mainImage,
            price: effectivePrice,
            originalPrice: originalPrice,
            stock: product.stock !== undefined ? product.stock : 10,
            category: product.category,
            brand: product.brand || 'Nexus',
            qty: Number(qty),
          },
        ];
      }
    });

    // Remove from saved for later if present
    setSavedForLater((prev) => prev.filter((item) => item.product !== (product._id || product.product)));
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

  const saveForLater = (productId) => {
    const item = cartItems.find((x) => x.product === productId);
    if (!item) return;
    setCartItems((prev) => prev.filter((x) => x.product !== productId));
    setSavedForLater((prev) => {
      if (prev.some((x) => x.product === productId)) return prev;
      return [...prev, item];
    });
  };

  const moveToCart = (productId) => {
    const item = savedForLater.find((x) => x.product === productId);
    if (!item) return;
    setSavedForLater((prev) => prev.filter((x) => x.product !== productId));
    addToCart(item, item.qty || 1);
  };

  const removeFromSaved = (productId) => {
    setSavedForLater((prev) => prev.filter((x) => x.product !== productId));
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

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

  const totalMrp = Number(
    cartItems.reduce((acc, item) => acc + (item.originalPrice || item.price) * item.qty, 0).toFixed(2)
  );

  const itemsPrice = Number(
    cartItems.reduce((acc, item) => acc + item.price * item.qty, 0).toFixed(2)
  );

  const couponDiscount = coupon
    ? Number(((itemsPrice * coupon.percentage) / 100).toFixed(2))
    : 0;

  const catalogDiscount = Math.max(0, totalMrp - itemsPrice);
  const totalSavings = Number((catalogDiscount + couponDiscount).toFixed(2));

  const discountedItemsPrice = Math.max(0, itemsPrice - couponDiscount);

  // Free shipping threshold: $50
  const shippingPrice = itemsPrice === 0 || discountedItemsPrice >= 50 ? 0 : 9.99;

  // 8% tax
  const taxPrice = Number((discountedItemsPrice * 0.08).toFixed(2));

  // Total
  const totalPrice = Number((discountedItemsPrice + shippingPrice + taxPrice).toFixed(2));

  // Earn 5 SuperCoins per $10 spent
  const earnedCoins = Math.floor(totalPrice / 2);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        savedForLater,
        wishlist,
        superCoins,
        coupon,
        itemsCount,
        totalMrp,
        itemsPrice,
        discountAmount: couponDiscount,
        catalogDiscount,
        totalSavings,
        shippingPrice,
        taxPrice,
        totalPrice,
        earnedCoins,
        addToCart,
        updateQty,
        removeFromCart,
        saveForLater,
        moveToCart,
        removeFromSaved,
        toggleWishlist,
        isWishlisted,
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

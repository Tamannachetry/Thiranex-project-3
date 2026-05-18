import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const localData = localStorage.getItem('cart');
    return localData ? JSON.parse(localData) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      
      if (existingItem) {
        // Calculate new quantity and cap at stock limit
        const newQty = existingItem.quantity + quantity;
        if (newQty > product.stock) {
          alert(`Cannot add more items. Only ${product.stock} available in stock.`);
          return prevItems.map((item) =>
            item.id === product.id ? { ...item, quantity: product.stock } : item
          );
        }
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: newQty } : item
        );
      }

      // Cap initial quantity at stock limit
      if (quantity > product.stock) {
        alert(`Cannot add ${quantity} items. Only ${product.stock} available in stock.`);
        return [...prevItems, { ...product, quantity: product.stock }];
      }

      return [...prevItems, { ...product, quantity }];
    });
  };

  const updateQuantity = (productId, quantity, stockLimit) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (quantity > stockLimit) {
      alert(`Cannot exceed stock limit. Only ${stockLimit} items available.`);
      quantity = stockLimit;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartItemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

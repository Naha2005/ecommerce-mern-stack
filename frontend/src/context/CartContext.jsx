import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { user, getAuthHeaders, API_URL } = useContext(AuthContext);

  // NEW CODE START
  // Load cart from database or local storage depending on auth status
  useEffect(() => {
    const fetchCart = async () => {
      if (user && user.token) {
        try {
          const response = await fetch(`${API_URL}/auth/cart`, {
            headers: getAuthHeaders(),
          });
          const data = await response.json();
          if (response.ok && data.length > 0) {
            const formattedCart = data.map((item) => ({
              product: item.product._id || item.product,
              name: item.name,
              imageUrl: item.imageUrl,
              price: item.price,
              countInStock: item.countInStock || (item.product ? item.product.countInStock : 0),
              qty: item.qty,
            }));
            setCartItems(formattedCart);
            localStorage.setItem('cartItems', JSON.stringify(formattedCart));
          }
        } catch (error) {
          console.error('Failed to fetch cart from database:', error);
        }
      } else {
        const storedCart = localStorage.getItem('cartItems');
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        } else {
          setCartItems([]);
        }
      }
    };
    fetchCart();
  }, [user]);

  const saveCart = async (items) => {
    setCartItems(items);
    localStorage.setItem('cartItems', JSON.stringify(items));

    if (user && user.token) {
      try {
        await fetch(`${API_URL}/auth/cart`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({ cartItems: items }),
        });
      } catch (error) {
        console.error('Failed to sync cart to database:', error);
      }
    }
  };
  // NEW CODE END

  const addToCart = (product, qty = 1) => {
    const itemExists = cartItems.find((item) => item.product === product._id);

    if (itemExists) {
      const updated = cartItems.map((item) =>
        item.product === product._id
          ? { ...item, qty: Math.min(item.qty + qty, product.countInStock) }
          : item
      );
      saveCart(updated);
    } else {
      const newItem = {
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        price: product.price,
        countInStock: product.countInStock,
        qty: qty,
      };
      saveCart([...cartItems, newItem]);
    }
  };

  const removeFromCart = (id) => {
    const updated = cartItems.filter((item) => item.product !== id);
    saveCart(updated);
  };

  const updateQty = (id, qty) => {
    const updated = cartItems.map((item) =>
      item.product === id ? { ...item, qty: Number(qty) } : item
    );
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  // Pricing calculations
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 10;
  const taxPrice = Number((0.08 * itemsPrice).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        itemsPrice: Number(itemsPrice.toFixed(2)),
        shippingPrice,
        taxPrice,
        totalPrice,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

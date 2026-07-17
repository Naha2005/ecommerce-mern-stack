import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, getAuthHeaders, API_URL } = useContext(AuthContext);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // NEW CODE START
  // Load wishlist from database if logged in, else from localStorage
  const fetchWishlist = async () => {
    if (user && user.token) {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/auth/wishlist`, {
          headers: getAuthHeaders(),
        });
        const data = await response.json();
        if (response.ok) {
          setWishlistItems(data);
        }
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        setLoading(false);
      }
    } else {
      const localWishlist = localStorage.getItem('wishlistItems');
      if (localWishlist) {
        setWishlistItems(JSON.parse(localWishlist));
      } else {
        setWishlistItems([]);
      }
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const saveWishlist = (items) => {
    setWishlistItems(items);
    if (!user) {
      localStorage.setItem('wishlistItems', JSON.stringify(items));
    }
  };

  const addToWishlist = async (product) => {
    const itemExists = wishlistItems.some((item) => item._id === product._id);
    if (itemExists) return;

    const updated = [...wishlistItems, product];
    saveWishlist(updated);

    if (user && user.token) {
      try {
        await fetch(`${API_URL}/auth/wishlist`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ productId: product._id }),
        });
      } catch (error) {
        console.error('Error saving wishlist item to backend:', error);
      }
    }
  };

  const removeFromWishlist = async (productId) => {
    const updated = wishlistItems.filter((item) => item._id !== productId);
    saveWishlist(updated);

    if (user && user.token) {
      try {
        await fetch(`${API_URL}/auth/wishlist/${productId}`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
        });
      } catch (error) {
        console.error('Error deleting wishlist item from backend:', error);
      }
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item._id === productId);
  };
  // NEW CODE END

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        loading,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

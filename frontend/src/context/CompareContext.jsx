import React, { createContext, useState, useEffect } from 'react';

export const CompareContext = createContext();

export const CompareProvider = ({ children }) => {
  const [compareItems, setCompareItems] = useState([]);

  // NEW CODE START
  useEffect(() => {
    const storedCompare = localStorage.getItem('compareItems');
    if (storedCompare) {
      setCompareItems(JSON.parse(storedCompare));
    }
  }, []);

  const saveCompare = (items) => {
    setCompareItems(items);
    localStorage.setItem('compareItems', JSON.stringify(items));
  };

  const addToCompare = (product) => {
    const exists = compareItems.some((item) => item._id === product._id);
    if (exists) return;
    
    if (compareItems.length >= 4) {
      alert('You can compare up to 4 products at a time.');
      return;
    }
    
    saveCompare([...compareItems, product]);
  };

  const removeFromCompare = (productId) => {
    saveCompare(compareItems.filter((item) => item._id !== productId));
  };

  const isInCompare = (productId) => {
    return compareItems.some((item) => item._id === productId);
  };

  const clearCompare = () => {
    saveCompare([]);
  };
  // NEW CODE END

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        isInCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

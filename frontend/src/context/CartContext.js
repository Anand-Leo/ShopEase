import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const emptyCart = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
};

export const CartProvider = ({ children }) => {
  const { token } = useAuth();

  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      fetchCart().catch(() => {});
    } else {
      setCart(emptyCart);
      setError(null);
    }
  }, [token]);

  const execute = async (request) => {
    setLoading(true);
    setError(null);

    try {
      const response = await request();
      setCart(response.data);
      return response.data;
    } catch (error) {
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = () =>
    execute(() => api.get('/cart'));

  const addToCart = (productId, quantity = 1) =>
    execute(() =>
      api.post('/cart', {
        productId,
        quantity,
      })
    );

  const updateQuantity = (id, quantity) =>
    execute(() =>
      api.put(`/cart/${id}`, null, {
        params: { quantity },
      })
    );

  const removeItem = (id) =>
    execute(() => api.delete(`/cart/${id}`));

  const clearLocalCart = () => {
    setCart(emptyCart);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items || [],
        totalItems: cart.totalItems || 0,
        totalAmount: cart.totalAmount || 0,
        loading,
        error,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      'useCart must be used inside CartProvider'
    );
  }

  return context;
};
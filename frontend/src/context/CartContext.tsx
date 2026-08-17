import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  price: number;
  active_price: number;
  total_price: number;
  name: string;
  image: string;
  stock: number;
  discount_price: number | null;
  product_price: number;
}

interface CartContextType {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  isLoading: boolean;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }
    try {
      setIsLoading(true);
      const response = await cartAPI.get();
      setItems(response.data.data.items || []);
      setSubtotal(response.data.data.subtotal || 0);
    } catch (error) {
      // Silently fail — cart will show empty
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(async (productId: number, quantity: number = 1) => {
    try {
      await cartAPI.addItem({ product_id: productId, quantity });
      await refreshCart();
      toast.success('Added to cart!');
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to add to cart';
      toast.error(msg);
      throw error;
    }
  }, [refreshCart]);

  const updateQuantity = useCallback(async (itemId: number, quantity: number) => {
    try {
      await cartAPI.updateItem(itemId, quantity);
      await refreshCart();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to update cart';
      toast.error(msg);
    }
  }, [refreshCart]);

  const removeItem = useCallback(async (itemId: number) => {
    try {
      await cartAPI.removeItem(itemId);
      await refreshCart();
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  }, [refreshCart]);

  const clearCart = useCallback(async () => {
    try {
      await cartAPI.clear();
      setItems([]);
      setSubtotal(0);
    } catch (error) {
      toast.error('Failed to clear cart');
    }
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, subtotal, itemCount, isLoading, addToCart, updateQuantity, removeItem, clearCart, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

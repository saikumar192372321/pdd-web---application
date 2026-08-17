import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  price: number;
  discount_price: number | null;
  image: string;
  stock: number;
  status: string;
  category_name: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  itemCount: number;
  isLoading: boolean;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) { setItems([]); return; }
    try {
      setIsLoading(true);
      const response = await wishlistAPI.get();
      setItems(response.data.data || []);
    } catch {
      // Silent fail
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { refreshWishlist(); }, [refreshWishlist]);

  const isWishlisted = useCallback((productId: number) => {
    return items.some((item) => item.product_id === productId);
  }, [items]);

  const toggleWishlist = useCallback(async (productId: number) => {
    if (!isAuthenticated) {
      toast.error('Please login to save products to wishlist');
      return;
    }
    if (isWishlisted(productId)) {
      await wishlistAPI.remove(productId);
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      toast.success('Removed from wishlist');
    } else {
      await wishlistAPI.add(productId);
      await refreshWishlist();
      toast.success('Added to wishlist!');
    }
  }, [isAuthenticated, isWishlisted, refreshWishlist]);

  return (
    <WishlistContext.Provider value={{ items, itemCount: items.length, isLoading, isWishlisted, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};

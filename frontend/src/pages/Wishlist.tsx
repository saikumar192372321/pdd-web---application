import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, getProductImage, getDiscountPercent } from '../utils/formatters';
import { EmptyState, Skeleton, Badge } from '../components/ui';
import toast from 'react-hot-toast';

const Wishlist: React.FC = () => {
  const { items, toggleWishlist, isLoading } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = async (productId: number, stock: number) => {
    if (stock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    await addToCart(productId, 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-black text-slate-900 mb-2 flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-500 fill-current" /> My Wishlist
            </h1>
            <p className="text-slate-500">{items.length} items saved</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 flex gap-4">
                <Skeleton className="w-24 h-24 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-3 py-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm text-center">
            <EmptyState
              icon={<Heart className="w-16 h-16 text-slate-200 mx-auto" />}
              title="Your wishlist is empty"
              description="Save items you love to your wishlist. Review them anytime and easily move them to your cart."
              action={
                <Link to="/shop" className="btn-primary mt-6">
                  Explore Products
                </Link>
              }
            />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => {
              const activePrice = item.discount_price || item.price;
              const discount = getDiscountPercent(item.price, item.discount_price || 0);
              const isOutOfStock = item.stock === 0;

              return (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden group hover:shadow-md transition-shadow flex flex-col">
                  {/* Image Area */}
                  <div className="relative aspect-square bg-slate-50 p-4 flex items-center justify-center">
                    {discount > 0 && (
                      <Badge variant="danger" className="absolute top-3 left-3 z-10 font-bold">
                        -{discount}%
                      </Badge>
                    )}
                    <button 
                      onClick={() => toggleWishlist(item.product_id)}
                      className="absolute top-3 right-3 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm text-red-500 hover:scale-110 transition-transform"
                      title="Remove from wishlist"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                    
                    <Link to={`/products/${item.product_id}`} className="w-full h-full">
                      <img 
                        src={getProductImage(item.image)} 
                        alt={item.name} 
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                    
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <span className="bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-full">Out of Stock</span>
                      </div>
                    )}
                  </div>

                  {/* Content Area */}
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">{item.category_name}</p>
                    <Link to={`/products/${item.product_id}`} className="font-semibold text-slate-800 hover:text-green-600 line-clamp-2 mb-3 flex-1">
                      {item.name}
                    </Link>

                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-lg font-bold text-slate-900">{formatCurrency(activePrice)}</span>
                      {discount > 0 && (
                        <span className="text-sm text-slate-400 line-through">{formatCurrency(item.price)}</span>
                      )}
                    </div>

                    <button
                      onClick={() => handleAddToCart(item.product_id, item.stock || 0)}
                      disabled={isOutOfStock}
                      className={`w-full py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${
                        isOutOfStock 
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Wishlist;

import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, getDiscountPercent, getProductImage } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: number;
  name: string;
  price: number;
  discount_price: number | null;
  image: string | null;
  stock: number;
  minimum_stock: number;
  brand: string | null;
  category_name: string;
  unit: string;
  sku: string;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const wishlisted = isWishlisted(product.id);
  const discountPercent = getDiscountPercent(product.price, product.discount_price!);
  const activePrice = product.discount_price || product.price;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (isOutOfStock) return;
    await addToCart(product.id, 1);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    await toggleWishlist(product.id);
  };

  return (
    <div className="product-card group relative flex flex-col">
      {/* Wishlist button */}
      <button
        onClick={handleWishlist}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all
          ${wishlisted ? 'bg-red-500 text-white scale-110' : 'bg-white text-slate-400 hover:text-red-500 hover:scale-110'}`}
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
      </button>

      {/* Discount badge */}
      {discountPercent > 0 && (
        <div className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
          -{discountPercent}%
        </div>
      )}

      {/* Out of stock overlay */}
      {isOutOfStock && (
        <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center rounded-t-xl">
          <span className="bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-full">Out of Stock</span>
        </div>
      )}

      {/* Image */}
      <Link to={`/products/${product.id}`} className="block overflow-hidden bg-slate-50">
        <div className="relative h-48 overflow-hidden">
          <img
            src={getProductImage(product.image)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://placehold.co/300x200/e2e8f0/64748b?text=${encodeURIComponent(product.name.substring(0, 10))}`;
            }}
          />
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Link
              to={`/products/${product.id}`}
              className="bg-white text-slate-700 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform"
            >
              <Eye className="w-3 h-3" /> Quick View
            </Link>
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-slate-400 mb-1">{product.category_name}</p>
        <Link
          to={`/products/${product.id}`}
          className="font-semibold text-slate-800 text-sm line-clamp-2 hover:text-green-600 transition-colors mb-1 flex-1"
        >
          {product.name}
        </Link>
        {product.brand && (
          <p className="text-xs text-slate-500 mb-2">{product.brand} · {product.unit}</p>
        )}

        {/* Pricing */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-slate-900">{formatCurrency(activePrice)}</span>
          {discountPercent > 0 && (
            <span className="text-sm text-slate-400 line-through">{formatCurrency(product.price)}</span>
          )}
        </div>

        {/* Stock indicator */}
        {!isOutOfStock && product.stock <= product.minimum_stock && (
          <p className="text-xs text-orange-600 font-medium mb-2">Only {product.stock} left!</p>
        )}

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`w-full py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all
            ${isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-green-50 text-green-700 hover:bg-green-600 hover:text-white border border-green-200 hover:border-green-600'
            }`}
          id={`add-to-cart-${product.id}`}
        >
          <ShoppingCart className="w-4 h-4" />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;

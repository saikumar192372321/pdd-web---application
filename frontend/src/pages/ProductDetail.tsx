import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Shield, Truck, RotateCcw, ChevronRight, Star, Minus, Plus } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { productsAPI, reviewsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, getDiscountPercent, getProductImage, getStockStatus } from '../utils/formatters';
import { Skeleton, StarRating, Badge } from '../components/ui';
import toast from 'react-hot-toast';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewMeta, setReviewMeta] = useState({ total: 0, avgRating: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setIsLoading(true);
      try {
        if (!id) return;
        const [productRes, reviewsRes] = await Promise.all([
          productsAPI.getById(parseInt(id)),
          reviewsAPI.getByProduct(parseInt(id))
        ]);
        setProduct(productRes.data.data);
        setReviews(reviewsRes.data.data);
        setReviewMeta(reviewsRes.data.meta);
      } catch (error) {
        toast.error('Failed to load product details');
        navigate('/shop');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProductDetails();
    window.scrollTo(0, 0);
  }, [id, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="grid md:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-12 w-1/3" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) return null;

  const wishlisted = isWishlisted(product.id);
  const activePrice = product.discount_price || product.price;
  const discountPercent = getDiscountPercent(product.price, product.discount_price);
  const stockStatus = getStockStatus(product.stock, product.minimum_stock);
  const isOutOfStock = product.stock === 0;

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= product.stock) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setAddingToCart(true);
    try {
      await addToCart(product.id, quantity);
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link to="/" className="hover:text-green-600 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to={`/shop?category=${product.category_name}`} className="hover:text-green-600 transition-colors">{product.category_name}</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-800 font-medium truncate">{product.name}</span>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Left: Image Gallery */}
            <div className="p-8 lg:border-r border-slate-100 flex items-center justify-center bg-slate-50">
              <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden bg-white shadow-sm border border-slate-100">
                <img 
                  src={getProductImage(product.image)} 
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                />
                {discountPercent > 0 && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white font-bold px-3 py-1.5 rounded-full shadow-lg">
                    {discountPercent}% OFF
                  </div>
                )}
              </div>
            </div>

            {/* Right: Product Info */}
            <div className="p-8 lg:p-12">
              <div className="mb-2">
                <span className="text-sm font-bold text-green-600 uppercase tracking-wider">{product.category_name}</span>
                {product.brand && <span className="mx-2 text-slate-300">•</span>}
                {product.brand && <span className="text-sm font-medium text-slate-500">{product.brand}</span>}
              </div>
              
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-slate-900 mb-4 leading-tight">
                {product.name}
              </h1>

              {/* Ratings */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <StarRating rating={reviewMeta.avgRating} />
                  <span className="text-sm font-medium text-slate-700 ml-1">{reviewMeta.avgRating}</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <a href="#reviews" className="text-sm text-green-600 hover:underline">
                  {reviewMeta.total} Reviews
                </a>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <span className="text-sm text-slate-500">SKU: {product.sku}</span>
              </div>

              {/* Price block */}
              <div className="flex items-end gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="text-4xl font-black text-slate-900">{formatCurrency(activePrice)}</div>
                {discountPercent > 0 && (
                  <div className="text-xl font-medium text-slate-400 line-through mb-1">
                    {formatCurrency(product.price)}
                  </div>
                )}
                <div className="text-sm font-medium text-slate-500 mb-2 ml-auto">
                  Per {product.unit}
                </div>
              </div>

              {/* Stock status */}
              <div className="mb-6">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${stockStatus.color}`}>
                  <div className="w-2 h-2 rounded-full bg-current"></div>
                  {stockStatus.label}
                  {!isOutOfStock && product.stock <= product.minimum_stock && ` (${product.stock} left)`}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                {/* Quantity */}
                <div className="flex items-center border-2 border-slate-200 rounded-xl bg-white h-14">
                  <button 
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="px-4 h-full text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="w-12 text-center font-bold text-slate-800">{quantity}</div>
                  <button 
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock || isOutOfStock}
                    className="px-4 h-full text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || addingToCart}
                  className="flex-1 btn-primary h-14 rounded-xl text-lg flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {addingToCart ? 'Adding...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => {
                    if (!isAuthenticated) navigate('/login');
                    else toggleWishlist(product.id);
                  }}
                  className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-colors
                    ${wishlisted 
                      ? 'border-red-200 bg-red-50 text-red-500 hover:bg-red-100' 
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                  title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart className={`w-6 h-6 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Service Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Quality Assured</p>
                    <p className="text-xs text-slate-500">100% authentic products</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Fast Delivery</p>
                    <p className="text-xs text-slate-500">Within 24-48 hours</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-12 bg-white rounded-3xl p-8 lg:p-12 shadow-sm border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Product Description</h2>
          <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
            {product.description ? (
              <p>{product.description}</p>
            ) : (
              <p className="italic text-slate-400">No description available for this product.</p>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div id="reviews" className="mt-12 bg-white rounded-3xl p-8 lg:p-12 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Customer Reviews</h2>
            <div className="flex items-center gap-2">
              <StarRating rating={reviewMeta.avgRating} />
              <span className="font-bold text-slate-800">{reviewMeta.avgRating}</span>
              <span className="text-slate-500">({reviewMeta.total})</span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
              <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No reviews yet.</p>
              <p className="text-sm text-slate-400 mt-1">Be the first to review this product after purchase!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 font-bold flex items-center justify-center">
                        {review.reviewer_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{review.reviewer_name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <StarRating rating={review.rating} size="sm" />
                          <span className="text-xs text-slate-400">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {review.review && (
                    <p className="text-slate-600 text-sm mt-3 leading-relaxed bg-slate-50 p-4 rounded-xl">
                      "{review.review}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;

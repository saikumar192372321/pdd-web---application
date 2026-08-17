import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus, ShieldCheck } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useCart } from '../context/CartContext';
import { formatCurrency, getProductImage } from '../utils/formatters';
import { EmptyState, Button } from '../components/ui';

const Cart: React.FC = () => {
  const { items, subtotal, updateQuantity, removeItem, clearCart, isLoading } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = async (itemId: number, currentQty: number, delta: number, maxStock: number) => {
    const newQty = currentQty + delta;
    if (newQty > 0 && newQty <= maxStock) {
      await updateQuantity(itemId, newQty);
    }
  };

  const tax = subtotal * 0.05; // 5% tax
  const shipping = subtotal > 1000 ? 0 : 50; // Free shipping over 1000
  const total = subtotal + tax + shipping;

  if (isLoading && items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-black text-slate-900 mb-2">Shopping Cart</h1>
            <p className="text-slate-500">{items.length} items in your cart</p>
          </div>
          {items.length > 0 && (
            <button 
              onClick={clearCart}
              className="text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm text-center">
            <EmptyState
              icon={<ShoppingBag className="w-16 h-16 text-green-100 mx-auto" />}
              title="Your cart is empty"
              description="Looks like you haven't added any items to your cart yet."
              action={
                <Link to="/shop" className="btn-primary mt-6">
                  Start Shopping
                </Link>
              }
            />
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-6 group hover:shadow-md transition-shadow">
                  {/* Image */}
                  <Link to={`/products/${item.product_id}`} className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 p-2">
                    <img 
                      src={getProductImage(item.image)} 
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 w-full text-center sm:text-left">
                    <Link to={`/products/${item.product_id}`} className="font-bold text-slate-800 text-lg hover:text-green-600 transition-colors line-clamp-2 mb-2">
                      {item.name}
                    </Link>
                    
                    <div className="flex items-center justify-center sm:justify-start gap-4 mb-4">
                      <div className="text-lg font-black text-slate-900">{formatCurrency(item.active_price)}</div>
                      {item.discount_price && (
                        <div className="text-sm font-medium text-slate-400 line-through">
                          {formatCurrency(item.product_price)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between w-full">
                      {/* Quantity Control */}
                      <div className="flex items-center border-2 border-slate-200 rounded-lg bg-white">
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity, -1, item.stock)}
                          disabled={item.quantity <= 1}
                          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="w-10 text-center font-bold text-slate-800 text-sm">
                          {item.quantity}
                        </div>
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity, 1, item.stock)}
                          disabled={item.quantity >= item.stock}
                          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 sticky top-24">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h2>
                
                <div className="space-y-4 text-sm mb-6">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span className="font-semibold text-slate-800">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax (5%)</span>
                    <span className="font-semibold text-slate-800">{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span className="font-semibold text-slate-800">
                      {shipping === 0 ? <span className="text-green-600">Free</span> : formatCurrency(shipping)}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded text-center">
                      Add {formatCurrency(1000 - subtotal)} more for free shipping!
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-6 mb-8">
                  <div className="flex justify-between items-end">
                    <span className="text-base font-bold text-slate-900">Total</span>
                    <span className="text-2xl font-black text-green-600">{formatCurrency(total)}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 text-right">Inclusive of all taxes</p>
                </div>

                <Button 
                  onClick={() => navigate('/checkout')}
                  fullWidth
                  size="lg"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="mb-4"
                >
                  Proceed to Checkout
                </Button>
                
                <Link to="/shop" className="btn btn-outline w-full text-center">
                  Continue Shopping
                </Link>

                <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-green-500" /> Secure Checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Cart;

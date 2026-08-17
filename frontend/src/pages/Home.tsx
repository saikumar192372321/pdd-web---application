import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Shield, Truck, Star, TrendingUp, Sparkles, ChevronRight } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProductCard from '../components/product/ProductCard';
import { productsAPI, categoriesAPI } from '../services/api';
import { Skeleton } from '../components/ui';

const categories = [
  { name: 'Rice', icon: '🌾', color: 'from-amber-100 to-amber-50', border: 'border-amber-200' },
  { name: 'Pulses', icon: '🫘', color: 'from-orange-100 to-orange-50', border: 'border-orange-200' },
  { name: 'Spices', icon: '🌶️', color: 'from-red-100 to-red-50', border: 'border-red-200' },
  { name: 'Oil', icon: '🫙', color: 'from-yellow-100 to-yellow-50', border: 'border-yellow-200' },
  { name: 'Flour', icon: '🌽', color: 'from-lime-100 to-lime-50', border: 'border-lime-200' },
  { name: 'Beverages', icon: '☕', color: 'from-brown-100 to-stone-50', border: 'border-stone-200' },
  { name: 'Snacks', icon: '🍿', color: 'from-purple-100 to-purple-50', border: 'border-purple-200' },
  { name: 'Household', icon: '🧹', color: 'from-cyan-100 to-cyan-50', border: 'border-cyan-200' },
];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<any[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featured, trending, latest] = await Promise.all([
          productsAPI.getAll({ limit: 8, page: 1 }),
          productsAPI.getAll({ limit: 4, sort: 'price_asc', page: 1 }),
          productsAPI.getAll({ limit: 4, sort: 'newest', page: 1 }),
        ]);
        setFeaturedProducts(featured.data.data);
        setTrendingProducts(trending.data.data);
        setNewArrivals(latest.data.data);
      } catch {
        // Products won't load if backend not running
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) navigate(`/shop?keyword=${encodeURIComponent(heroSearch.trim())}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-gradient min-h-[520px] flex items-center pt-24 pb-16 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-20 right-10 w-72 h-72 bg-green-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-20 w-64 h-64 bg-green-400/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-green-500/20 border border-green-500/30 text-green-300 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                India's Premium Wholesale Platform
              </div>
              <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-white leading-tight mb-4">
                Quality Groceries<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                  At Best Prices
                </span>
              </h1>
              <p className="text-slate-300 text-lg mb-8 max-w-lg leading-relaxed">
                Shop from our curated selection of premium groceries, pulses, spices, and household essentials. Fresh, authentic, and delivered to your doorstep.
              </p>

              {/* Search bar */}
              <form onSubmit={handleHeroSearch} className="flex gap-2 mb-8 max-w-lg">
                <input
                  type="text"
                  placeholder="Search for rice, dal, spices..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="flex-1 px-5 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:border-green-400 focus:bg-white/15 transition-all"
                  id="hero-search-input"
                />
                <button
                  type="submit"
                  className="btn-primary px-6 py-3.5 rounded-xl font-semibold flex items-center gap-2"
                >
                  Search <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Stats */}
              <div className="flex items-center gap-6">
                {[
                  { value: '500+', label: 'Products' },
                  { value: '10k+', label: 'Happy Customers' },
                  { value: '4.8★', label: 'Rating' },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl font-black text-white">{stat.value}</div>
                    <div className="text-xs text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero visual */}
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="w-80 h-80 bg-gradient-to-br from-green-500/30 to-green-700/20 rounded-3xl border border-green-500/20 flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-4 p-8">
                    {['🌾', '🫘', '🌶️', '🫙'].map((emoji, i) => (
                      <div key={i} className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm border border-white/10">
                        {emoji}
                      </div>
                    ))}
                  </div>
                </div>
                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 bg-green-500 text-white px-3 py-2 rounded-xl text-sm font-bold shadow-lg">
                  ✓ Fresh Stock
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white text-slate-800 px-3 py-2 rounded-xl text-sm font-bold shadow-lg flex items-center gap-2">
                  <Truck className="w-4 h-4 text-green-600" /> Free Delivery
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'Free Delivery', desc: 'On orders over ₹1,000' },
              { icon: Shield, title: 'Secure Payments', desc: 'SSL encrypted checkout' },
              { icon: Star, title: 'Quality Assured', desc: '100% authentic products' },
              { icon: TrendingUp, title: 'Best Prices', desc: 'Wholesale rates daily' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-heading">Shop by Category</h2>
          <Link to="/shop" className="text-green-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${cat.name}`}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl bg-gradient-to-b ${cat.color} border ${cat.border} hover:shadow-md transition-all hover:-translate-y-1 group`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-xs font-semibold text-slate-700 text-center">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-48 flex items-center justify-center opacity-10">
            <ShoppingBag className="w-40 h-40" />
          </div>
          <div className="relative">
            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-3 inline-block">LIMITED OFFER</span>
            <h2 className="text-white font-display font-black text-2xl sm:text-3xl mb-2">Use Code WELCOME50</h2>
            <p className="text-green-100 mb-4">Get ₹50 off on your first order above ₹500. Valid for new customers only!</p>
            <Link to="/shop" className="bg-white text-green-700 font-bold px-6 py-2.5 rounded-xl hover:bg-green-50 transition-colors inline-flex items-center gap-2">
              Shop Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-heading">Featured Products</h2>
          <Link to="/shop" className="text-green-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden">
                <Skeleton className="h-48" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-8" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>No products available. Set up the database to see products here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Two column banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <span className="text-amber-600 font-bold text-xs uppercase tracking-wider">New Arrivals</span>
              <h3 className="font-display font-black text-xl text-slate-800 mt-1 mb-2">Fresh Stock<br />Every Week</h3>
              <Link to="/shop?sort=newest" className="text-amber-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                Explore Now <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="text-6xl">🌟</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <span className="text-green-600 font-bold text-xs uppercase tracking-wider">Best Sellers</span>
              <h3 className="font-display font-black text-xl text-slate-800 mt-1 mb-2">Top Selling<br />Products</h3>
              <Link to="/shop?sort=price_asc" className="text-green-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                Shop Now <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="text-6xl">🏆</div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-heading">New Arrivals</h2>
            <Link to="/shop?sort=newest" className="text-green-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default Home;

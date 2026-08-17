import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, Search, ChevronDown, SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProductCard from '../components/product/ProductCard';
import { productsAPI, categoriesAPI } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import { Pagination, Skeleton, EmptyState } from '../components/ui';

const sortOptions = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State from URL
  const initialKeyword = searchParams.get('keyword') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialSort = searchParams.get('sort') || 'newest';
  const initialPage = parseInt(searchParams.get('page') || '1');

  // Local state
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter state
  const [keyword, setKeyword] = useState(initialKeyword);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  
  const debouncedKeyword = useDebounce(keyword, 500);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoriesAPI.getAll();
        setCategories(res.data.data);
      } catch (e) {
        console.error("Failed to load categories", e);
      }
    };
    fetchCategories();
  }, []);

  // Update URL and fetch products when filters change
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        // Update URL params
        const params = new URLSearchParams();
        if (debouncedKeyword) params.set('keyword', debouncedKeyword);
        if (category) params.set('category', category);
        if (sort !== 'newest') params.set('sort', sort);
        if (page > 1) params.set('page', page.toString());
        setSearchParams(params, { replace: true });

        const res = await productsAPI.getAll({
          keyword: debouncedKeyword,
          category,
          sort,
          page,
          limit: 12
        });
        
        setProducts(res.data.data);
        setPagination(res.data.pagination);
      } catch (e) {
        console.error("Failed to load products", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [debouncedKeyword, category, sort, page, setSearchParams]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, category, sort]);

  const clearFilters = () => {
    setKeyword('');
    setCategory('');
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-black text-slate-900 mb-2">Shop Products</h1>
          <p className="text-slate-500">
            {isLoading ? 'Loading products...' : `Showing ${products.length} of ${pagination.total} products`}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile filter button */}
          <button 
            onClick={() => setIsMobileFiltersOpen(true)}
            className="lg:hidden flex items-center justify-center gap-2 w-full py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 shadow-sm"
          >
            <Filter className="w-5 h-5" /> Filters & Sort
          </button>

          {/* Sidebar Filters - Desktop & Mobile */}
          <aside className={`
            lg:w-64 flex-shrink-0
            ${isMobileFiltersOpen ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden lg:block'}
          `}>
            {isMobileFiltersOpen && (
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <h2 className="text-xl font-bold">Filters</h2>
                <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 bg-slate-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="space-y-8 sticky top-24">
              {/* Search */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Search className="w-4 h-4" /> Search
                </h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  {keyword && (
                    <button onClick={() => setKeyword('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                      <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                    </button>
                  )}
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Categories</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="radio"
                      name="category"
                      checked={category === ''}
                      onChange={() => setCategory('')}
                      className="w-4 h-4 text-green-600 border-slate-300 focus:ring-green-500"
                    />
                    <span className={`text-sm ${category === '' ? 'font-semibold text-green-700' : 'text-slate-600 group-hover:text-slate-900'}`}>
                      All Categories
                    </span>
                  </label>
                  {categories.map((c) => (
                    <label key={c.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="category"
                        checked={category === c.name}
                        onChange={() => setCategory(c.name)}
                        className="w-4 h-4 text-green-600 border-slate-300 focus:ring-green-500"
                      />
                      <span className={`text-sm ${category === c.name ? 'font-semibold text-green-700' : 'text-slate-600 group-hover:text-slate-900'}`}>
                        {c.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Sort (Mobile only - Desktop has it on top) */}
              <div className="lg:hidden">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Sort By</h3>
                <div className="space-y-2">
                  {sortOptions.map((option) => (
                    <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="sort_mobile"
                        checked={sort === option.value}
                        onChange={() => setSort(option.value)}
                        className="w-4 h-4 text-green-600 border-slate-300 focus:ring-green-500"
                      />
                      <span className="text-sm text-slate-600">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Clear filters */}
              {(keyword || category || sort !== 'newest') && (
                <button
                  onClick={clearFilters}
                  className="w-full py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                >
                  Clear All Filters
                </button>
              )}

              {isMobileFiltersOpen && (
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="w-full py-3 mt-4 text-sm font-semibold text-white bg-slate-900 rounded-xl lg:hidden"
                >
                  Show Results
                </button>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Desktop Sort Bar */}
            <div className="hidden lg:flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Sort by:</span>
              </div>
              <div className="flex gap-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSort(option.value)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      sort === option.value
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {Array(8).fill(0).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm">
                    <Skeleton className="h-48" />
                    <div className="p-4 space-y-3">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-8 w-full mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 border border-slate-100 text-center">
                <EmptyState
                  icon={<Search className="w-12 h-12" />}
                  title="No products found"
                  description="Try adjusting your search or filters to find what you're looking for."
                  action={
                    <button onClick={clearFilters} className="btn btn-outline mt-4">
                      Clear Filters
                    </button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                
                {/* Pagination */}
                <div className="mt-12 flex justify-center">
                  <Pagination 
                    currentPage={pagination.page} 
                    totalPages={pagination.pages} 
                    onPageChange={setPage} 
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Shop;

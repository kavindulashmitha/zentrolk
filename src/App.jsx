import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from './context/AppContext';
import Header from './components/Header';
import HeroCarousel from './components/HeroCarousel';
import CategoryCircles from './components/CategoryCircles';
import TopBrandsSection from './components/TopBrandsSection';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import BrandStoreView from './components/BrandStoreView';
import SellerPortalModal from './components/SellerPortalModal';
import CustomerAuthModal from './components/CustomerAuthModal';
import AdminPortalModal from './components/AdminPortalModal';
import AdminPage from './components/AdminPage';
import OrderModal from './components/OrderModal';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';
import Footer from './components/Footer';
import {
  ChevronRight,
  Flame,
  RotateCcw,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

export default function App() {
  const {
    products,
    suppliers,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    viewingSupplierId,
    setViewingSupplierId
  } = useApp();

  // URL route handling for /admin
  const [currentRoute, setCurrentRoute] = useState(() => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path === '/admin' || hash === '#/admin' || hash === '#admin') {
      return '/admin';
    }
    return '/';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path === '/admin' || hash === '#/admin' || hash === '#admin') {
        setCurrentRoute('/admin');
      } else {
        setCurrentRoute('/');
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateToStore = () => {
    window.history.pushState({}, '', '/');
    window.location.hash = '';
    setCurrentRoute('/');
  };

  // Filter approved products for public marketplace (Unconditional Hook)
  const approvedProducts = useMemo(() => {
    return products.filter(p => p.status === 'approved');
  }, [products]);

  // Apply Category and Search filtering (Unconditional Hook)
  const filteredProducts = useMemo(() => {
    return approvedProducts.filter(product => {
      const matchesCategory =
        activeCategory === 'all' || product.category === activeCategory;

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === '' ||
        product.title.toLowerCase().includes(query) ||
        product.brandName.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [approvedProducts, activeCategory, searchQuery]);

  // If visiting /admin, render dedicated Admin Portal
  if (currentRoute === '/admin') {
    return (
      <>
        <AdminPage onNavigateToStore={navigateToStore} />
        <Toast />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans">
      {/* MegaMart-Styled Header with Navigation and Search */}
      <Header />

      {/* Main Content */}
      <main className="flex-1">
        {viewingSupplierId ? (
          /* Dedicated Brand Store / Catalog view */
          <BrandStoreView />
        ) : (
          /* Main MegaMart-style Storefront matching user reference image */
          <div className="space-y-4 sm:space-y-6">
            {/* 1. Hero Carousel Banner (SMART WEARABLE UP TO 80% OFF) */}
            <HeroCarousel />

            {/* 2. Section: Grab the best deal on Apparel (Matches Section 1 in Uploaded Image!) */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-sans">
                    Grab the best deal on <span className="text-[#008ecc]">{activeCategory === 'all' ? 'Apparel' : activeCategory}</span>
                  </h3>
                  <div className="h-4 w-[2px] bg-slate-300" />
                </div>

                <div className="flex items-center gap-3">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#008ecc] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear Search</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                    className="text-xs font-semibold text-[#008ecc] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>View All</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Deal Cards Row matching reference Section 1 */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 my-4 shadow-xs">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <h4 className="text-sm font-bold text-slate-900 mb-1">
                    No products found matching your search
                  </h4>
                  <button
                    type="button"
                    onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                    className="text-xs font-bold text-[#008ecc] underline mt-2 cursor-pointer"
                  >
                    View All Items
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5 pt-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>

            {/* 3. Section: Shop From Top Categories (Circular Avatars matching Section 2 in Uploaded Image!) */}
            <CategoryCircles />

            {/* 4. Section: Top Apparel Brands (Pastel Cards matching Section 3 in Uploaded Image!) */}
            <TopBrandsSection />

            {/* 5. Section: Daily Essentials / All Live Collections */}
            <section id="marketplace-products-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-sans">
                    Trending <span className="text-[#008ecc]">Factory Direct Collections</span>
                  </h3>
                  <div className="h-4 w-[2px] bg-slate-300" />
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  Total <strong className="text-[#008ecc] font-bold">{approvedProducts.length}</strong> items in marketplace
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 pt-6">
                {approvedProducts.slice(0, 8).map((product) => (
                  <ProductCard key={`trending-${product.id}`} product={product} />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Global Modals & Drawers */}
      <ProductDetailModal />
      <SellerPortalModal />
      <CustomerAuthModal />
      <AdminPortalModal />
      <OrderModal />
      <CartDrawer />
      <Toast />

      {/* MegaMart Solid Blue Footer matching bottom of reference image! */}
      <Footer />
    </div>
  );
}

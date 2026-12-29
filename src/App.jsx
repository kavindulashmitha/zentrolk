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
    setViewingSupplierId,
    selectedProduct
  } = useApp();

  // Read optional ?q= search param on initial load (supports Google SearchAction)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(q);
    }
  }, [setSearchQuery]);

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

  // Keep page title and robots meta synced with active view for SEO
  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (currentRoute === '/admin') {
      document.title = 'Admin Portal | Zentro Lanka.lk';
      if (robotsMeta) robotsMeta.setAttribute('content', 'noindex, nofollow');
      return;
    }

    if (robotsMeta) {
      robotsMeta.setAttribute(
        'content',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }

    if (selectedProduct?.title) {
      document.title = `${selectedProduct.title} | Zentro Lanka.lk`;
    } else if (viewingSupplierId) {
      const sup = suppliers.find((s) => s.id === viewingSupplierId);
      document.title = sup?.brandName
        ? `${sup.brandName} Official Store | Zentro Lanka.lk`
        : 'Brand Store | Zentro Lanka.lk';
    } else if (activeCategory !== 'all') {
      document.title = `${activeCategory} Fashion | Zentro Lanka.lk`;
    } else {
      document.title = 'Zentro Lanka.lk | Wear Your Style - Fashion & Apparel Marketplace Sri Lanka';
    }
  }, [currentRoute, selectedProduct, viewingSupplierId, suppliers, activeCategory]);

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
        (product.title || '').toLowerCase().includes(query) ||
        (product.brandName || '').toLowerCase().includes(query) ||
        (product.category || '').toLowerCase().includes(query) ||
        (product.description || '').toLowerCase().includes(query);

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
            <h1 className="sr-only">
              Zentro Lanka.lk (zentrolanka.lk) — Sri Lanka&apos;s Multi-Vendor Fashion &amp; Apparel Marketplace
            </h1>
            {/* 1. Hero Carousel Banner (SMART WEARABLE UP TO 80% OFF) */}
            <HeroCarousel />

            {/* 2. Section: Grab the best deal on Apparel */}
            <section id="deal-products-section" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
              <div className="flex items-center justify-between border-b border-slate-200">
                <div className="pb-2.5 border-b-2 border-[#008ecc]">
                  <h3 className="text-sm sm:text-lg font-bold text-slate-900 font-sans">
                    Grab the best deal on <span className="text-[#008ecc]">{activeCategory === 'all' ? 'Apparel' : activeCategory}</span>
                  </h3>
                </div>

                <div className="flex items-center gap-3 pb-2">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#008ecc] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span className="hidden sm:inline">Clear Search</span>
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

              {/* Deal Cards Grid */}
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
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-5 pt-4 sm:pt-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>

            {/* 3. Section: Shop From Top Categories */}
            <CategoryCircles />

            {/* 4. Section: Top Apparel Brands */}
            <TopBrandsSection />

            {/* 5. Section: Daily Essentials / All Live Collections */}
            <section id="marketplace-products-section" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
              <div className="flex items-center justify-between border-b border-slate-200">
                <div className="pb-2.5 border-b-2 border-[#008ecc]">
                  <h3 className="text-sm sm:text-lg font-bold text-slate-900 font-sans">
                    Trending <span className="text-[#008ecc]">Factory Direct Collections</span>
                  </h3>
                </div>

                <div className="text-[11px] sm:text-xs text-slate-500 font-medium pb-2">
                  Total <strong className="text-[#008ecc] font-bold">{approvedProducts.length}</strong> items
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6 pt-4 sm:pt-6">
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

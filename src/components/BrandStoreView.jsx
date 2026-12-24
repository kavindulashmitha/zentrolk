import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ProductCard from './ProductCard';
import SupplierLogo from './SupplierLogo';
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  Phone,
  Search,
  Store,
  Star,
  ShieldCheck,
  Truck,
  Sparkles,
  ShoppingBag
} from 'lucide-react';

export default function BrandStoreView() {
  const {
    viewingSupplierId,
    setViewingSupplierId,
    suppliers,
    products,
    setIsSellerModalOpen,
    currentUser,
    switchRole
  } = useApp();

  const [brandCategoryFilter, setBrandCategoryFilter] = useState('all');
  const [brandSearch, setBrandSearch] = useState('');

  const supplier = suppliers.find(s => s.id === viewingSupplierId) || suppliers[0];

  // Get approved items for this supplier
  const brandProducts = products.filter(
    p => p.supplierId === supplier.id && p.status === 'approved'
  );

  const filteredProducts = brandProducts.filter(p => {
    const matchesCat = brandCategoryFilter === 'all' || p.category === brandCategoryFilter;
    const matchesSearch =
      brandSearch === '' ||
      p.title.toLowerCase().includes(brandSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(brandSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const isCurrentSeller = currentUser.role === 'seller' && currentUser.supplierId === supplier.id;

  return (
    <div className="min-h-screen bg-[#fafafc] pb-24 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Return Bar */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-[69px] z-20 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setViewingSupplierId(null)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-amber-800 transition cursor-pointer group"
          >
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-amber-100 transition">
              <ArrowLeft className="w-3.5 h-3.5" />
            </div>
            <span>Back to All Brands & Marketplace</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Official Brand Store:</span>
            <strong className="text-slate-900 bg-slate-100 px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1.5">
              <SupplierLogo supplier={supplier} brandName={supplier.brandName} size="xs" />
              <span>{supplier.brandName}</span>
            </strong>
          </div>
        </div>
      </div>

      {/* Brand Store Banner & Flagship Header */}
      <div className="relative bg-white border-b border-slate-200 overflow-hidden">
        {/* Subtle decorative background */}
        <div className="h-44 sm:h-52 w-full relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950">
          <img
            src={supplier.banner}
            alt={supplier.brandName}
            className="w-full h-full object-cover opacity-35 mix-blend-overlay scale-105 filter blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/30" />
        </div>

        {/* Brand Information & Real Name Heading (Fixed "Brand" placeholder -> Real Brand Name) */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 sm:-mt-20 pb-8 text-center">
          {/* Logo Badge */}
          <div className="inline-block relative">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white p-1 shadow-2xl border-2 border-white ring-4 ring-amber-500/20 overflow-hidden mx-auto">
              <img
                src={supplier.logo}
                alt={supplier.brandName}
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            {supplier.verified && (
              <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full shadow-md border-2 border-white" title="Verified Sri Lankan Supplier">
                <BadgeCheck className="w-4 h-4" />
              </span>
            )}
          </div>

          {/* Actual Brand Name Heading as requested! */}
          <div className="mt-3 space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-widest bg-amber-50 text-amber-800 border border-amber-200/60 mb-1">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Verified Brand Partner</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-950 font-serif tracking-tight">
              {supplier.brandName}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto font-sans leading-relaxed pt-1">
              {supplier.description}
            </p>
          </div>

          {/* Badges / Micro Stats */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-4 text-xs text-slate-600 pt-2 border-t border-slate-100 max-w-xl mx-auto">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-semibold text-slate-800">{supplier.city}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="font-bold text-slate-900">{supplier.rating}</span> ({supplier.reviewsCount} reviews)
            </span>
            <span className="flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-semibold text-slate-800">{brandProducts.length} Items Available</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-semibold text-emerald-700">Cash On Delivery</span>
            </span>
          </div>

          {/* If current seller is viewing their own brand */}
          {isCurrentSeller && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setIsSellerModalOpen(true)}
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl shadow-md transition cursor-pointer"
              >
                + Add New Garment to {supplier.brandName}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Catalog Search & Category Filters */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['all', 'Men', 'Women', 'Children / Kids'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setBrandCategoryFilter(cat)}
                className={`text-xs px-4 py-2 rounded-xl transition cursor-pointer font-bold whitespace-nowrap ${
                  brandCategoryFilter === cat
                    ? 'bg-slate-950 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {cat === 'all' ? `All Items (${brandProducts.length})` : cat}
              </button>
            ))}
          </div>

          {/* Search inside this brand */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder={`Search in ${supplier.brandName}...`}
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="w-full bg-slate-50 text-xs text-slate-900 placeholder-slate-400 rounded-xl pl-9 pr-4 py-2 border border-slate-200 focus:outline-none focus:border-amber-600 focus:bg-white transition"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      {/* Products Grid matching Photo 3 layout */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">
              No products found in this category
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Try switching back to 'All Items' or clearing your search term.
            </p>
            <button
              type="button"
              onClick={() => { setBrandCategoryFilter('all'); setBrandSearch(''); }}
              className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
            >
              Reset Category Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

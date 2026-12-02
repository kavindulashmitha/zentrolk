import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowRight, BadgeCheck, MapPin, Store, Sparkles, Star } from 'lucide-react';

export default function BrandGrid() {
  const { suppliers, products, setViewingSupplierId, setIsSellerModalOpen } = useApp();

  return (
    <section className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Sub-header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Sri Lankan Apparel Manufacturers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 font-serif tracking-tight">
            Explore Business Brands & Catalogs
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse verified brands below to open their dedicated store and view all their manufactured clothing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSellerModalOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-4 py-2 rounded-xl transition cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <Store className="w-3.5 h-3.5 text-amber-700" />
          <span>Register New Brand</span>
        </button>
      </div>

      {/* Grid of Business Brand Cards matching Photo 1 Wireframe */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
        {suppliers.map((supplier, idx) => {
          const brandApprovedProducts = products.filter(
            p => p.supplierId === supplier.id && p.status === 'approved'
          );

          return (
            <div key={supplier.id} className="flex flex-col items-center w-full">
              {/* "Business" Label above each card as depicted in Photo 1 */}
              <div className="text-center mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-3 py-0.5 rounded-full border border-slate-200">
                  Business
                </span>
              </div>

              {/* Card Container directly matching Wireframe Photo 1 layout with luxury modern polish */}
              <div
                onClick={() => setViewingSupplierId(supplier.id)}
                className="w-full bg-white border border-slate-200/90 hover:border-amber-500/60 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col group hover:-translate-y-1.5"
              >
                {/* Header box with Brand Name (e.g. "Brand 01") matching Photo 1 */}
                <div className="border-b border-slate-100 py-3.5 px-4 text-center bg-slate-50/60 group-hover:bg-amber-50/30 transition">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-sans tracking-tight">
                    {supplier.brandNumber || `Brand 0${idx + 1}`}
                  </h3>
                  <div className="text-xs font-bold text-amber-700 tracking-wide mt-0.5">
                    {supplier.brandName}
                  </div>
                </div>

                {/* Main Body of Card */}
                <div className="p-4 flex-1 flex flex-col justify-between min-h-[220px]">
                  {/* Studio Banner & Logo */}
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 mb-3 border border-slate-100">
                    <img
                      src={supplier.banner}
                      alt={supplier.brandName}
                      className="w-full h-full object-cover group-hover:scale-108 transition duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    <div className="absolute bottom-2 left-2 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl overflow-hidden border-2 border-white shadow-md bg-white">
                        <img src={supplier.logo} alt={supplier.brandName} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-white text-xs font-bold drop-shadow">
                        {supplier.brandName}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-[10px] font-bold text-slate-900 px-2.5 py-0.5 rounded-full shadow-xs">
                      {brandApprovedProducts.length} Items
                    </div>
                  </div>

                  {/* Brand Tagline & Location */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-medium">
                        <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                        {supplier.city}
                      </span>
                      {supplier.verified && (
                        <span className="inline-flex items-center gap-0.5 font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          <BadgeCheck className="w-3 h-3 text-emerald-600" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {supplier.description}
                    </p>
                  </div>

                  {/* Enter Store Link */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">
                      Official Catalog
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-950 group-hover:text-amber-700 transition">
                      <span>Enter Store</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

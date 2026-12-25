import React from 'react';
import { useApp } from '../context/AppContext';
import { Store, ShoppingBag, ShieldCheck, Truck, Sparkles, ArrowRight } from 'lucide-react';

export default function HeroBanner() {
  const { setIsSellerModalOpen, switchRole, suppliers, products } = useApp();

  const approvedProductsCount = products.filter(p => p.status === 'approved').length;

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#15151c] to-[#0c0c0e] border-b border-white/10 py-10 sm:py-14">
      {/* Background radial gold glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>THE PREMIUM SRI LANKAN MULTI-VENDOR FASHION PLATFORM</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white font-serif leading-tight">
              Wear Your Style with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600">
                ZENTRO LANKA.LK
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto lg:mx-0 leading-relaxed font-sans">
              Discover verified local apparel suppliers, bespoke t-shirt creators, and premier fashion brands in one Daraz-like marketplace. Every product is rigorously vetted and approved by our quality team before listing.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#marketplace-grid"
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Shop Marketplace</span>
              </a>

              <button
                onClick={() => {
                  switchRole('seller');
                  setIsSellerModalOpen(true);
                }}
                className="bg-white/10 hover:bg-white/15 text-white border border-white/20 hover:border-amber-400/50 font-semibold text-sm px-6 py-3 rounded-xl flex items-center gap-2 transition-all"
              >
                <Store className="w-4 h-4 text-amber-400" />
                <span>Register Brand & Add Items</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>

            {/* Micro value props */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 max-w-lg mx-auto lg:mx-0 text-left">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Admin Approved Quality</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Store className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Direct Brand Catalogs</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Island-wide Delivery</span>
              </div>
            </div>
          </div>

          {/* Right Showcase Card - Highlighting Aveensa with Ravan Print mockup from user images */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm bg-gradient-to-b from-[#1c1c24] to-[#121217] rounded-3xl p-4 border border-amber-500/30 shadow-2xl shadow-amber-950/40 group hover:border-amber-400 transition-all">
              <div className="absolute -top-3 -right-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Featured Brand Collection</span>
              </div>

              {/* T-Shirt Front/Back showcase image */}
              <div className="relative h-64 rounded-2xl overflow-hidden bg-black/50 border border-white/10 flex items-center justify-center p-2">
                <img
                  src="/assets/ravan-mockup.jpg"
                  alt="Aveensa King Ravan"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-black/80 backdrop-blur-md rounded-xl p-2.5 border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider">
                      Aveensa Official Store
                    </span>
                    <h4 className="text-xs font-bold text-white truncate max-w-[170px]">
                      Mythic "The Ravan" Oversized Tee
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-amber-400">Rs. 3,450</span>
                    <span className="block text-[9px] text-slate-400 line-through">Rs. 4,200</span>
                  </div>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300 px-1">
                <div>
                  <span className="text-amber-400 font-bold">{suppliers.length}</span> Registered Brands
                </div>
                <div className="h-3 w-px bg-white/20" />
                <div>
                  <span className="text-amber-400 font-bold">{approvedProductsCount}</span> Live Garments
                </div>
                <div className="h-3 w-px bg-white/20" />
                <div>
                  <span className="text-amber-400 font-bold">100%</span> Islandwide COD
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

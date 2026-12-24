import React from 'react';
import { useApp } from '../context/AppContext';
import SupplierLogo from './SupplierLogo';
import { ChevronRight, ArrowRight } from 'lucide-react';

const BRAND_THEMES = [
  {
    supplierId: 'sup-1',
    brandName: 'Aveensa',
    discountText: 'UP TO 50% OFF',
    bgColor: 'bg-gradient-to-r from-[#171720] to-[#252538]',
    textColor: 'text-white',
    accentColor: 'text-amber-400',
    tagline: 'Streetwear & Heavy Graphic Tees',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&auto=format&fit=crop&q=80',
  },
  {
    supplierId: 'sup-2',
    brandName: 'Crown Luxe',
    discountText: 'UP TO 40% OFF',
    bgColor: 'bg-gradient-to-r from-[#fef3c7] to-[#fde68a]',
    textColor: 'text-slate-900',
    accentColor: 'text-amber-800',
    tagline: 'Normandy Pure Linen Collection',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&auto=format&fit=crop&q=80',
  },
  {
    supplierId: 'sup-3',
    brandName: 'Little Star',
    discountText: 'UP TO 60% OFF',
    bgColor: 'bg-gradient-to-r from-[#ffedd5] to-[#fed7aa]',
    textColor: 'text-slate-900',
    accentColor: 'text-orange-800',
    tagline: 'Organic Kids & Baby Apparel',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&auto=format&fit=crop&q=80',
  },
  {
    supplierId: 'sup-4',
    brandName: 'Velvet Flora',
    discountText: 'UP TO 45% OFF',
    bgColor: 'bg-gradient-to-r from-[#ffe4e6] to-[#fecdd3]',
    textColor: 'text-slate-900',
    accentColor: 'text-rose-800',
    tagline: 'Silk Chiffon & Party Dresses',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&auto=format&fit=crop&q=80',
  }
];

export default function TopBrandsSection() {
  const { setViewingSupplierId, suppliers } = useApp();

  return (
    <section id="top-brands-section" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* MegaMart Section Header matching reference */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="pb-2.5 border-b-2 border-[#008ecc]">
          <h3 className="text-sm sm:text-lg font-bold text-slate-900 font-sans">
            Top <span className="text-[#008ecc]">Apparel Brands</span>
          </h3>
        </div>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('marketplace-products-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="text-xs font-semibold text-[#008ecc] hover:underline flex items-center gap-0.5 pb-2 cursor-pointer"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Horizontal Swipeable Brand Cards on Phone, 2-col Tablet, 4-col Desktop */}
      <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-5 pb-2 no-scrollbar">
        {BRAND_THEMES.map((theme) => {
          const supplier = suppliers.find(s => s.id === theme.supplierId) || { brandName: theme.brandName };

          return (
            <div
              key={theme.supplierId}
              onClick={() => setViewingSupplierId(theme.supplierId)}
              className={`${theme.bgColor} ${theme.textColor} min-w-[265px] sm:min-w-0 snap-start rounded-2xl p-4 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 overflow-hidden relative group hover:-translate-y-1`}
            >
              <div className="space-y-1.5 z-10 flex-1 min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-black/10 backdrop-blur-xs inline-flex items-center gap-1.5 max-w-full">
                  <SupplierLogo supplier={supplier} brandName={theme.brandName} size="xs" />
                  <span className="truncate">{supplier.brandName}</span>
                </span>

                <div className="text-base sm:text-lg font-black tracking-tight leading-tight">
                  {theme.discountText}
                </div>

                <p className="text-[11px] opacity-80 line-clamp-1">
                  {theme.tagline}
                </p>

                <div className="pt-2 flex items-center gap-1 text-xs font-bold underline group-hover:translate-x-1 transition-transform">
                  <span>Visit Store</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>

              {/* Brand Garment Preview on Right */}
              <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden shrink-0 shadow-md bg-white/20 p-1">
                <img
                  src={theme.image}
                  alt={supplier.brandName}
                  className="w-full h-full object-cover rounded-lg group-hover:scale-108 transition duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

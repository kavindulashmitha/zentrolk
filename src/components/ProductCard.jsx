import React from 'react';
import { useApp } from '../context/AppContext';
import SupplierLogo from './SupplierLogo';
import { ShoppingBag, Star } from 'lucide-react';

export default function ProductCard({ product }) {
  const { setSelectedProduct, setViewingSupplierId } = useApp();

  const handleOrderNow = (e) => {
    e.stopPropagation();
    setSelectedProduct(product);
  };

  const handleBrandClick = (e) => {
    e.stopPropagation();
    setViewingSupplierId(product.supplierId);
  };

  const savingsAmount = product.originalPrice && product.originalPrice > product.price
    ? Number(product.originalPrice) - Number(product.price)
    : 0;

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group bg-white border border-slate-200/90 hover:border-[#008ecc] rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:shadow-sky-900/10 transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1 relative"
    >
      {/* Top Row: Brand link (with small logo on the left) & Discount Badge on Right */}
      <div className="pt-2.5 px-2.5 sm:px-3 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={handleBrandClick}
          className="text-[10px] sm:text-[11px] font-bold text-[#008ecc] hover:underline flex items-center gap-1.5 truncate max-w-[125px] sm:max-w-[155px] cursor-pointer"
          title="View Brand Store"
        >
          <SupplierLogo supplierId={product.supplierId} brandName={product.brandName} size="xs" />
          <span className="truncate">{product.brandName}</span>
        </button>

        {product.discountPercentage > 0 && (
          <span className="bg-[#008ecc] text-white text-[9px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs shrink-0">
            {product.discountPercentage}% OFF
          </span>
        )}
      </div>

      {/* Center: Garment Image on soft gradient frame */}
      <div className="relative aspect-[4/3] mx-2.5 sm:mx-3 my-2 bg-gradient-to-b from-[#f3f9fb] to-[#e9f4f9] rounded-xl flex items-center justify-center p-2 sm:p-3 overflow-hidden">
        <img
          src={product.frontImage}
          alt={product.title}
          className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80';
          }}
        />

        <span className="absolute bottom-1.5 left-1.5 bg-white/95 backdrop-blur-sm text-slate-700 text-[8px] sm:text-[9px] font-semibold px-1.5 py-0.5 rounded border border-slate-200/80 shadow-xs">
          {product.category}
        </span>
      </div>

      {/* Bottom Content */}
      <div className="p-2.5 sm:p-4 pt-1 flex flex-col justify-between flex-1">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#008ecc] transition line-clamp-2 leading-snug min-h-[32px] sm:min-h-[38px]">
            {product.title}
          </h4>

          {/* Pricing Row */}
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2 mt-1.5 sm:mt-2">
            <span className="text-sm sm:text-base font-black text-slate-900">
              Rs. {Number(product.price).toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                Rs. {Number(product.originalPrice).toLocaleString()}
              </span>
            )}
          </div>

          {savingsAmount > 0 ? (
            <div className="text-[10px] sm:text-[11px] font-bold text-emerald-600 mt-0.5">
              Save - Rs. {savingsAmount.toLocaleString()}
            </div>
          ) : (
            <div className="text-[10px] sm:text-[11px] font-bold text-[#008ecc] mt-0.5">
              Best Factory Price
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-[11px] text-amber-500 font-bold shrink-0">
            <Star className="w-3 h-3 fill-amber-400" />
            <span>{product.rating || '4.9'}</span>
          </div>

          <button
            type="button"
            onClick={handleOrderNow}
            className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-[10px] sm:text-xs py-1.5 px-2.5 sm:px-3.5 rounded-xl transition shadow-xs flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

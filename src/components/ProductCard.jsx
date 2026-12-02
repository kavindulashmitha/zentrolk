import React from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Star, BadgeCheck, Store } from 'lucide-react';

export default function ProductCard({ product }) {
  const { setSelectedProduct, setIsOrderModalOpen, setOrderProductTarget, setViewingSupplierId } = useApp();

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
      className="group bg-white border border-slate-200 hover:border-[#008ecc] rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1 relative"
    >
      {/* Top Row: Brand link on Left, Blue Discount Badge on Right */}
      <div className="pt-2.5 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleBrandClick}
          className="text-[11px] font-bold text-[#008ecc] hover:underline flex items-center gap-1 truncate max-w-[120px]"
          title="View Brand Store"
        >
          <Store className="w-3 h-3 shrink-0" />
          <span className="truncate">{product.brandName}</span>
        </button>

        {product.discountPercentage > 0 && (
          <span className="bg-[#008ecc] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs shrink-0">
            {product.discountPercentage}% OFF
          </span>
        )}
      </div>

      {/* Center: Garment Image on light soft container */}
      <div className="relative aspect-[4/3] mx-3 my-2 bg-[#f3f9fb] rounded-xl flex items-center justify-center p-3 overflow-hidden">
        <img
          src={product.frontImage}
          alt={product.title}
          className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80';
          }}
        />

        <span className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-slate-700 text-[9px] font-semibold px-1.5 py-0.5 rounded border border-slate-200 shadow-xs">
          {product.category}
        </span>
      </div>

      {/* Bottom Content matching Section 1 in uploaded image */}
      <div className="p-3.5 sm:p-4 pt-1 flex flex-col justify-between flex-1">
        <div>
          {/* Product Title */}
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#008ecc] transition line-clamp-2 leading-snug min-h-[36px]">
            {product.title}
          </h4>

          {/* Pricing Row: Current Price + Strikethrough Original Price */}
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-sm sm:text-base font-black text-slate-900">
              Rs. {Number(product.price).toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through">
                Rs. {Number(product.originalPrice).toLocaleString()}
              </span>
            )}
          </div>

          {/* Green Savings Text matching Uploaded Image! ("Save - Rs. 750") */}
          {savingsAmount > 0 ? (
            <div className="text-[11px] font-bold text-emerald-600 mt-0.5">
              Save - Rs. {savingsAmount.toLocaleString()}
            </div>
          ) : (
            <div className="text-[11px] font-bold text-[#008ecc] mt-0.5">
              Best Factory Price
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold">
            <Star className="w-3 h-3 fill-amber-400" />
            <span>{product.rating || '4.9'}</span>
          </div>

          <button
            type="button"
            onClick={handleOrderNow}
            className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs py-1.5 px-3.5 rounded-xl transition shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

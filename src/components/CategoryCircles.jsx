import React from 'react';
import { useApp } from '../context/AppContext';
import { ChevronRight } from 'lucide-react';

const CATEGORY_CIRCLES = [
  {
    id: 'Men',
    label: 'Men',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'Women',
    label: 'Women',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'Children / Kids',
    label: 'Children / Kids',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'Streetwear',
    categoryTarget: 'Men',
    label: 'Streetwear',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'Linen & Formals',
    categoryTarget: 'Men',
    label: 'Linen Wear',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'Dresses',
    categoryTarget: 'Women',
    label: 'Dresses',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'all',
    label: 'All Garments',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&auto=format&fit=crop&q=80',
  }
];

export default function CategoryCircles() {
  const { activeCategory, setActiveCategory, setViewingSupplierId } = useApp();

  const handleSelect = (circle) => {
    setActiveCategory(circle.categoryTarget || circle.id);
    setViewingSupplierId(null);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* MegaMart Section Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 font-sans">
            Shop From <span className="text-[#008ecc]">Top Categories</span>
          </h3>
          <div className="h-4 w-[2px] bg-slate-300" />
        </div>

        <button
          type="button"
          onClick={() => { setActiveCategory('all'); setViewingSupplierId(null); }}
          className="text-xs font-semibold text-[#008ecc] hover:underline flex items-center gap-0.5 cursor-pointer"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Circular Icons Row matching Uploaded MegaMart Image! */}
      <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar pt-6 pb-2">
        {CATEGORY_CIRCLES.map((cat) => {
          const isSelected = activeCategory === (cat.categoryTarget || cat.id);
          return (
            <div
              key={cat.id}
              onClick={() => handleSelect(cat)}
              className="flex flex-col items-center gap-2.5 cursor-pointer group shrink-0"
            >
              {/* Outer Circle with ring highlight */}
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 transition-all duration-300 flex items-center justify-center ${
                  isSelected
                    ? 'border-2 border-[#008ecc] ring-4 ring-[#008ecc]/20 shadow-md scale-105'
                    : 'border border-slate-200 bg-[#f3f9fb] group-hover:border-[#008ecc] group-hover:scale-105'
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                </div>
              </div>

              {/* Label below circle */}
              <span className={`text-xs font-semibold text-center transition ${
                isSelected ? 'text-[#008ecc] font-bold' : 'text-slate-700 group-hover:text-[#008ecc]'
              }`}>
                {cat.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

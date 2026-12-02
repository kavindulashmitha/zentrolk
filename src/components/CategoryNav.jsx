import React from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { Sparkles, Store, Flame, Award } from 'lucide-react';

export default function CategoryNav() {
  const {
    activeCategory,
    setActiveCategory,
    viewingSupplierId,
    setViewingSupplierId,
    suppliers
  } = useApp();

  return (
    <div className="bg-[#121217] border-b border-white/10 sticky top-[73px] z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-2 text-sm">
          {/* Main Category Links from Wireframe 1: Children / Kids | Women | Men */}
          <div className="flex items-center space-x-1 sm:space-x-3 shrink-0">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id && viewingSupplierId === null;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setViewingSupplierId(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-black font-bold shadow-md shadow-amber-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.id === 'all' && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick shortcuts */}
          <div className="flex items-center space-x-2 shrink-0 ml-4 pl-4 border-l border-white/10 text-xs">
            <button
              onClick={() => {
                const brandSection = document.getElementById('brands-showcase-section');
                if (brandSection) {
                  brandSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="text-amber-300 hover:text-amber-200 flex items-center gap-1 font-semibold px-2.5 py-1 rounded-md hover:bg-amber-500/10 transition"
            >
              <Store className="w-3.5 h-3.5 text-amber-400" />
              <span>Explore Brands ({suppliers.length})</span>
            </button>

            <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">100% Quality Checked</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

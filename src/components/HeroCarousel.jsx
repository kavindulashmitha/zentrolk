import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    tag: 'Best Deal Online on Apparel',
    title: 'SMART WEARABLE.',
    subtitle: 'UP TO 80% OFF',
    description: 'Explore verified Sri Lankan apparel manufacturers & premier clothing suppliers.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#0f1e36] via-[#162a4d] to-[#1e3a6a]',
    cta: 'Shop Now',
    categoryTarget: 'Men'
  },
  {
    tag: 'Exclusive Brand Launch',
    title: 'AVEENSA STREETWEAR.',
    subtitle: 'FLAT 40% OFF',
    description: '240 GSM heavy French terry oversized printed tees and mythic graphics.',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#1e1e24] via-[#2a2a38] to-[#172554]',
    cta: 'Explore Aveensa',
    supplierTarget: 'sup-1'
  },
  {
    tag: 'Pure Normandy Linen Collection',
    title: 'CROWN LUXE ELEGANCE.',
    subtitle: 'STARTING AT RS. 5,200',
    description: 'Tailored mandarin collar linen shirts and executive corporate wear.',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#0d3b66] via-[#008ecc] to-[#1e3a6a]',
    cta: 'Discover Linen',
    supplierTarget: 'sup-2'
  }
];

export default function HeroCarousel() {
  const { setActiveCategory, setViewingSupplierId } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-play slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[currentSlide];

  const handleCtaClick = () => {
    if (slide.supplierTarget) {
      setViewingSupplierId(slide.supplierTarget);
    } else if (slide.categoryTarget) {
      setActiveCategory(slide.categoryTarget);
      setViewingSupplierId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className={`relative rounded-3xl overflow-hidden bg-gradient-to-r ${slide.bgGradient} text-white shadow-lg transition-all duration-700 min-h-[260px] sm:min-h-[300px] flex items-center`}>
        {/* Navigation Arrow Left */}
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))}
          className="absolute left-3 sm:left-4 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition cursor-pointer"
          title="Previous slide"
        >
          <ChevronLeft className="w-5 h-5 text-[#008ecc]" />
        </button>

        {/* Navigation Arrow Right */}
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev + 1) % SLIDES.length)}
          className="absolute right-3 sm:right-4 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition cursor-pointer"
          title="Next slide"
        >
          <ChevronRight className="w-5 h-5 text-[#008ecc]" />
        </button>

        {/* Slide Content */}
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center px-10 sm:px-16 py-8">
          {/* Text Left Column */}
          <div className="md:col-span-7 space-y-3">
            <span className="text-xs font-semibold tracking-wider text-sky-200 uppercase">
              {slide.tag}
            </span>

            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight font-sans">
              {slide.title}
            </h2>

            <div className="text-base sm:text-xl font-bold text-amber-300">
              {slide.subtitle}
            </div>

            <p className="text-xs sm:text-sm text-slate-200 max-w-md line-clamp-2">
              {slide.description}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleCtaClick}
                className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <span>{slide.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Hero Garment Visual */}
          <div className="md:col-span-5 flex justify-center">
            <div className="relative w-48 sm:w-64 h-48 sm:h-64 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-xs p-2 border border-white/20 shadow-2xl flex items-center justify-center">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Carousel Dots indicator */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-6 bg-white' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

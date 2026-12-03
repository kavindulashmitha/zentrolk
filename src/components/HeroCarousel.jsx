import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

const SLIDES = [
  {
    tag: 'Best Deal Online on Apparel',
    title: 'SMART WEARABLE.',
    subtitle: 'UP TO 80% OFF',
    description: 'Explore verified Sri Lankan apparel manufacturers & premier clothing suppliers.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#0d274d] via-[#0066a1] to-[#008ecc]',
    cta: 'Shop Now',
    categoryTarget: 'Men'
  },
  {
    tag: 'Exclusive Brand Launch',
    title: 'AVEENSA STREETWEAR.',
    subtitle: 'FLAT 40% OFF',
    description: '240 GSM heavy French terry oversized printed tees and mythic graphics.',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#101c3b] via-[#1c3568] to-[#008ecc]',
    cta: 'Explore Aveensa',
    supplierTarget: 'sup-1'
  },
  {
    tag: 'Pure Normandy Linen Collection',
    title: 'CROWN LUXE ELEGANCE.',
    subtitle: 'STARTING AT RS. 5,200',
    description: 'Tailored mandarin collar linen shirts and executive corporate wear.',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'from-[#083059] via-[#0077b0] to-[#00a6eb]',
    cta: 'Discover Linen',
    supplierTarget: 'sup-2'
  }
];

export default function HeroCarousel() {
  const { setActiveCategory, setViewingSupplierId } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef(null);

  // Auto-play slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  const handleCtaClick = (slide) => {
    if (slide.supplierTarget) {
      setViewingSupplierId(slide.supplierTarget);
    } else if (slide.categoryTarget) {
      setActiveCategory(slide.categoryTarget);
      setViewingSupplierId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-2 sm:py-6">
      <div
        className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg shadow-sky-900/10"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Navigation Arrow Left */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition active:scale-95 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-[#008ecc]" />
        </button>

        {/* Navigation Arrow Right */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition active:scale-95 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#008ecc]" />
        </button>

        {/* Smooth Horizontal Sliding Track */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {SLIDES.map((slide, index) => (
            <div
              key={index}
              className={`w-full shrink-0 relative bg-gradient-to-r ${slide.bgGradient} text-white overflow-hidden`}
            >
              {/* Subtle Decorative MegaMart Background Rings */}
              <div className="pointer-events-none absolute -right-12 -top-16 w-44 h-44 sm:w-80 sm:h-80 rounded-full bg-white/10 blur-xs" />
              <div className="pointer-events-none absolute right-8 sm:right-20 -bottom-16 w-36 h-36 sm:w-64 sm:h-64 rounded-full border border-white/15 bg-white/5" />

              {/* Landscape Horizontal Layout on Phone (16:7 Banner) & Desktop */}
              <div className="relative z-10 grid grid-cols-12 gap-2 sm:gap-6 items-center px-8 sm:px-16 py-3.5 sm:py-9 min-h-[136px] sm:min-h-[290px]">
                {/* Left Column: Text & CTA */}
                <div className="col-span-7 space-y-1 sm:space-y-3 min-w-0">
                  <span className="inline-flex items-center gap-1 text-[8px] sm:text-xs font-semibold tracking-wider text-sky-100 uppercase bg-white/10 border border-white/15 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full max-w-full">
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300 shrink-0" />
                    <span className="truncate">{slide.tag}</span>
                  </span>

                  <h2 className="text-sm sm:text-4xl md:text-5xl font-black tracking-tight leading-tight font-sans truncate sm:whitespace-normal">
                    {slide.title}
                  </h2>

                  <div className="text-[11px] sm:text-xl font-extrabold text-amber-300 tracking-wide">
                    {slide.subtitle}
                  </div>

                  <p className="hidden sm:block text-xs sm:text-sm text-sky-100/90 max-w-md line-clamp-2">
                    {slide.description}
                  </p>

                  <div className="pt-0.5 sm:pt-2">
                    <button
                      type="button"
                      onClick={() => handleCtaClick(slide)}
                      className="bg-white hover:bg-sky-50 text-[#008ecc] font-bold text-[10px] sm:text-sm px-3 sm:px-6 py-1 sm:py-2.5 rounded-full shadow-md transition inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer active:scale-95"
                    >
                      <span>{slide.cta}</span>
                      <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Landscape Garment Card on Phone, Square on Larger Screens */}
                <div className="col-span-5 flex justify-end sm:justify-center">
                  <div className="relative w-32 h-20 sm:w-52 sm:h-52 md:w-64 md:h-64 rounded-xl sm:rounded-2xl overflow-hidden bg-white/15 backdrop-blur-xs p-1 sm:p-2 border border-white/25 shadow-2xl flex items-center justify-center">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover rounded-lg sm:rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel Dots indicator */}
        <div className="absolute bottom-2 sm:bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setCurrentSlide(idx)}
              className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-5 sm:w-6 bg-white' : 'w-1.5 sm:w-2 bg-white/45'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

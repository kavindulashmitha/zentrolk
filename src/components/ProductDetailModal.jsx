import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Store,
  Star,
  Check,
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  Truck,
  ChevronRight,
  BadgeCheck,
  MapPin,
  MessageSquare,
  ThumbsUp,
  UserCheck,
  Send,
  Plus
} from 'lucide-react';

export default function ProductDetailModal() {
  const {
    selectedProduct,
    setSelectedProduct,
    suppliers,
    setViewingSupplierId,
    addToCart,
    setOrderProductTarget,
    setIsOrderModalOpen,
    addProductReview,
    notify
  } = useApp();

  // State hooks declared unconditionally
  const [activeImage, setActiveImage] = useState(
    selectedProduct?.frontImage || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'
  );
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [selectedColor, setSelectedColor] = useState('Standard');
  const [quantity, setQuantity] = useState(1);

  // Customer Reviews State
  const [reviewsList, setReviewsList] = useState([
    {
      id: 1,
      author: 'Kasun Dananjaya',
      rating: 5,
      date: '2 days ago',
      verified: true,
      comment: 'Superb quality fabric! 240 GSM heavy cotton feels very premium. Print does not peel off after wash. Highly recommended for streetwear lovers in Sri Lanka.',
      sizeBought: 'L'
    },
    {
      id: 2,
      author: 'Nimasha Pathirana',
      rating: 5,
      date: '1 week ago',
      verified: true,
      comment: 'Perfect oversized drop-shoulder fit and express delivery to Kandy took only 2 days. The material is very breathable in tropical weather.',
      sizeBought: 'M'
    },
    {
      id: 3,
      author: 'Tharindu Wickramasinghe',
      rating: 5,
      date: '2 weeks ago',
      verified: true,
      comment: '100% authentic cotton material. Cash on delivery was seamless. Definitely ordering more from this brand store.',
      sizeBought: 'XL'
    }
  ]);

  const [isAddingReview, setIsAddingReview] = useState(false);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');

  // Sync state when selectedProduct changes
  useEffect(() => {
    if (selectedProduct) {
      setActiveImage(
        selectedProduct.frontImage || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'
      );
      setSelectedSize(
        selectedProduct.sizes && selectedProduct.sizes.length > 0
          ? selectedProduct.sizes[0]
          : 'Standard'
      );
      setSelectedColor(
        selectedProduct.colors && selectedProduct.colors.length > 0
          ? selectedProduct.colors[0]
          : 'Standard'
      );
      setQuantity(1);
      setIsAddingReview(false);
      if (selectedProduct.reviews && selectedProduct.reviews.length > 0) {
        setReviewsList(prev => {
          const savedIds = new Set(selectedProduct.reviews.map(r => r.id));
          return [...selectedProduct.reviews, ...prev.filter(r => !savedIds.has(r.id))];
        });
      }
    }
  }, [selectedProduct]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
      }
    };
    if (selectedProduct) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProduct, setSelectedProduct]);

  if (!selectedProduct) return null;

  const supplier = suppliers.find(s => s.id === selectedProduct.supplierId) || {
    brandName: selectedProduct.brandName,
    city: 'Colombo, Sri Lanka',
    rating: 4.9,
    description: 'Verified Sri Lankan apparel and garment manufacturer.'
  };

  const handleVisitSupplierStore = () => {
    setViewingSupplierId(selectedProduct.supplierId);
    setSelectedProduct(null);
  };

  const handleInstantOrder = () => {
    setOrderProductTarget({
      ...selectedProduct,
      selectedSize,
      selectedColor,
      orderQuantity: quantity
    });
    setSelectedProduct(null);
    setIsOrderModalOpen(true);
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, quantity);
  };

  const handleSubmitNewReview = (e) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) {
      alert('කරුණාකර ඔබගේ නම සහ Review විස්තරය ඇතුළත් කරන්න.');
      return;
    }

    const created = {
      id: Date.now(),
      author: newReviewAuthor.trim(),
      rating: newReviewRating,
      date: 'Just now',
      verified: true,
      comment: newReviewComment.trim(),
      sizeBought: selectedSize
    };

    setReviewsList(prev => [created, ...prev]);
    addProductReview(selectedProduct.id, created);
    setNewReviewAuthor('');
    setNewReviewComment('');
    setIsAddingReview(false);
    notify('ඔබගේ Review එක සාර්ථකව Database වෙත එක් විය! ස්තූතියි.', 'success');
  };

  return (
    <div
      onClick={() => setSelectedProduct(null)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#14141c] border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Bar */}
        <div className="bg-[#191924] px-6 py-3.5 border-b border-white/10 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
              {selectedProduct.category} Collection
            </span>
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              <Check className="w-3.5 h-3.5" /> In Stock ({selectedProduct.stock} Available)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            className="bg-black/60 hover:bg-black text-slate-300 hover:text-white p-1.5 rounded-full border border-white/15 transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-6 sm:p-8 flex-1 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left Column: Visuals & Front/Back Switcher */}
            <div className="md:col-span-6 space-y-4">
              <div className="relative aspect-square rounded-2xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center p-4">
                <img
                  src={activeImage}
                  alt={selectedProduct.title}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                  }}
                />
                {selectedProduct.discountPercentage > 0 && (
                  <span className="absolute top-3 left-3 bg-[#008ecc] text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
                    -{selectedProduct.discountPercentage}% OFF
                  </span>
                )}
              </div>

              {/* Thumbnails: Front View and Back View */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveImage(selectedProduct.frontImage)}
                  className={`flex-1 flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                    activeImage === selectedProduct.frontImage
                      ? 'border-amber-400 bg-amber-500/10 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                    <img
                      src={selectedProduct.frontImage}
                      alt="Front"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'; }}
                    />
                  </div>
                  <span>Front View (ඉදිරිපස)</span>
                </button>

                {selectedProduct.backImage && (
                  <button
                    type="button"
                    onClick={() => setActiveImage(selectedProduct.backImage)}
                    className={`flex-1 flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                      activeImage === selectedProduct.backImage
                        ? 'border-amber-400 bg-amber-500/10 text-amber-300'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                      <img
                        src={selectedProduct.backImage}
                        alt="Back"
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80'; }}
                      />
                    </div>
                    <span>Back View (පසුපස)</span>
                  </button>
                )}
              </div>

              {/* Quality & Assurance Badges */}
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10 text-xs text-slate-300 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Admin Verified 100% Quality Authentic Fabric</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Island-wide Express Delivery (2-3 Business Days)</span>
                </div>
              </div>
            </div>

            {/* Right Column: Information, Supplier Store CTA, Sizes, Actions */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                {/* Title */}
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight font-serif">
                  {selectedProduct.title}
                </h2>

                {/* Ratings Overview */}
                <div className="flex items-center gap-2.5 text-xs">
                  <div className="flex items-center text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="font-bold ml-1">{selectedProduct.rating || 4.9}</span>
                  </div>
                  <span className="text-slate-400 font-medium">({reviewsList.length} Customer Reviews)</span>
                  <span className="text-slate-500">|</span>
                  <span className="text-emerald-400 font-medium">{selectedProduct.soldCount || 120} Orders Fulfilled</span>
                </div>

                {/* Price */}
                <div className="bg-[#1a1a24] p-4 rounded-2xl border border-white/10 flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-amber-400">
                    Rs. {Number(selectedProduct.price).toLocaleString()}
                  </span>
                  {selectedProduct.originalPrice && selectedProduct.originalPrice > selectedProduct.price && (
                    <span className="text-sm text-slate-500 line-through">
                      Rs. {Number(selectedProduct.originalPrice).toLocaleString()}
                    </span>
                  )}
                  <span className="text-[11px] text-emerald-400 font-semibold ml-auto bg-emerald-500/10 px-2 py-0.5 rounded">
                    Cash on Delivery Available
                  </span>
                </div>

                {/* Supplier Store Callout & Direct Catalog Button */}
                <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-black p-4 rounded-2xl border border-amber-500/40">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-black border border-amber-500/40 overflow-hidden flex-shrink-0">
                        <img
                          src={supplier.logo || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=200&auto=format&fit=crop&q=80'}
                          alt={supplier.brandName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-white">{supplier.brandName}</span>
                          <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-400/80" />
                          <span>{supplier.city}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-300 mb-3 italic">
                    "{supplier.description}"
                  </p>

                  <button
                    type="button"
                    onClick={handleVisitSupplierStore}
                    className="w-full bg-gradient-to-r from-amber-500/20 to-amber-600/30 hover:from-amber-500/30 hover:to-amber-600/40 text-amber-300 hover:text-white border border-amber-500/50 hover:border-amber-400 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition group shadow-md cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span>Visit {supplier.brandName} Catalog Store</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                {/* Description */}
                <div className="text-xs text-slate-300 leading-relaxed bg-[#181822] p-3.5 rounded-xl border border-white/5">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Fabric & Garment Details:
                  </h4>
                  <p>{selectedProduct.description}</p>
                </div>

                {/* Sizes Selector */}
                {selectedProduct.sizes && (
                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
                      <span>Select Size (ප්‍රමාණය තෝරන්න):</span>
                      <span className="text-amber-400 font-bold">{selectedSize}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedProduct.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[42px] py-1.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            selectedSize === size
                              ? 'bg-amber-500 text-black border-amber-500 shadow-md scale-105'
                              : 'bg-white/5 text-slate-200 border-white/10 hover:border-white/30'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-slate-300">Quantity (ප්‍රමාණය):</span>
                  <div className="flex items-center border border-white/20 rounded-xl bg-black/40">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1 text-slate-300 hover:text-white text-sm cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 text-xs font-bold text-amber-300">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1 text-slate-300 hover:text-white text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Direct Order Now Button inside right details */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleInstantOrder}
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black py-3 px-6 rounded-2xl text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-98 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Proceed to Order Now (දැන්ම ඇණවුම් කරන්න)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* CUSTOMER REVIEWS & RATINGS SECTION REQUESTED BY USER! */}
          <div className="border-t border-white/10 pt-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Customer Reviews & Ratings (පාරිභෝගික ඇගයීම්)
                </h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                  {reviewsList.length} Reviews
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingReview(!isAddingReview)}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Write a Review (Review එකක් එක් කරන්න)</span>
              </button>
            </div>

            {/* Write a review form if open */}
            {isAddingReview && (
              <form onSubmit={handleSubmitNewReview} className="bg-[#181824] p-4 rounded-2xl border border-amber-500/30 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">Add Your Feedback</h4>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReviewRating(star)}
                        className="text-amber-400 p-0.5 cursor-pointer"
                      >
                        <Star className={`w-4 h-4 ${star <= newReviewRating ? 'fill-amber-400' : 'text-slate-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name (e.g. Kasun Silva)"
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="w-full bg-[#12121c] text-white text-xs px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    Selected size: <strong className="text-amber-300">{selectedSize}</strong>
                  </span>
                </div>

                <textarea
                  required
                  placeholder="Share your experience with the fabric quality, fitting, and delivery..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  rows={2}
                  className="w-full bg-[#12121c] text-white text-xs p-3 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingReview(false)}
                    className="text-xs text-slate-400 hover:text-white px-3 py-1.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-4 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post Review</span>
                  </button>
                </div>
              </form>
            )}

            {/* Reviews Cards List */}
            <div className="space-y-3">
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#181822] p-4 rounded-2xl border border-white/5 space-y-2 hover:border-white/10 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500/20 to-blue-500/20 text-amber-300 flex items-center justify-center font-bold text-xs border border-white/10">
                        {rev.author.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">{rev.author}</span>
                          {rev.verified && (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded-full font-semibold flex items-center gap-0.5 border border-emerald-500/30">
                              <UserCheck className="w-2.5 h-2.5" />
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">Size Purchased: {rev.sizeBought || 'M'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center text-amber-400 justify-end">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < Math.floor(rev.rating) ? 'fill-amber-400' : 'text-slate-600'}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500">{rev.date}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Actions Bar */}
        <div className="bg-[#181824] px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400 hidden sm:block">
            Island-wide Cash on Delivery • 2-3 Days Delivery
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleAddToCart}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2.5 px-4 sm:px-5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-amber-400" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={handleInstantOrder}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black py-2.5 px-6 rounded-xl text-xs sm:text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Proceed to Order (ඇණවුම් කරන්න)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

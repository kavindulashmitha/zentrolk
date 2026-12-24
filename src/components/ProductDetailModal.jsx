import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import SupplierLogo from './SupplierLogo';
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
  UserCheck,
  Send,
  Plus,
  CornerDownRight,
  MessageCircle
} from 'lucide-react';

const DEFAULT_REVIEWS = [
  {
    id: 1,
    author: 'Kasun Dananjaya',
    rating: 5,
    date: '2 days ago',
    verified: true,
    comment: 'Superb quality fabric! Heavy cotton feels very premium and comfortable. Print does not peel off after wash.',
    sizeBought: 'L'
  },
  {
    id: 2,
    author: 'Nimasha Pathirana',
    rating: 5,
    date: '1 week ago',
    verified: true,
    comment: 'Perfect fit and express delivery took only 2 days. Very breathable material.',
    sizeBought: 'M'
  }
];

const DEFAULT_COMMENTS = [
  {
    id: 'cmt-default-1',
    author: 'Dilani Jayasinghe',
    roleLabel: 'Customer',
    date: '2 days ago',
    text: 'මෙම ඇඳුම Cash on Delivery (COD) මඟින් Kandy වලට දවස් කීයකින් එවන්න පුළුවන්ද?',
    replies: [
      {
        id: 'rep-default-1',
        author: 'Store Support',
        roleLabel: 'Brand Seller',
        date: '1 day ago',
        text: 'ආයුබෝවන්! Kandy ඇතුළු දිවයිනේ ඕනෑම ප්‍රදේශයකට වැඩ කරන දින 2-3 ක් ඇතුළත Cash on Delivery මඟින් ලබා දිය හැක.'
      }
    ]
  }
];

export default function ProductDetailModal() {
  const {
    selectedProduct,
    setSelectedProduct,
    products,
    suppliers,
    currentUser,
    setViewingSupplierId,
    addToCart,
    setOrderProductTarget,
    setIsOrderModalOpen,
    addProductReview,
    addProductComment,
    addProductCommentReply,
    notify
  } = useApp();

  // Keep live product reference synced with Firestore updates
  const liveProduct = selectedProduct
    ? products.find(p => p.id === selectedProduct.id) || selectedProduct
    : null;

  // State hooks declared unconditionally
  const [activeImage, setActiveImage] = useState(
    liveProduct?.frontImage || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'
  );
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [selectedColor, setSelectedColor] = useState('Standard');
  const [quantity, setQuantity] = useState(1);

  // Reviews State
  const [isAddingReview, setIsAddingReview] = useState(false);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');

  // Comments & Replies State
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const isLoggedInUser =
    currentUser?.role === 'seller' ||
    currentUser?.role === 'admin' ||
    Boolean(currentUser?.isRegistered && currentUser?.name);

  const resolvedAuthorName =
    currentUser?.role === 'seller'
      ? (currentUser.brandName || currentUser.name || 'Anonymous Participant')
      : currentUser?.role === 'admin'
      ? (currentUser.name || 'Platform Admin')
      : currentUser?.isRegistered && currentUser?.name
      ? currentUser.name
      : 'Anonymous Participant';

  const defaultUserName =
    currentUser?.role === 'seller'
      ? currentUser.brandName || currentUser.name || ''
      : currentUser?.isRegistered
      ? currentUser.name || ''
      : '';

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
      setReplyingToId(null);
      setNewCommentText('');
      setReplyText('');
      setNewReviewAuthor(defaultUserName);
    }
  }, [selectedProduct?.id, defaultUserName]);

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

  if (!liveProduct) return null;

  const supplier = suppliers.find(s => s.id === liveProduct.supplierId) || {
    brandName: liveProduct.brandName,
    city: 'Colombo, Sri Lanka',
    rating: 4.9,
    description: 'Verified Sri Lankan apparel and garment manufacturer.'
  };

  // Merge saved reviews & comments with starter defaults
  const reviewsList =
    liveProduct.reviews && liveProduct.reviews.length > 0
      ? [...liveProduct.reviews, ...DEFAULT_REVIEWS.filter(d => !liveProduct.reviews.some(r => r.id === d.id))]
      : DEFAULT_REVIEWS;

  const commentsList =
    liveProduct.comments && liveProduct.comments.length > 0
      ? liveProduct.comments
      : DEFAULT_COMMENTS;

  const savingsAmount =
    liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price
      ? Number(liveProduct.originalPrice) - Number(liveProduct.price)
      : 0;

  const handleVisitSupplierStore = () => {
    setViewingSupplierId(liveProduct.supplierId);
    setSelectedProduct(null);
  };

  const handleInstantOrder = () => {
    setOrderProductTarget({
      ...liveProduct,
      selectedSize,
      selectedColor,
      orderQuantity: quantity
    });
    setSelectedProduct(null);
    setIsOrderModalOpen(true);
  };

  const handleAddToCart = () => {
    addToCart(liveProduct, selectedSize, selectedColor, quantity);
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

    addProductReview(liveProduct.id, created);
    setNewReviewComment('');
    setIsAddingReview(false);
    notify('ඔබගේ Review එක සාර්ථකව Database වෙත එක් විය! ස්තූතියි.', 'success');
  };

  const getCommentRoleLabel = () => {
    if (currentUser?.role === 'seller' && currentUser?.supplierId === liveProduct.supplierId) {
      return 'Brand Seller';
    }
    return isLoggedInUser ? 'Customer' : 'Guest';
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) {
      alert('කරුණාකර ඔබගේ Comment එක ඇතුළත් කරන්න.');
      return;
    }

    const newComment = {
      id: 'cmt-' + Date.now(),
      author: resolvedAuthorName,
      roleLabel: getCommentRoleLabel(),
      date: new Date().toLocaleDateString('en-LK', { month: 'short', day: 'numeric' }),
      text: newCommentText.trim(),
      replies: []
    };

    addProductComment(liveProduct.id, newComment, commentsList);
    setNewCommentText('');
    notify('ඔබගේ Comment එක සාර්ථකව එක් කරන ලදී!', 'success');
  };

  const handleSubmitReply = (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) {
      alert('කරුණාකර ඔබගේ Reply පණිවිඩය ඇතුළත් කරන්න.');
      return;
    }

    const newReply = {
      id: 'rep-' + Date.now(),
      author: resolvedAuthorName,
      roleLabel: getCommentRoleLabel(),
      date: 'Just now',
      text: replyText.trim()
    };

    addProductCommentReply(liveProduct.id, commentId, newReply, commentsList);
    setReplyText('');
    setReplyingToId(null);
    notify('ඔබගේ Reply පණිවිඩය එක් කරන ලදී!', 'success');
  };

  return (
    <div
      onClick={() => setSelectedProduct(null)}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-4 flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Bar (Website Theme: #f8fafc + #008ecc) */}
        <div className="bg-[#f8fafc] px-4 sm:px-6 py-3.5 border-b border-slate-200 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#008ecc] bg-[#f3f9fb] px-2.5 py-0.5 rounded-full border border-sky-200">
              {liveProduct.category} Collection
            </span>
            <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-bold">
              <Check className="w-3.5 h-3.5 text-emerald-600" /> In Stock ({liveProduct.stock} Available)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 p-1.5 rounded-full transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-4 sm:p-7 flex-1 space-y-7 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left Column: Visuals & Front/Back Switcher */}
            <div className="md:col-span-6 space-y-3.5">
              <div className="relative aspect-square rounded-2xl bg-gradient-to-b from-[#f3f9fb] to-[#e9f4f9] border border-slate-200 overflow-hidden flex items-center justify-center p-4">
                <img
                  src={activeImage}
                  alt={liveProduct.title}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                  }}
                />
                {liveProduct.discountPercentage > 0 && (
                  <span className="absolute top-3 left-3 bg-[#008ecc] text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
                    -{liveProduct.discountPercentage}% OFF
                  </span>
                )}
              </div>

              {/* Thumbnails: Front View and Back View */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveImage(liveProduct.frontImage)}
                  className={`flex-1 flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    activeImage === liveProduct.frontImage
                      ? 'border-[#008ecc] bg-[#f3f9fb] text-[#008ecc] shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                    <img
                      src={liveProduct.frontImage}
                      alt="Front"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'; }}
                    />
                  </div>
                  <span>Front View (ඉදිරිපස)</span>
                </button>

                {liveProduct.backImage && (
                  <button
                    type="button"
                    onClick={() => setActiveImage(liveProduct.backImage)}
                    className={`flex-1 flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      activeImage === liveProduct.backImage
                        ? 'border-[#008ecc] bg-[#f3f9fb] text-[#008ecc] shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                      <img
                        src={liveProduct.backImage}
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
              <div className="bg-[#f3f9fb] rounded-2xl p-3.5 border border-sky-100 text-xs text-slate-700 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Admin Verified 100% Quality Authentic Fabric</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#008ecc] shrink-0" />
                  <span className="font-medium">Island-wide Express Delivery (2-3 Business Days)</span>
                </div>
              </div>
            </div>

            {/* Right Column: Information, Supplier Store CTA, Sizes, Actions */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                {/* Brand badge with small logo on left */}
                <button
                  type="button"
                  onClick={handleVisitSupplierStore}
                  className="inline-flex items-center gap-1.5 bg-[#f3f9fb] hover:bg-sky-100 border border-sky-200 px-2.5 py-1 rounded-full text-xs font-bold text-[#008ecc] transition cursor-pointer"
                >
                  <SupplierLogo supplier={supplier} supplierId={liveProduct.supplierId} brandName={liveProduct.brandName} size="xs" />
                  <span>{supplier.brandName}</span>
                </button>

                {/* Title */}
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight font-sans">
                  {liveProduct.title}
                </h2>

                {/* Ratings Overview */}
                <div className="flex items-center gap-2.5 text-xs flex-wrap">
                  <div className="flex items-center text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span className="font-bold ml-1">{liveProduct.rating || 4.9}</span>
                  </div>
                  <span className="text-slate-500 font-medium">({reviewsList.length} Reviews)</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-[#008ecc] font-semibold">({commentsList.length} Comments)</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-emerald-600 font-semibold">{liveProduct.soldCount || 120} Sold</span>
                </div>

                {/* Price Box */}
                <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-200 flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-[#008ecc]">
                    Rs. {Number(liveProduct.price).toLocaleString()}
                  </span>
                  {liveProduct.originalPrice && liveProduct.originalPrice > liveProduct.price && (
                    <span className="text-sm text-slate-400 line-through">
                      Rs. {Number(liveProduct.originalPrice).toLocaleString()}
                    </span>
                  )}
                  <div className="ml-auto text-right">
                    {savingsAmount > 0 && (
                      <span className="block text-[11px] font-bold text-emerald-600">
                        Save - Rs. {savingsAmount.toLocaleString()}
                      </span>
                    )}
                    <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                      COD Available
                    </span>
                  </div>
                </div>

                {/* Supplier Store Callout & Direct Catalog Button */}
                <div className="bg-gradient-to-r from-[#f3f9fb] to-[#e6f4fa] p-4 rounded-2xl border border-sky-200">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-white border border-sky-200 overflow-hidden flex-shrink-0 shadow-xs">
                        <img
                          src={supplier.logo || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=200&auto=format&fit=crop&q=80'}
                          alt={supplier.brandName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">{supplier.brandName}</span>
                          <BadgeCheck className="w-4 h-4 text-[#008ecc]" />
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#008ecc]" />
                          <span>{supplier.city}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 mb-3 italic">
                    "{supplier.description}"
                  </p>

                  <button
                    type="button"
                    onClick={handleVisitSupplierStore}
                    className="w-full bg-white hover:bg-[#008ecc] text-[#008ecc] hover:text-white border border-[#008ecc]/40 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition group shadow-xs cursor-pointer"
                  >
                    <Store className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Visit {supplier.brandName} Catalog Store</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                {/* Description */}
                <div className="text-xs text-slate-600 leading-relaxed bg-[#f8fafc] p-3.5 rounded-xl border border-slate-200">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Fabric & Garment Details:
                  </h4>
                  <p>{liveProduct.description}</p>
                </div>

                {/* Sizes Selector */}
                {liveProduct.sizes && (
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                      <span>Select Size (ප්‍රමාණය තෝරන්න):</span>
                      <span className="text-[#008ecc] font-black">{selectedSize}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {liveProduct.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[42px] py-1.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            selectedSize === size
                              ? 'bg-[#008ecc] text-white border-[#008ecc] shadow-sm scale-105'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-[#008ecc]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Colors Selector */}
                {liveProduct.colors && liveProduct.colors.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                      <span>Select Color (වර්ණය තෝරන්න):</span>
                      <span className="text-[#008ecc] font-bold">{selectedColor}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {liveProduct.colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`py-1 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            selectedColor === color
                              ? 'bg-[#f3f9fb] text-[#008ecc] border-[#008ecc] font-bold'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-slate-700">Quantity (ප්‍රමාණය):</span>
                  <div className="flex items-center border border-slate-300 rounded-xl bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1 text-slate-600 hover:text-slate-900 font-bold text-sm cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 text-xs font-black text-[#008ecc]">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1 text-slate-600 hover:text-slate-900 font-bold text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Direct Order Now CTA */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleInstantOrder}
                    className="w-full bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold py-3 px-6 rounded-2xl text-sm shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition active:scale-98 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Proceed to Order Now (දැන්ම ඇණවුම් කරන්න)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* CUSTOMER COMMENTS & REPLIES SECTION (Requested by User!) */}
          <div className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#008ecc]" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Customer Comments & Replies (අදහස් සහ පිළිතුරු)
                </h3>
                <span className="text-xs bg-[#f3f9fb] text-[#008ecc] font-bold px-2.5 py-0.5 rounded-full border border-sky-200">
                  {commentsList.length} Comments
                </span>
              </div>
            </div>

            {/* Add New Comment Form */}
            <form
              onSubmit={handleSubmitComment}
              className="bg-[#f3f9fb] p-4 rounded-2xl border border-sky-200 space-y-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-[#008ecc]" />
                  <span>Add a Comment or Question (නව අදහසක් එක් කරන්න)</span>
                </div>
                <span className="text-[11px] text-slate-600 bg-white border border-sky-200 px-2.5 py-0.5 rounded-full">
                  Posting as: <strong className="text-[#008ecc]">{resolvedAuthorName}</strong>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Write your comment or question about this item... *"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-1 bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />
                <button
                  type="submit"
                  className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Comment (Comment කරන්න)</span>
                </button>
              </div>
            </form>

            {/* Comments & Replies Thread List */}
            <div className="space-y-3">
              {commentsList.map((cmt) => {
                const replies = cmt.replies || [];
                const isReplyingHere = replyingToId === cmt.id;

                return (
                  <div
                    key={cmt.id}
                    className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-200 space-y-3"
                  >
                    {/* Main Comment Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#008ecc] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {(cmt.author || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">{cmt.author}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.2 rounded-full border ${
                                cmt.roleLabel === 'Brand Seller'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-sky-50 text-[#008ecc] border-sky-200'
                              }`}
                            >
                              {cmt.roleLabel || 'Customer'}
                            </span>
                            <span className="text-[10px] text-slate-400">{cmt.date}</span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed">
                            {cmt.text}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReplyingToId(isReplyingHere ? null : cmt.id);
                          setReplyText('');
                        }}
                        className="text-[11px] font-bold text-[#008ecc] hover:bg-[#f3f9fb] px-2.5 py-1 rounded-lg border border-sky-200 transition flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <CornerDownRight className="w-3 h-3" />
                        <span>Reply ({replies.length})</span>
                      </button>
                    </div>

                    {/* Existing Nested Replies */}
                    {replies.length > 0 && (
                      <div className="ml-4 sm:ml-9 pl-3 sm:pl-4 border-l-2 border-[#008ecc]/30 space-y-2.5">
                        {replies.map((rep) => (
                          <div
                            key={rep.id}
                            className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-900">{rep.author}</span>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                                  rep.roleLabel === 'Brand Seller'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {rep.roleLabel || 'Customer'}
                              </span>
                              <span className="text-[10px] text-slate-400">{rep.date}</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {rep.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Reply Form */}
                    {isReplyingHere && (
                      <form
                        onSubmit={(e) => handleSubmitReply(e, cmt.id)}
                        className="ml-4 sm:ml-9 bg-white p-3 rounded-xl border border-sky-200 space-y-2 animate-in fade-in duration-150"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            Replying as: <strong className="text-[#008ecc]">{resolvedAuthorName}</strong>
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder={`Reply to ${cmt.author}...`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full bg-[#f8fafc] text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setReplyingToId(null)}
                            className="text-xs text-slate-500 hover:text-slate-800 px-2.5 py-1 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs px-4 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            <span>Send Reply</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* CUSTOMER REVIEWS & RATINGS SECTION */}
          <div className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#008ecc]" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Customer Reviews & Ratings (පාරිභෝගික ඇගයීම්)
                </h3>
                <span className="text-xs bg-[#f3f9fb] text-[#008ecc] font-bold px-2.5 py-0.5 rounded-full border border-sky-200">
                  {reviewsList.length} Reviews
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingReview(!isAddingReview)}
                className="text-xs font-bold text-[#008ecc] hover:bg-[#f3f9fb] border border-sky-200 px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Write a Review</span>
              </button>
            </div>

            {isAddingReview && (
              <form onSubmit={handleSubmitNewReview} className="bg-[#f8fafc] p-4 rounded-2xl border border-sky-200 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900">Add Your Rating & Review</h4>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReviewRating(star)}
                        className="text-amber-400 p-0.5 cursor-pointer"
                      >
                        <Star className={`w-4 h-4 ${star <= newReviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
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
                    className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    Selected size: <strong className="text-[#008ecc]">{selectedSize}</strong>
                  </span>
                </div>

                <textarea
                  required
                  placeholder="Share your experience with the fabric quality, fitting, and delivery..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  rows={2}
                  className="w-full bg-white text-slate-900 text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingReview(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 px-3 py-1.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs px-4 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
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
                  className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#f3f9fb] text-[#008ecc] flex items-center justify-center font-bold text-xs border border-sky-200">
                        {rev.author.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900">{rev.author}</span>
                          {rev.verified && (
                            <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.2 rounded-full font-semibold flex items-center gap-0.5 border border-emerald-200">
                              <UserCheck className="w-2.5 h-2.5" />
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500">Size Purchased: {rev.sizeBought || 'M'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center text-amber-400 justify-end">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < Math.floor(rev.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400">{rev.date}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Actions Bar */}
        <div className="bg-[#f8fafc] px-4 sm:px-6 py-3.5 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 hidden sm:block font-medium">
            Island-wide Cash on Delivery • 2-3 Days Delivery
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleAddToCart}
              className="bg-[#f3f9fb] hover:bg-sky-100 text-[#008ecc] border border-sky-200 font-bold py-2.5 px-4 sm:px-5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#008ecc]" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={handleInstantOrder}
              className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold py-2.5 px-5 sm:px-6 rounded-xl text-xs sm:text-sm shadow-md shadow-sky-500/20 flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Proceed to Order</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

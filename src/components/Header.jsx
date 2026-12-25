import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import SupplierLogo from './SupplierLogo';
import {
  Search,
  ShoppingCart,
  User,
  Store,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
  Sparkles,
  LogOut,
  CheckCircle2,
  PlusCircle
} from 'lucide-react';

export default function Header() {
  const {
    suppliers,
    cart,
    currentUser,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    setViewingSupplierId,
    setIsCartOpen,
    setIsSellerModalOpen,
    setSellerModalTab,
    setIsCustomerModalOpen,
    setCustomerModalTab,
    logoutCustomer,
    setIsAdminModalOpen,
    switchRole,
    resetDemoData,
    pendingCount,
    pendingSuppliersCount
  } = useApp();

  const [isLoginMenuOpen, setIsLoginMenuOpen] = useState(false);
  const [isRegisterMenuOpen, setIsRegisterMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const loginRef = useRef(null);
  const registerRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (loginRef.current && !loginRef.current.contains(e.target)) {
        setIsLoginMenuOpen(false);
      }
      if (registerRef.current && !registerRef.current.contains(e.target)) {
        setIsRegisterMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setViewingSupplierId(null);
    if (searchQuery.trim()) {
      setActiveCategory('all');
      setTimeout(() => {
        const el = document.getElementById('deal-products-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const navCategories = [
    { id: 'all', label: 'All Garments' },
    { id: 'Children / Kids', label: 'Children / Kids' },
    { id: 'Women', label: 'Women' },
    { id: 'Men', label: 'Men' },
  ];

  const totalPending = (pendingCount || 0) + (pendingSuppliersCount || 0);

  const isApprovedSeller =
    currentUser.role === 'seller' &&
    (currentUser.supplierStatus === 'approved' ||
      suppliers?.find(s => s.id === currentUser.supplierId)?.status === 'approved');

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
        <div className="flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-8">
          {/* Logo */}
          <div
            onClick={() => {
              setViewingSupplierId(null);
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer shrink-0 group min-w-0"
          >
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center shadow-sm border border-slate-200 group-hover:scale-105 transition-transform shrink-0">
              <img
                src="/assets/zentrolanka-logo.jpg"
                alt="Zentro Lanka.lk"
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[15px] sm:text-2xl font-black tracking-tight text-[#008ecc] font-sans leading-none block whitespace-nowrap">
                Zentro Lanka<span className="text-slate-900">.lk</span>
              </span>
              <span className="hidden sm:block text-[10px] text-slate-500 tracking-wider font-semibold uppercase mt-0.5">
                Wear Your Style
              </span>
            </div>
          </div>

          {/* Desktop Search Input */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-2xl hidden md:flex items-center relative"
          >
            <div className="w-full flex items-center bg-[#f3f9fb] border border-slate-300 focus-within:border-[#008ecc] rounded-xl overflow-hidden transition shadow-xs">
              <div className="pl-3.5 text-slate-400">
                <Search className="w-4 h-4 text-[#008ecc]" />
              </div>
              <input
                type="text"
                placeholder="Search essentials, Aveensa t-shirts, Crown Luxe linen, dresses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-xs sm:text-sm px-3 py-2.5 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs px-5 py-2.5 transition shrink-0 cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right Navigation: Seller Profile OR Login ⌵, Register ⌵, Cart */}
          <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
            {/* If Logged in as APPROVED Seller, show + Add Item button & Brand Profile */}
            {isApprovedSeller ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsSellerModalOpen(true)}
                  className="flex items-center gap-1.5 bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs py-2 px-3 sm:px-3.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer shrink-0"
                  title="Add a new clothing item to your catalog"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">+ Add Item</span>
                  <span className="sm:hidden">+ Item</span>
                </button>

                <div className="relative" ref={userRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#008ecc] bg-[#f3f9fb] border border-[#008ecc]/30 hover:border-[#008ecc] transition cursor-pointer py-1.5 px-3 rounded-xl"
                  >
                    <SupplierLogo
                      supplierId={currentUser.supplierId}
                      brandName={currentUser.brandName}
                      src={currentUser.logo}
                      size="sm"
                    />
                    <span className="max-w-[110px] sm:max-w-[140px] truncate">{currentUser.brandName || 'My Catalog'}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in duration-150">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Catalog Account
                      </div>
                      <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5 mt-0.5">
                        <SupplierLogo
                          supplierId={currentUser.supplierId}
                          brandName={currentUser.brandName}
                          src={currentUser.logo}
                          size="xs"
                        />
                        <span className="truncate">{currentUser.brandName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {currentUser.name}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsSellerModalOpen(true);
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer mt-1"
                    >
                      <span>Catalog Dashboard (+ Add)</span>
                      <Store className="w-3.5 h-3.5 text-[#008ecc]" />
                    </button>

                    {currentUser.supplierId && (
                      <button
                        type="button"
                        onClick={() => {
                          setViewingSupplierId(currentUser.supplierId);
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>View My Storefront</span>
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        switchRole('buyer');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl flex items-center justify-between transition cursor-pointer border-t border-slate-100 mt-1"
                    >
                      <span>Logout (Exit to Buyer)</span>
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : currentUser.role === 'buyer' && currentUser.isRegistered ? (
            /* Logged-in Customer Account Pill */
            <div className="relative" ref={userRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#008ecc] bg-[#f3f9fb] border border-[#008ecc]/30 hover:border-[#008ecc] transition cursor-pointer py-1.5 px-3 rounded-xl"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="max-w-[110px] sm:max-w-[140px] truncate">{currentUser.name || 'My Account'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in duration-150">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      Verified Buyer Account
                    </div>
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {currentUser.email}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      logoutCustomer();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl flex items-center justify-between transition cursor-pointer mt-1"
                  >
                    <span>Logout</span>
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
              <>
                {/* User Login Dropdown (Photo 1) */}
                <div className="relative" ref={loginRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoginMenuOpen(!isLoginMenuOpen);
                      setIsRegisterMenuOpen(false);
                    }}
                    className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-bold text-slate-800 hover:text-[#008ecc] transition cursor-pointer py-1.5 px-1.5 sm:px-2.5 rounded-xl hover:bg-[#f3f9fb]"
                  >
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#008ecc] hidden sm:block" />
                    <span>Login</span>
                    <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                  </button>

                  {isLoginMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
                        Select Login
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSellerModalTab('login');
                          setIsSellerModalOpen(true);
                          setIsLoginMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>→ Login as a seller</span>
                        <Store className="w-3.5 h-3.5 text-[#008ecc]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerModalTab('login');
                          setIsCustomerModalOpen(true);
                          setIsLoginMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>→ Login as a Buyer</span>
                        <User className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Register Dropdown (Photo 1) */}
                <div className="relative" ref={registerRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegisterMenuOpen(!isRegisterMenuOpen);
                      setIsLoginMenuOpen(false);
                    }}
                    className="flex items-center gap-0.5 sm:gap-1.5 text-[11px] sm:text-sm font-bold text-slate-800 hover:text-[#008ecc] transition cursor-pointer py-1.5 px-1.5 sm:px-2.5 rounded-xl hover:bg-[#f3f9fb]"
                  >
                    <span>Register</span>
                    <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                  </button>

                  {isRegisterMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
                        New Registration
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSellerModalTab('register');
                          setIsSellerModalOpen(true);
                          setIsRegisterMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>→ register as a seller</span>
                        <span className="text-[9px] bg-blue-100 text-[#008ecc] px-1.5 py-0.5 rounded-full font-bold">New Brand</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerModalTab('register');
                          setIsCustomerModalOpen(true);
                          setIsRegisterMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#f3f9fb] hover:text-[#008ecc] rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>→ register as a buyer</span>
                        <User className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Cart Button with MegaMart styling */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 bg-[#f3f9fb] hover:bg-slate-100 text-slate-800 py-1.5 sm:py-2 px-2 sm:px-4 rounded-xl border border-slate-200 transition cursor-pointer shrink-0"
            >
              <div className="relative">
                <ShoppingCart className="w-4 h-4 text-[#008ecc]" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#008ecc] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {totalCartCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold hidden sm:inline">Cart</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar (Visible on Phones & Small Tablets) */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex md:hidden items-center mt-2.5"
        >
          <div className="w-full flex items-center bg-[#f3f9fb] border border-slate-200 focus-within:border-[#008ecc] rounded-xl overflow-hidden shadow-xs">
            <div className="pl-3 text-slate-400">
              <Search className="w-4 h-4 text-[#008ecc]" />
            </div>
            <input
              type="search"
              enterKeyHint="search"
              placeholder="Search shirts, dresses, Aveensa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm px-2.5 py-2 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#008ecc] text-white font-bold text-[11px] px-3.5 py-2 shrink-0 cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* MegaMart Category Pills Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2.5 sm:pt-3 mt-2 border-t border-slate-100 text-[11px] sm:text-xs">
          {navCategories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setViewingSupplierId(null);
                }}
                className={`py-1.5 px-3.5 rounded-full font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                  isActive
                    ? 'bg-[#008ecc] text-white shadow-sm'
                    : 'bg-[#f3f9fb] text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <span>{cat.label}</span>
                <ChevronDown className={`w-3 h-3 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              const brandsEl = document.getElementById('top-brands-section');
              if (brandsEl) brandsEl.scrollIntoView({ behavior: 'smooth' });
            }}
            className="py-1.5 px-3.5 rounded-full font-semibold bg-[#f3f9fb] text-slate-700 hover:bg-slate-200/70 transition cursor-pointer whitespace-nowrap flex items-center gap-1"
          >
            <span>Top Brands</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>
    </header>
  );
}

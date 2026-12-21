import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { verifyAdminCredentials } from '../utils/adminAuth';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  Store,
  Layers,
  Search,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Phone,
  MapPin,
  ExternalLink,
  ArrowLeft,
  Lock,
  LogOut,
  Sparkles,
  Users,
  Mail,
  Database
} from 'lucide-react';

export default function AdminPage({ onNavigateToStore }) {
  const {
    products,
    suppliers,
    customers,
    dbStatus,
    currentUser,
    setCurrentUser,
    switchRole,
    approveProduct,
    rejectProduct,
    deleteProduct,
    approveSupplier,
    rejectSupplier,
    setViewingSupplierId,
    notify
  } = useApp();

  // Admin login credentials state (never pre-filled)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(() => {
    return Number(sessionStorage.getItem('zentro_admin_fails') || '0');
  });
  const [lockedUntil, setLockedUntil] = useState(() => {
    return Number(sessionStorage.getItem('zentro_admin_lock') || '0');
  });
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    if (!lockedUntil || lockedUntil <= Date.now()) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNowTick(current);
      if (current >= lockedUntil) {
        setLockedUntil(0);
        setFailedAttempts(0);
        sessionStorage.removeItem('zentro_admin_lock');
        sessionStorage.removeItem('zentro_admin_fails');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  // Main Section: 'suppliers' | 'products'
  const [mainSection, setMainSection] = useState('suppliers');

  // Supplier tab filter: 'pending' | 'approved' | 'all'
  const [supplierTab, setSupplierTab] = useState('pending');

  // Product tab filter: 'pending' | 'approved' | 'all'
  const [productTab, setProductTab] = useState('pending');

  const [adminSearch, setAdminSearch] = useState('');
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [rejectingProdId, setRejectingProdId] = useState(null);

  const [rejectingSupplierId, setRejectingSupplierId] = useState(null);
  const [supplierRejectReason, setSupplierRejectReason] = useState('');

  // Handle Admin Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (lockedUntil > now) {
      const secs = Math.ceil((lockedUntil - now) / 1000);
      setLoginError(`බොහෝ වාර ගණනක් වැරදි මුරපද ඇතුළත් කර ඇත. කරුණාකර තත්පර ${secs} කට පසු නැවත උත්සාහ කරන්න.`);
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyAdminCredentials(adminEmail, adminPassword);
      if (result.ok) {
        setCurrentUser({
          role: 'admin',
          adminAuthVersion: 2,
          name: 'Super Admin',
          email: result.email
        });
        setAdminPassword('');
        setLoginError('');
        setFailedAttempts(0);
        setLockedUntil(0);
        sessionStorage.removeItem('zentro_admin_fails');
        sessionStorage.removeItem('zentro_admin_lock');
        notify('Super Admin Portal වෙත සාර්ථකව පිවිසුණි.', 'success');
      } else {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        sessionStorage.setItem('zentro_admin_fails', String(nextFails));

        if (nextFails >= 5) {
          const lockEnd = Date.now() + 60 * 1000;
          setLockedUntil(lockEnd);
          setNowTick(Date.now());
          sessionStorage.setItem('zentro_admin_lock', String(lockEnd));
          setLoginError('වැරදි උත්සාහයන් 5 ක් සිදු වූ බැවින් තත්පර 60 ක් සඳහා පිවිසීම අවහිර කරන ලදී.');
        } else {
          setLoginError('වලංගු නොවන විද්‍යුත් තැපෑලක් හෝ මුරපදයකි. කරුණාකර නැවත පරීක්ෂා කරන්න.');
        }
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAdminLogout = () => {
    switchRole('buyer');
    notify('Logged out from Admin Portal.');
    if (onNavigateToStore) {
      onNavigateToStore();
    }
  };

  const isLocked = lockedUntil > nowTick;
  const remainingLockSeconds = isLocked ? Math.ceil((lockedUntil - nowTick) / 1000) : 0;

  // If user is NOT yet logged in with verified v2 Admin session, show login form
  if (currentUser.role !== 'admin' || currentUser.adminAuthVersion !== 2) {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#161622] border border-amber-500/40 rounded-3xl shadow-2xl p-6 sm:p-8 animate-in fade-in duration-200">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">
              ZENTRO Control Portal
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Restricted area for platform administrators only.
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-xs text-red-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                autoComplete="username"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full bg-[#1e1e2d] text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#1e1e2d] text-white text-xs sm:text-sm pl-4 pr-10 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying || isLocked}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-black font-bold text-sm py-3 rounded-xl shadow-lg transition active:scale-98 cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isLocked
                  ? `Locked (${remainingLockSeconds}s)`
                  : isVerifying
                  ? 'Verifying...'
                  : 'Login as Super Admin'}
              </span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <button
              type="button"
              onClick={onNavigateToStore}
              className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>← Return to Public Storefront (මුල් පිටුවට)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Suppliers data
  const pendingSuppliers = suppliers.filter(s => s.status === 'pending');
  const approvedSuppliers = suppliers.filter(s => s.status === 'approved' || !s.status);

  const filteredSuppliers = suppliers.filter(s => {
    const matchesTab =
      supplierTab === 'all'
        ? true
        : supplierTab === 'pending'
        ? s.status === 'pending'
        : supplierTab === 'approved'
        ? (s.status === 'approved' || !s.status)
        : s.status === 'rejected';

    const matchesSearch =
      adminSearch === '' ||
      (s.brandName && s.brandName.toLowerCase().includes(adminSearch.toLowerCase())) ||
      (s.ownerName && s.ownerName.toLowerCase().includes(adminSearch.toLowerCase())) ||
      (s.phone && s.phone.includes(adminSearch));

    return matchesTab && matchesSearch;
  });

  // Products data
  const pendingItems = products.filter(p => p.status === 'pending');
  const approvedItems = products.filter(p => p.status === 'approved');

  const filteredProducts = products.filter(p => {
    const matchesTab =
      productTab === 'all'
        ? true
        : productTab === 'pending'
        ? p.status === 'pending'
        : productTab === 'approved'
        ? p.status === 'approved'
        : p.status === 'rejected';

    const matchesSearch =
      adminSearch === '' ||
      p.title.toLowerCase().includes(adminSearch.toLowerCase()) ||
      p.brandName.toLowerCase().includes(adminSearch.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleApproveProduct = (id) => {
    approveProduct(id);
  };

  const handleConfirmRejectProduct = (id) => {
    rejectProduct(id, rejectReasonInput || 'Does not match quality or catalog guidelines.');
    setRejectingProdId(null);
    setRejectReasonInput('');
  };

  const handleApproveSupplier = (id) => {
    approveSupplier(id);
  };

  const handleConfirmRejectSupplier = (id) => {
    rejectSupplier(id, supplierRejectReason || 'Application details could not be verified.');
    setRejectingSupplierId(null);
    setSupplierRejectReason('');
  };

  return (
    <div className="min-h-screen bg-[#0d0d14] text-white flex flex-col font-sans">
      {/* Top Admin Navigation Bar */}
      <header className="bg-[#151520] border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base">ZENTRO Admin Portal</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-2 py-0.5 rounded border border-amber-500/30">
                Super Admin (/admin)
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                dbStatus === 'connected'
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}>
                <Database className="w-3 h-3" />
                <span>{dbStatus === 'connected' ? 'Firebase Live' : 'Syncing DB...'}</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Supplier Accounts, Catalog Verifications & Clothing Approvals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateToStore}
            className="text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>View Public Storefront</span>
          </button>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="text-xs font-semibold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Primary Section Selector (Supplier Requests vs Products) */}
      <div className="bg-[#12121a] px-4 sm:px-8 py-2.5 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMainSection('suppliers');
              setAdminSearch('');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
              mainSection === 'suppliers'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Supplier Accounts (සැපයුම්කරුවන්)</span>
            {pendingSuppliers.length > 0 && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                mainSection === 'suppliers' ? 'bg-black text-amber-400' : 'bg-red-500 text-white'
              }`}>
                {pendingSuppliers.length} New
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMainSection('products');
              setAdminSearch('');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              mainSection === 'products'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Clothing Items (ඇඳුම් අනුමත කිරීම)</span>
            {pendingItems.length > 0 && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                mainSection === 'products' ? 'bg-black text-amber-400' : 'bg-red-500 text-white'
              }`}>
                {pendingItems.length} New
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMainSection('customers');
              setAdminSearch('');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              mainSection === 'customers'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Customers ({customers.length})</span>
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 sm:p-8 bg-[#0b0b10] border-b border-white/10">
        <div
          onClick={() => { setMainSection('suppliers'); setSupplierTab('pending'); }}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            pendingSuppliers.length > 0
              ? 'bg-amber-950/30 border-amber-500/50 hover:border-amber-400'
              : 'bg-[#151520] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-300 font-semibold">Pending Suppliers</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">
            {pendingSuppliers.length}
          </div>
          <span className="text-[10px] text-slate-400">Awaiting account approval</span>
        </div>

        <div
          onClick={() => { setMainSection('products'); setProductTab('pending'); }}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            pendingItems.length > 0
              ? 'bg-amber-950/30 border-amber-500/50 hover:border-amber-400'
              : 'bg-[#151520] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-300 font-semibold">Pending Clothing Items</span>
            <Package className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">
            {pendingItems.length}
          </div>
          <span className="text-[10px] text-slate-400">Apparel awaiting review</span>
        </div>

        <div
          onClick={() => { setMainSection('products'); setProductTab('approved'); }}
          className="bg-[#151520] p-4 rounded-2xl border border-emerald-500/20 cursor-pointer hover:border-emerald-500/40 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-400 font-semibold">Live in Storefront</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {approvedItems.length}
          </div>
          <span className="text-[10px] text-slate-400">Approved apparel</span>
        </div>

        <div
          onClick={() => { setMainSection('suppliers'); setSupplierTab('approved'); }}
          className="bg-[#151520] p-4 rounded-2xl border border-white/10 cursor-pointer hover:border-white/20 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300 font-semibold">Active Catalogs</span>
            <Store className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">
            {approvedSuppliers.length}
          </div>
          <span className="text-[10px] text-slate-400">Approved vendor brands</span>
        </div>
      </div>

      {/* Sub-Filters and Search */}
      <div className="bg-[#111118] px-4 sm:px-8 py-3 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {mainSection === 'suppliers' ? (
          <div className="flex items-center gap-2 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => setSupplierTab('pending')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                supplierTab === 'pending'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <span>Pending Approvals</span>
              {pendingSuppliers.length > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  supplierTab === 'pending' ? 'bg-black text-amber-400' : 'bg-red-500 text-white'
                }`}>
                  {pendingSuppliers.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSupplierTab('approved')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                supplierTab === 'approved'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              Approved Catalogs ({approvedSuppliers.length})
            </button>

            <button
              type="button"
              onClick={() => setSupplierTab('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                supplierTab === 'all'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              All Suppliers ({suppliers.length})
            </button>
          </div>
        ) : mainSection === 'products' ? (
          <div className="flex items-center gap-2 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => setProductTab('pending')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                productTab === 'pending'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <span>Pending Queue</span>
              {pendingItems.length > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  productTab === 'pending' ? 'bg-black text-amber-400' : 'bg-red-500 text-white'
                }`}>
                  {pendingItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setProductTab('approved')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                productTab === 'approved'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              Approved ({approvedItems.length})
            </button>

            <button
              type="button"
              onClick={() => setProductTab('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                productTab === 'all'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              All Items ({products.length})
            </button>
          </div>
        ) : (
          <div className="text-xs font-bold text-amber-400 flex items-center gap-2">
            {`Registered Customers (${customers.length})`}
          </div>
        )}

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder={mainSection === 'suppliers' ? "Search brand, name, or phone..." : "Search title or brand..."}
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            className="w-full bg-[#181824] text-xs text-white placeholder-slate-400 rounded-xl pl-9 pr-4 py-2 border border-white/10 focus:outline-none focus:border-amber-400"
          />
          <Search className="w-3.5 h-3.5 text-amber-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Main Content Area */}
      <main className="p-4 sm:p-8 flex-1 overflow-y-auto">
        {/* SECTION 1: SUPPLIERS LIST */}
        {mainSection === 'suppliers' && (
          <div>
            {filteredSuppliers.length === 0 ? (
              <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 p-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white mb-1">
                  {supplierTab === 'pending'
                    ? 'No pending supplier applications.'
                    : 'No suppliers match your search filter.'}
                </h4>
                <p className="text-xs text-slate-400">
                  {supplierTab === 'pending'
                    ? 'When a new cloth supplier registers on ZENTRO, their registration form will appear here for your verification and approval.'
                    : 'Try resetting the search or filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-w-6xl mx-auto">
                {filteredSuppliers.map((sup) => {
                  const supProducts = products.filter(p => p.supplierId === sup.id);
                  const isPending = sup.status === 'pending';
                  const isApproved = sup.status === 'approved' || !sup.status;

                  return (
                    <div
                      key={sup.id}
                      className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                        isPending
                          ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400 shadow-md'
                          : 'bg-[#151520] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Supplier info */}
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-blue-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-300 font-bold text-lg">
                            <Store className="w-7 h-7 text-amber-400" />
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-white">
                                {sup.brandName}
                              </h3>
                              <span className="text-[11px] text-slate-400">
                                (Catalog Name)
                              </span>

                              {isPending ? (
                                <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-amber-400" />
                                  Awaiting Admin Approval
                                </span>
                              ) : isApproved ? (
                                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  Catalog Account Active
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-red-400 bg-red-500/20 px-2.5 py-0.5 rounded-full border border-red-500/30">
                                  Rejected
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                              <div className="flex items-center gap-1 text-slate-200">
                                <span className="text-slate-400">Applicant:</span>
                                <span className="font-semibold text-white">{sup.ownerName}</span>
                              </div>

                              <div className="flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-slate-400">WhatsApp:</span>
                                <a
                                  href={`https://wa.me/94${sup.phone?.replace(/[^0-9]/g, '').slice(-9)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-emerald-400 hover:underline flex items-center gap-0.5"
                                >
                                  {sup.phone}
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              </div>

                              <div className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span className="text-slate-400">Address:</span>
                                <span className="text-slate-200">{sup.address || sup.city || 'Not provided'}</span>
                              </div>

                              {sup.password && (
                                <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                  <span className="text-slate-400">Password:</span>
                                  <span className="font-mono text-amber-300">{sup.password}</span>
                                </div>
                              )}
                            </div>

                            <div className="text-[11px] text-slate-400 flex items-center gap-3 pt-0.5">
                              <span>Catalog Items: <strong className="text-white">{supProducts.length}</strong></span>
                              <span>•</span>
                              <span>Joined: {sup.joinedDate || 'Recent'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 lg:self-center self-end shrink-0 pt-2 lg:pt-0">
                          {isPending ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleApproveSupplier(sup.id)}
                                className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                                title="Approve registration and activate supplier catalog account"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Approve Account (ගිණුම අනුමත කරන්න)</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setRejectingSupplierId(rejectingSupplierId === sup.id ? null : sup.id)}
                                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-xs font-semibold px-3 py-2.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                                <span>Reject</span>
                              </button>
                            </>
                          ) : isApproved ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingSupplierId(sup.id);
                                  if (onNavigateToStore) onNavigateToStore();
                                }}
                                className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-amber-400" />
                                <span>View Brand Store</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => rejectSupplier(sup.id, 'Account suspended by admin')}
                                className="text-xs text-slate-400 hover:text-red-400 px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-red-400/30 cursor-pointer"
                              >
                                Suspend
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleApproveSupplier(sup.id)}
                              className="bg-white/10 hover:bg-emerald-500 hover:text-black text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
                            >
                              Re-activate Account
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Supplier reject input if active */}
                      {rejectingSupplierId === sup.id && (
                        <div className="mt-3 pt-3 border-t border-red-500/20 flex flex-col sm:flex-row items-center gap-2 animate-in fade-in">
                          <input
                            type="text"
                            placeholder="Reason for rejecting supplier..."
                            value={supplierRejectReason}
                            onChange={(e) => setSupplierRejectReason(e.target.value)}
                            className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3 py-2 border border-red-500/40"
                          />
                          <button
                            type="button"
                            onClick={() => handleConfirmRejectSupplier(sup.id)}
                            className="bg-red-500 hover:bg-red-400 text-white font-bold text-xs px-4 py-2 rounded-xl shrink-0 cursor-pointer"
                          >
                            Confirm Rejection
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingSupplierId(null)}
                            className="text-xs text-slate-400 hover:text-white px-3 py-2 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: PRODUCTS LIST */}
        {mainSection === 'products' && (
          <div>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 p-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white mb-1">
                  {productTab === 'pending'
                    ? 'All caught up! No pending clothing items in the queue.'
                    : 'No items match your criteria.'}
                </h4>
                <p className="text-xs text-slate-400">
                  {productTab === 'pending'
                    ? 'When suppliers register and submit new clothing items, they will appear here for your review and approval.'
                    : 'Try changing your search query or tab filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-w-6xl mx-auto">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      prod.status === 'pending'
                        ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                        : 'bg-[#151520] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Item info */}
                      <div className="flex items-start gap-4">
                        {/* Image previews (Front & Back) */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="w-16 h-16 rounded-xl bg-black border border-white/10 overflow-hidden relative" title="Front View">
                            <img
                              src={prod.frontImage}
                              alt="Front"
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'; }}
                            />
                            <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] text-center text-slate-300 py-0.5">
                              Front
                            </span>
                          </div>
                          {prod.backImage && (
                            <div className="w-16 h-16 rounded-xl bg-black border border-white/10 overflow-hidden relative" title="Back View">
                              <img
                                src={prod.backImage}
                                alt="Back"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80'; }}
                              />
                              <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] text-center text-slate-300 py-0.5">
                                Back
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              {prod.brandName} (Supplier)
                            </span>
                            <span className="text-[11px] text-slate-300 bg-white/5 px-2 py-0.5 rounded">
                              {prod.category}
                            </span>
                            {prod.status === 'pending' && (
                              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-400" />
                                Awaiting Product Approval
                              </span>
                            )}
                            {prod.status === 'approved' && (
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                                <Check className="w-3 h-3 text-emerald-400" />
                                Approved & Live
                              </span>
                            )}
                            {prod.status === 'rejected' && (
                              <span className="text-[10px] font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded-full border border-red-500/30">
                                Rejected
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm sm:text-base font-bold text-white">
                            {prod.title}
                          </h4>

                          <p className="text-xs text-slate-400 line-clamp-1">
                            {prod.description}
                          </p>

                          <div className="flex items-center gap-4 text-xs text-slate-300 pt-1">
                            <span className="font-bold text-amber-400">
                              Price: Rs. {Number(prod.price).toLocaleString()}
                            </span>
                            <span>•</span>
                            <span>Stock: {prod.stock}</span>
                            <span>•</span>
                            <span>Sizes: {prod.sizes?.join(', ')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons (Approve / Reject) */}
                      <div className="flex items-center gap-2 lg:self-center self-end shrink-0 pt-2 lg:pt-0">
                        {prod.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApproveProduct(prod.id)}
                              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approve & Publish</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setRejectingProdId(rejectingProdId === prod.id ? null : prod.id)}
                              className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-xs font-semibold px-3 py-2.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : prod.status === 'approved' ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mr-2">
                              <Check className="w-4 h-4" /> Live in Storefront
                            </span>
                            <button
                              type="button"
                              onClick={() => rejectProduct(prod.id, 'Unpublished by admin')}
                              className="text-xs text-slate-400 hover:text-red-400 px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-red-400/30 cursor-pointer"
                            >
                              Unpublish
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApproveProduct(prod.id)}
                            className="bg-white/10 hover:bg-emerald-500 hover:text-black text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
                          >
                            Re-approve
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          className="p-2 text-slate-500 hover:text-red-400 rounded-lg hover:bg-white/10 transition cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Reject reason popover if active */}
                    {rejectingProdId === prod.id && (
                      <div className="mt-3 pt-3 border-t border-red-500/20 flex flex-col sm:flex-row items-center gap-2 animate-in fade-in">
                        <input
                          type="text"
                          placeholder="Reason for rejection..."
                          value={rejectReasonInput}
                          onChange={(e) => setRejectReasonInput(e.target.value)}
                          className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3 py-2 border border-red-500/40"
                        />
                        <button
                          type="button"
                          onClick={() => handleConfirmRejectProduct(prod.id)}
                          className="bg-red-500 hover:bg-red-400 text-white font-bold text-xs px-4 py-2 rounded-xl shrink-0 cursor-pointer"
                        >
                          Confirm Rejection
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingProdId(null)}
                          className="text-xs text-slate-400 hover:text-white px-3 py-2 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 3: REGISTERED CUSTOMERS */}
        {mainSection === 'customers' && (
          <div className="space-y-4 max-w-6xl mx-auto">
            {customers.filter(c =>
              adminSearch === '' ||
              (c.name || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
              (c.email || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
              (c.phone || '').includes(adminSearch)
            ).length === 0 ? (
              <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 p-6">
                <Users className="w-12 h-12 text-slate-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white mb-1">No registered customers found.</h4>
                <p className="text-xs text-slate-400">
                  Customers who register via Buyer Signup or Verified Checkout appear here and are saved in Firebase Firestore.
                </p>
              </div>
            ) : (
              customers
                .filter(c =>
                  adminSearch === '' ||
                  (c.name || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
                  (c.email || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
                  (c.phone || '').includes(adminSearch)
                )
                .map((cust) => (
                  <div
                    key={cust.id}
                    className="p-5 rounded-2xl bg-[#151520] border border-white/10 hover:border-amber-500/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-bold text-white">{cust.name}</h4>
                        {cust.isEmailVerified && (
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Email Verified
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-amber-400" />
                          {cust.email}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-emerald-400">
                          <Phone className="w-3.5 h-3.5" />
                          {cust.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {cust.address}{cust.city ? `, ${cust.city}` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {cust.createdAt ? new Date(cust.createdAt).toLocaleString() : 'Saved in DB'}
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

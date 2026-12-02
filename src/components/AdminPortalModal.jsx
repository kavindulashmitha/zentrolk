import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  Store,
  Layers,
  Search,
  Check,
  AlertTriangle,
  Eye,
  Trash2,
  Sparkles,
  ShoppingBag,
  UserCheck,
  Phone,
  MapPin,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export default function AdminPortalModal() {
  const {
    isAdminModalOpen,
    setIsAdminModalOpen,
    products,
    suppliers,
    orders,
    approveProduct,
    rejectProduct,
    deleteProduct,
    approveSupplier,
    rejectSupplier,
    setSelectedProduct,
    setViewingSupplierId
  } = useApp();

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

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsAdminModalOpen(false);
      }
    };
    if (isAdminModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminModalOpen, setIsAdminModalOpen]);

  if (!isAdminModalOpen) return null;

  // Suppliers data
  const pendingSuppliers = suppliers.filter(s => s.status === 'pending');
  const approvedSuppliers = suppliers.filter(s => s.status === 'approved' || !s.status);
  const rejectedSuppliers = suppliers.filter(s => s.status === 'rejected');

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
  const rejectedItems = products.filter(p => p.status === 'rejected');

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
    <div
      onClick={() => setIsAdminModalOpen(false)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-[#13131b] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-[#1b1b26] border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/40">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  ZENTRO Admin Control & Approval Portal
                </h2>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-2 py-0.5 rounded border border-amber-500/30">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Manage Supplier Registrations, Catalog Approvals, and Live Clothing Items.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAdminModalOpen(false)}
            className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Section Selector (Supplier Requests vs Products) */}
        <div className="bg-[#171723] px-6 py-2.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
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
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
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
          </div>

          <div className="text-right hidden sm:block text-[11px] text-slate-400">
            System: <span className="text-emerald-400 font-semibold">Active & Live</span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 sm:p-6 bg-[#0f0f15] border-b border-white/10 shrink-0">
          <div
            onClick={() => { setMainSection('suppliers'); setSupplierTab('pending'); }}
            className={`p-3 rounded-2xl border cursor-pointer transition ${
              pendingSuppliers.length > 0
                ? 'bg-amber-950/30 border-amber-500/50 hover:border-amber-400'
                : 'bg-[#171722] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-amber-300 font-semibold">Pending Suppliers</span>
              <UserCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {pendingSuppliers.length}
            </div>
            <span className="text-[10px] text-slate-400">Awaiting account approval</span>
          </div>

          <div
            onClick={() => { setMainSection('products'); setProductTab('pending'); }}
            className={`p-3 rounded-2xl border cursor-pointer transition ${
              pendingItems.length > 0
                ? 'bg-amber-950/30 border-amber-500/50 hover:border-amber-400'
                : 'bg-[#171722] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-amber-300 font-semibold">Pending Items</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {pendingItems.length}
            </div>
            <span className="text-[10px] text-slate-400">Apparel awaiting approval</span>
          </div>

          <div
            onClick={() => { setMainSection('products'); setProductTab('approved'); }}
            className="bg-[#171722] p-3 rounded-2xl border border-emerald-500/20 cursor-pointer hover:border-emerald-500/40 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-semibold">Live in Market</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {approvedItems.length}
            </div>
            <span className="text-[10px] text-slate-400">Approved products</span>
          </div>

          <div
            onClick={() => { setMainSection('suppliers'); setSupplierTab('approved'); }}
            className="bg-[#171722] p-3 rounded-2xl border border-white/10 cursor-pointer hover:border-white/20 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-300 font-semibold">Active Catalogs</span>
              <Store className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">
              {approvedSuppliers.length}
            </div>
            <span className="text-[10px] text-slate-400">Approved vendor brands</span>
          </div>
        </div>

        {/* Sub-Filters and Search */}
        <div className="bg-[#121219] px-6 py-3 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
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
          ) : (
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
          )}

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder={mainSection === 'suppliers' ? "Search brand, name, or phone..." : "Search title or brand..."}
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
              className="w-full bg-[#1b1b26] text-xs text-white placeholder-slate-400 rounded-xl pl-9 pr-4 py-2 border border-white/10 focus:outline-none focus:border-amber-400"
            />
            <Search className="w-3.5 h-3.5 text-amber-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* SECTION 1: SUPPLIERS LIST */}
          {mainSection === 'suppliers' && (
            <div>
              {filteredSuppliers.length === 0 ? (
                <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10 p-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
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
                <div className="space-y-3">
                  {filteredSuppliers.map((sup) => {
                    const supProducts = products.filter(p => p.supplierId === sup.id);
                    const isPending = sup.status === 'pending';
                    const isApproved = sup.status === 'approved' || !sup.status;

                    return (
                      <div
                        key={sup.id}
                        className={`p-5 rounded-2xl border transition-all ${
                          isPending
                            ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400 shadow-md'
                            : 'bg-[#181822] border-white/10 hover:border-white/20'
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
                                    setIsAdminModalOpen(false);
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
                                  title="Suspend account"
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
                              placeholder="Reason for rejecting supplier (e.g. invalid phone number, incorrect address)..."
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
                <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10 p-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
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
                <div className="space-y-3">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        prod.status === 'pending'
                          ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                          : 'bg-[#181822] border-white/10 hover:border-white/20'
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
                            placeholder="Reason for rejection (e.g. image blurry, price mismatch)..."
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
        </div>
      </div>
    </div>
  );
}

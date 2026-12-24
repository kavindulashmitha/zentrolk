import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { groupOrderItemsBySupplier, buildSupplierOrderWhatsAppUrl } from '../utils/whatsapp';
import EmailVerificationField from './EmailVerificationField';
import SupplierLogo from './SupplierLogo';
import confetti from 'canvas-confetti';
import {
  X,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  Check,
  Lock,
  UserPlus,
  LogIn,
  UserCheck,
  MessageCircle,
  ExternalLink
} from 'lucide-react';

export default function OrderModal() {
  const {
    isOrderModalOpen,
    setIsOrderModalOpen,
    orderProductTarget,
    setOrderProductTarget,
    placeOrder,
    cart,
    suppliers,
    clearCart,
    currentUser,
    registerCustomer,
    loginCustomerAccount,
    notify
  } = useApp();

  const isUserRegistered = currentUser?.isRegistered === true;

  // Checkout Mode: 'register' | 'login' | 'ready'
  const [authMode, setAuthMode] = useState(isUserRegistered ? 'ready' : 'register');

  const [form, setForm] = useState({
    customerName: isUserRegistered ? (currentUser.name || '') : '',
    email: isUserRegistered ? (currentUser.email || '') : '',
    phone: isUserRegistered ? (currentUser.phone || '') : '',
    password: '',
    address: isUserRegistered ? (currentUser.address || '') : '',
    city: 'Colombo',
    notes: '',
    paymentMethod: 'COD', // 'COD' | 'Direct Transfer' | 'WhatsApp'
  });

  // Returning customer login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Email verification state (Daraz verification flow)
  const [isEmailVerified, setIsEmailVerified] = useState(isUserRegistered);

  const [orderComplete, setOrderComplete] = useState(null);
  const [supplierWaLinks, setSupplierWaLinks] = useState([]);

  // Sync if currentUser updates
  useEffect(() => {
    if (currentUser?.isRegistered) {
      setForm(prev => ({
        ...prev,
        customerName: currentUser.name || prev.customerName,
        email: currentUser.email || prev.email,
        phone: currentUser.phone || prev.phone,
        address: currentUser.address || prev.address,
        city: currentUser.city || prev.city
      }));
      setIsEmailVerified(true);
      setAuthMode('ready');
    }
  }, [currentUser]);

  if (!isOrderModalOpen) return null;

  // Determine items in this order: either the single target product or all items from cart
  const orderItems = orderProductTarget
    ? [{
        id: orderProductTarget.id,
        supplierId: orderProductTarget.supplierId,
        title: orderProductTarget.title,
        brandName: orderProductTarget.brandName,
        price: orderProductTarget.price,
        frontImage: orderProductTarget.frontImage,
        size: orderProductTarget.selectedSize || orderProductTarget.sizes?.[0] || 'Standard',
        color: orderProductTarget.selectedColor || orderProductTarget.colors?.[0] || 'Standard',
        quantity: orderProductTarget.orderQuantity || 1,
      }]
    : cart.map(item => ({
        id: item.id,
        supplierId: item.supplierId,
        title: item.title,
        brandName: item.brandName,
        price: item.price,
        frontImage: item.frontImage,
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
      }));

  const subtotal = orderItems.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0);
  const deliveryFee = 350; // LKR standard islandwide delivery
  const total = subtotal + deliveryFee;

  // Returning customer login verified against saved customers in Firestore
  const handleCustomerLogin = (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError('කරුණාකර Email සහ Password ඇතුළත් කරන්න.');
      return;
    }

    const res = loginCustomerAccount(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error);
      return;
    }

    const cust = res.customer;
    setForm(prev => ({
      ...prev,
      customerName: cust.name || prev.customerName,
      email: cust.email || loginEmail,
      phone: cust.phone || prev.phone,
      address: cust.address || prev.address,
      city: cust.city || prev.city
    }));

    setIsEmailVerified(true);
    setAuthMode('ready');
    setLoginError('');
  };

  // 4. Final Order Submission (Strictly Gated by Registration / isEmailVerified)
  const handleSubmitOrder = (e) => {
    e.preventDefault();

    if (!form.customerName || !form.phone || !form.address) {
      alert('කරුණාකර ඔබගේ නම, දුරකථන අංකය සහ ලිපිනය සම්පූර්ණ කරන්න.');
      return;
    }

    // Strict Daraz-style Email Verification Gate!
    if (!isEmailVerified) {
      alert('කරුණාකර ඇණවුම ලබාදීමට පෙර ඔබගේ ඊමේල් ලිපිනය (Email) තහවුරු කරගන්න (Confirm Email Address).');
      return;
    }

    // Save / update verified customer profile in Firestore 'customers' collection
    const savedCustomer = registerCustomer({
      name: form.customerName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      password: form.password,
      isEmailVerified: true
    });

    const createdOrder = placeOrder({
      ...form,
      customerId: savedCustomer?.id || currentUser?.customerId || '',
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      isEmailVerified: true,
      verifiedEmail: form.email,
    });

    // Build WhatsApp notification links for each respective supplier in the order
    const supplierGroups = groupOrderItemsBySupplier(orderItems, suppliers);
    const waNotifications = supplierGroups
      .map(group => ({
        ...group,
        waUrl: buildSupplierOrderWhatsAppUrl(group, createdOrder),
      }))
      .filter(group => Boolean(group.waUrl));

    setSupplierWaLinks(waNotifications);

    // Automatically open WhatsApp for the primary supplier immediately on order submission
    if (waNotifications.length > 0) {
      window.open(waNotifications[0].waUrl, '_blank', 'noopener,noreferrer');
    }

    // Fire celebration confetti
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err) {}

    setOrderComplete(createdOrder);
  };

  const handleClose = () => {
    setIsOrderModalOpen(false);
    setOrderProductTarget(null);
    setOrderComplete(null);
    setSupplierWaLinks([]);
    if (!currentUser?.isRegistered) {
      setIsEmailVerified(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#14141c] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition cursor-pointer"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>

        {orderComplete ? (
          /* Order Confirmation View */
          <div className="p-8 text-center space-y-4 overflow-y-auto flex-1">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40 shadow-lg shadow-emerald-500/20 animate-in zoom-in duration-300">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Customer Order
              </span>
              <h3 className="text-2xl font-black text-white font-serif">
                Order Placed Successfully!
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
              ස්තූතියි <strong className="text-amber-300">{orderComplete.customerName}</strong>! ඔබගේ පාරිභෝගික ගිණුම සාර්ථකව සෑදී ඇණවුම ලියාපදිංචි විය.{' '}
              ඇණවුම් අංකය <span className="font-mono font-bold text-amber-400">{orderComplete.id}</span> වේ.
            </p>

            <div className="bg-[#1b1b26] p-4 rounded-2xl border border-white/10 text-left max-w-md mx-auto text-xs space-y-2.5 shadow-md">
              <div className="flex justify-between text-slate-400">
                <span>Order Reference:</span>
                <span className="text-amber-400 font-mono font-bold">{orderComplete.id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Verified Customer Email:</span>
                <span className="text-emerald-400 font-mono flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" />
                  {orderComplete.verifiedEmail}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Amount:</span>
                <span className="text-amber-400 font-bold">Rs. {Number(orderComplete.total || total).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery Address:</span>
                <span className="text-white truncate max-w-[220px]">{form.address}, {form.city}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Payment Method:</span>
                <span className="text-emerald-400 font-bold">{orderComplete.paymentMethod || 'Cash On Delivery (COD)'}</span>
              </div>
            </div>

            {/* Direct WhatsApp notification buttons for each supplier in this order */}
            {supplierWaLinks.length > 0 && (
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 max-w-md mx-auto space-y-2.5">
                <p className="text-[11px] text-emerald-300 font-semibold">
                  අදාළ සැපයුම්කරුගේ WhatsApp වෙත ඇණවුම් විස්තර ස්වයංක්‍රීයව විවෘත වේ. විවෘත නොවුණේ නම් පහත බටනය ක්ලික් කරන්න:
                </p>
                <div className="flex flex-col gap-2">
                  {supplierWaLinks.map((sup) => (
                    <a
                      key={sup.supplierId}
                      href={sup.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Send Order to {sup.brandName} ({sup.rawPhone})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs px-8 py-3 rounded-xl transition cursor-pointer shadow-lg shadow-amber-500/20 active:scale-95"
              >
                Continue Shopping (තව ඇඳුම් බලන්න)
              </button>
            </div>
          </div>
        ) : (
          /* Order Checkout Form with Registration & Email Gate */
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-white/10">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-serif">
                  Checkout & Place Order (ඇණවුම සම්පූර්ණ කිරීම)
                </h3>
                <p className="text-xs text-slate-400">
                  Daraz-style verified checkout with Customer Registration & Email Confirmation.
                </p>
              </div>
            </div>

            {/* Selected Items summary */}
            <div className="bg-[#181822] rounded-2xl p-3.5 border border-white/10 space-y-2 max-h-32 overflow-y-auto">
              {orderItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.frontImage}
                      alt={item.title}
                      className="w-10 h-10 object-cover rounded-lg border border-white/10 bg-black"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'; }}
                    />
                    <div>
                      <h5 className="font-semibold text-white truncate max-w-[220px]">
                        {item.title}
                      </h5>
                      <span className="text-[10px] text-amber-400 inline-flex items-center gap-1.5 flex-wrap">
                        <SupplierLogo supplierId={item.supplierId} brandName={item.brandName} size="xs" />
                        <span>{item.brandName} • Size: {item.size} • Qty: {item.quantity}</span>
                      </span>
                    </div>
                  </div>
                  <span className="font-bold text-amber-400">
                    Rs. {(Number(item.price) * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* CUSTOMER REGISTRATION / LOGIN SELECTOR */}
            {!isUserRegistered && (
              <div className="bg-[#161622] p-1 rounded-xl border border-white/10 flex items-center text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 py-2 font-bold rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>1. New Customer (ලියාපදිංචි වී ඇණවුම් කරන්න)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 font-bold rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>2. Already have an account? (Login)</span>
                </button>
              </div>
            )}

            {/* Returning Customer Quick Login Form */}
            {authMode === 'login' && !isUserRegistered && (
              <form onSubmit={handleCustomerLogin} className="bg-[#181824] p-4 rounded-2xl border border-amber-500/30 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Customer Account Login</span>
                  <span className="text-[10px] text-slate-400">Enter your email and password</span>
                </div>

                {loginError && (
                  <div className="text-xs text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                    {loginError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    placeholder="customer@gmail.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#12121c] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#12121c] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    Don't have an account? Register here
                  </button>
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-5 py-2 rounded-xl transition cursor-pointer shadow-md"
                  >
                    Login to Account
                  </button>
                </div>
              </form>
            )}

            {/* Delivery & Customer Registration Details Form */}
            {(authMode === 'register' || authMode === 'ready') && (
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                {isUserRegistered && (
                  <div className="bg-emerald-950/20 border border-emerald-500/40 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-emerald-300">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>Logged in as: <strong>{currentUser.name}</strong> ({currentUser.email})</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                      Verified Account
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Your Full Name (ඔබගේ සම්පූර්ණ නම) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kasun Fernando"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border border-white/15 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="077 123 4567"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border border-white/15 focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>

                {/* DARAZ-STYLE EMAIL VERIFICATION & CUSTOMER REGISTRATION */}
                <div className="space-y-3">
                  <EmailVerificationField
                    email={form.email}
                    onEmailChange={(val) => setForm({ ...form, email: val })}
                    customerName={form.customerName}
                    isVerified={isEmailVerified}
                    onVerified={setIsEmailVerified}
                    onNotify={notify}
                    theme="dark"
                    label="Customer Email (ලියාපදිංචි ඊමේල් ලිපිනය) *"
                    confirmLabel="Confirm & Register"
                  />

                  {/* Optional Password field for customer registration */}
                  {!isUserRegistered && (
                    <div className="bg-[#181824] p-3.5 rounded-2xl border border-white/10">
                      <label className="text-[11px] text-slate-400 block mb-1">
                        Set Account Password (පසුකාලීනව Login වීමට මුරපදයක් සාදන්න - Optional):
                      </label>
                      <input
                        type="password"
                        placeholder="Create a password (e.g. pass123)"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2 border border-white/10 focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    Delivery Address (Street, House No) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="No 45, Temple Road"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border border-white/15 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Colombo 07, Kandy, Galle..."
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border border-white/15 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Payment Method
                    </label>
                    <select
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      className="w-full bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border border-white/15 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="COD">Cash on Delivery (Pay when received)</option>
                      <option value="Direct Transfer">Direct Bank Transfer</option>
                      <option value="WhatsApp">Order via WhatsApp Chat</option>
                    </select>
                  </div>
                </div>

                {/* Total Calculation */}
                <div className="bg-black/50 p-4 rounded-2xl border border-white/10 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span>Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Island-wide Express Delivery:</span>
                    <span>Rs. {deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
                    <span>Total Payable:</span>
                    <span className="text-amber-400 text-base font-black">
                      Rs. {total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Submit Button (Gated strictly by isEmailVerified!) */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-400 text-center sm:text-left">
                    {!isEmailVerified ? (
                      <span className="text-amber-400 flex items-center gap-1 font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        <span>ලියාපදිංචිය සහ ඊමේල් තහවුරු කිරීමෙන් පසු Order එක සම්පූර්ණ වේ.</span>
                      </span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>තහවුරු විය. ඇණවුම අවසන් කළ හැක.</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={!isEmailVerified}
                      className={`font-bold text-xs px-6 py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg ${
                        isEmailVerified
                          ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black shadow-emerald-500/20 active:scale-95 cursor-pointer'
                          : 'bg-white/10 text-slate-500 cursor-not-allowed border border-white/5'
                      }`}
                      title={!isEmailVerified ? 'Please verify email to register & complete order' : 'Confirm Order'}
                    >
                      {isEmailVerified ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      <span>Confirm Order (ඇණවුම තහවුරු කරන්න)</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

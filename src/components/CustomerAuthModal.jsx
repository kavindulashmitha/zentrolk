import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import EmailVerificationField from './EmailVerificationField';
import {
  X,
  User,
  UserPlus,
  LogIn,
  Mail,
  KeyRound,
  AlertCircle
} from 'lucide-react';

export default function CustomerAuthModal() {
  const {
    isCustomerModalOpen,
    setIsCustomerModalOpen,
    customerModalTab,
    registerCustomer,
    loginCustomerAccount,
    notify
  } = useApp();

  const [activeTab, setActiveTab] = useState(customerModalTab || 'login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Colombo',
    password: ''
  });

  const [isEmailVerified, setIsEmailVerified] = useState(false);

  useEffect(() => {
    if (isCustomerModalOpen) {
      setActiveTab(customerModalTab || 'login');
      setLoginError('');
      setIsEmailVerified(false);
    }
  }, [isCustomerModalOpen, customerModalTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsCustomerModalOpen(false);
    };
    if (isCustomerModalOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCustomerModalOpen, setIsCustomerModalOpen]);

  if (!isCustomerModalOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    const res = loginCustomerAccount(loginForm.email, loginForm.password);
    if (res.ok) {
      setLoginError('');
      setIsCustomerModalOpen(false);
    } else {
      setLoginError(res.error);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regForm.name || !regForm.email || !regForm.phone || !regForm.address || !regForm.password) {
      alert('කරුණාකර සියලුම අත්‍යවශ්‍ය තොරතුරු ඇතුළත් කරන්න.');
      return;
    }
    if (!isEmailVerified) {
      alert('කරුණාකර පළමුව ඔබගේ ඊමේල් ලිපිනයට එන කේතය ඇතුළත් කර තහවුරු කරගන්න.');
      return;
    }

    registerCustomer({
      ...regForm,
      isEmailVerified: true
    });
    setRegForm({ name: '', email: '', phone: '', address: '', city: 'Colombo', password: '' });
    setIsEmailVerified(false);
    setIsCustomerModalOpen(false);
  };

  return (
    <div
      onClick={() => setIsCustomerModalOpen(false)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-[#f8fafc] border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#008ecc] text-white flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Customer Account (පාරිභෝගික ගිණුම)
              </h2>
              <p className="text-[11px] text-slate-500">
                ඊමේල් තහවුරු කිරීමෙන් පසු ඔබගේ විස්තර Database හි Save වේ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCustomerModalOpen(false)}
            className="text-slate-400 hover:text-slate-800 p-1.5 rounded-full hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-6 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'login' ? 'border-[#008ecc] text-[#008ecc]' : 'border-transparent text-slate-500'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Buyer Login</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'register' ? 'border-[#008ecc] text-[#008ecc]' : 'border-transparent text-slate-500'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>New Buyer Register</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {activeTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="customer@gmail.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs py-2.5 rounded-xl shadow-md transition cursor-pointer"
              >
                Login to Buyer Account
              </button>

              <p className="text-center text-xs text-slate-500">
                ගිණුමක් නැද්ද?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="text-[#008ecc] font-bold hover:underline cursor-pointer"
                >
                  Register as Buyer →
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nimal Perera"
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">WhatsApp / Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="077 123 4567"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              {/* Shared Email Verification Field */}
              <EmailVerificationField
                email={regForm.email}
                onEmailChange={(val) => setRegForm({ ...regForm, email: val })}
                customerName={regForm.name}
                isVerified={isEmailVerified}
                onVerified={setIsEmailVerified}
                onNotify={notify}
                theme="light"
                label="Email Address (තහවුරු කිරීම අනිවාර්යයි) *"
                confirmLabel="Verify Code"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Delivery Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="No 45, Temple Road"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="Colombo, Kandy..."
                    value={regForm.city}
                    onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Account Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Create a password"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />
              </div>

              <button
                type="submit"
                disabled={!isEmailVerified}
                className={`w-full font-bold text-xs py-2.5 rounded-xl shadow-md transition ${
                  isEmailVerified
                    ? 'bg-[#008ecc] hover:bg-[#0077b0] text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isEmailVerified
                  ? 'Create Buyer Account (ලියාපදිංචි වන්න)'
                  : 'ඊමේල් කේතය තහවුරු කළ පසු ලියාපදිංචි විය හැක'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

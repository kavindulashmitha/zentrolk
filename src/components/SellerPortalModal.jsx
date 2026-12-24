import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { uploadToCloudinary, CLOUDINARY_CONFIG } from '../utils/cloudinary';
import { buildOwnerWhatsAppUrl } from '../utils/whatsapp';
import SupplierLogo from './SupplierLogo';
import {
  X,
  Store,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
  Upload,
  Sparkles,
  Info,
  Trash2,
  Eye,
  Camera,
  Image as ImageIcon,
  ArrowRight,
  ShieldCheck,
  Phone,
  MapPin,
  User,
  Lock,
  Unlock,
  KeyRound,
  LogIn,
  Loader2,
  Cloud,
  MessageCircle,
  ExternalLink
} from 'lucide-react';

const PRESET_MOCKUP_IMAGES = [
  { label: 'Black Streetwear Tee', url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80' },
  { label: 'Oversized Graphic Tee', url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80' },
  { label: 'Vintage Grey Tee', url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80' },
  { label: 'Mandarin Linen Shirt', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80' },
  { label: 'Streetwear Hoodie', url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80' },
  { label: 'Kids Cotton Tee', url: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&auto=format&fit=crop&q=80' },
  { label: 'Women Floral Wrap Dress', url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80' },
  { label: 'Executive Linen Blazer', url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop&q=80' },
];

export default function SellerPortalModal() {
  const {
    isSellerModalOpen,
    setIsSellerModalOpen,
    sellerModalTab,
    currentUser,
    setCurrentUser,
    suppliers,
    products,
    registerSupplier,
    updateSupplierLogo,
    loginSupplierAccount,
    addProduct,
    deleteProduct,
    setViewingSupplierId,
    setSelectedProduct,
    setIsAdminModalOpen,
    notify
  } = useApp();

  // Find active supplier in DB
  const activeSupplier = suppliers.find(
    s => s.id === currentUser.supplierId
  ) || (currentUser.role === 'seller' ? suppliers[0] : null);

  const isApprovedSupplier = currentUser.role === 'seller' && (currentUser.supplierStatus === 'approved' || activeSupplier?.status === 'approved');
  const isPendingSupplier = currentUser.role === 'seller' && (currentUser.supplierStatus === 'pending' || activeSupplier?.status === 'pending');

  // Tab: 'register' | 'login' | 'add-product' | 'catalog'
  const [activeTab, setActiveTab] = useState('register');
  const [ownerWaUrl, setOwnerWaUrl] = useState('');

  // Registration Form State (Name, Catalog Name, Logo, Address, WhatsApp, Password)
  const [regForm, setRegForm] = useState({
    ownerName: '',
    brandName: '', // Catalog Name
    logo: '',
    phone: '', // WhatsApp
    address: '',
    password: '',
  });
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoUrlInput, setLogoUrlInput] = useState('');

  // Supplier Login State
  const [loginForm, setLoginForm] = useState({
    identifier: '', // Catalog Name or WhatsApp
    password: '',
  });

  // Add Product Form State
  const [prodForm, setProdForm] = useState({
    title: '',
    itemType: 'T-Shirt',
    category: 'Men',
    price: '',
    originalPrice: '',
    frontImage: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80',
    backImage: '',
    description: '',
    sizes: ['M', 'L', 'XL'],
    colors: 'Black, White',
    stock: 30,
  });

  const [imagePreview, setImagePreview] = useState(prodForm.frontImage);
  const [uploadingSlot, setUploadingSlot] = useState(null); // null | 'frontImage' | 'backImage'
  const [uploadError, setUploadError] = useState('');
  const [cloudinarySaved, setCloudinarySaved] = useState({ frontImage: false, backImage: false });

  // Sync tab on open
  useEffect(() => {
    if (isSellerModalOpen) {
      if (isApprovedSupplier) {
        setActiveTab('add-product');
      } else if (isPendingSupplier) {
        setActiveTab('pending-screen');
      } else if (sellerModalTab) {
        setActiveTab(sellerModalTab);
      } else {
        setActiveTab('register');
      }
    }
  }, [isSellerModalOpen, isApprovedSupplier, isPendingSupplier, sellerModalTab]);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSellerModalOpen(false);
      }
    };
    if (isSellerModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSellerModalOpen, setIsSellerModalOpen]);

  if (!isSellerModalOpen) return null;

  const currentBrandName = isApprovedSupplier
    ? (currentUser.brandName || activeSupplier?.brandName || 'My Brand')
    : (activeSupplier?.brandName || 'New Brand');

  const sellerProducts = products.filter(
    p => p.supplierId === (currentUser.supplierId || activeSupplier?.id)
  );

  const pendingItems = sellerProducts.filter(p => p.status === 'pending');
  const approvedItems = sellerProducts.filter(p => p.status === 'approved');

  // Handle Registration
  const handleRegister = (e) => {
    e.preventDefault();
    if (!regForm.ownerName || !regForm.brandName || !regForm.address || !regForm.phone || !regForm.password) {
      alert('කරුණාකර සියලුම තොරතුරු (නම, Catalog නම, ලිපිනය, WhatsApp අංකය සහ Password) ඇතුළත් කරන්න.');
      return;
    }

    const created = registerSupplier({
      ...regForm,
      city: regForm.address,
    });

    const waUrl = buildOwnerWhatsAppUrl(created);
    setOwnerWaUrl(waUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    // Switches directly to the waiting screen!
    setActiveTab('pending-screen');
  };

  // Handle Login to Catalog Account
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.identifier || !loginForm.password) {
      alert('කරුණාකර Catalog නම / WhatsApp අංකය සහ Password ඇතුළත් කරන්න.');
      return;
    }

    const success = loginSupplierAccount(loginForm.identifier, loginForm.password);
    if (success) {
      const sup = suppliers.find(s =>
        s.brandName.toLowerCase() === loginForm.identifier.trim().toLowerCase() ||
        s.phone.replace(/\s+/g, '') === loginForm.identifier.trim().replace(/\s+/g, '')
      );
      if (sup?.status === 'approved') {
        setActiveTab('add-product');
      } else {
        setActiveTab('pending-screen');
      }
    }
  };

  // Upload Brand Logo directly to Cloudinary Cloud
  const handleLogoFileUpload = async (e, mode = 'dashboard') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoUploading(true);
    try {
      const { url } = await uploadToCloudinary(file);
      if (mode === 'register') {
        setRegForm(prev => ({ ...prev, logo: url }));
        notify('Brand Logo එක Cloudinary වෙත Upload විය!', 'success');
      } else {
        const targetId = currentUser.supplierId || activeSupplier?.id;
        updateSupplierLogo(targetId, url);
        setLogoUrlInput(url);
      }
    } catch (err) {
      notify(`Logo Upload Error: ${err.message}`, 'error');
    } finally {
      setLogoUploading(false);
      e.target.value = '';
    }
  };

  // Upload image directly to Cloudinary Cloud
  const handleCloudinaryUpload = async (e, field = 'frontImage') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadingSlot(field);

    // Show immediate local preview while uploading
    const localPreviewUrl = URL.createObjectURL(file);
    if (field === 'frontImage') {
      setImagePreview(localPreviewUrl);
    }

    try {
      const { url } = await uploadToCloudinary(file);
      setProdForm(prev => ({ ...prev, [field]: url }));
      if (field === 'frontImage') {
        setImagePreview(url);
      }
      setCloudinarySaved(prev => ({ ...prev, [field]: true }));
      notify('ඡායාරූපය Cloudinary Cloud වෙත සාර්ථකව Upload විය!', 'success');
    } catch (err) {
      setUploadError(err.message || 'Cloudinary Upload අසාර්ථක විය.');
      if (field === 'frontImage') {
        setImagePreview(prodForm.frontImage);
      }
      notify(`Cloudinary Upload Error: ${err.message}`, 'error');
    } finally {
      URL.revokeObjectURL(localPreviewUrl);
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  // Handle Add Product submission to Admin
  const handleAddProduct = (e) => {
    e.preventDefault();

    if (uploadingSlot) {
      alert('ඡායාරූපය Cloudinary වෙත Upload වෙමින් පවතී. කරුණාකර මොහොතක් රැඳී සිටින්න.');
      return;
    }

    if (!isApprovedSupplier) {
      alert('ඇඳුම් ඇතුළත් කළ හැක්කේ Admin විසින් ඔබගේ Catalog එක Approve කළ පසුව පමණි.');
      setActiveTab('pending-screen');
      return;
    }

    if (!prodForm.title || !prodForm.price) {
      alert('කරුණාකර ඇඳුමේ නම (Title) සහ විකුණුම් මිල (Price) ඇතුළත් කරන්න.');
      return;
    }

    const colorArray = prodForm.colors
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);

    // Creates item with status: 'pending' (Sent to Admin for product approval!)
    addProduct({
      ...prodForm,
      supplierId: currentUser.supplierId || activeSupplier.id,
      brandName: currentBrandName,
      colors: colorArray.length > 0 ? colorArray : ['Standard'],
    });

    const defaultImg = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80';

    // Reset form
    setProdForm({
      title: '',
      itemType: 'T-Shirt',
      category: 'Men',
      price: '',
      originalPrice: '',
      frontImage: defaultImg,
      backImage: '',
      description: '',
      sizes: ['M', 'L', 'XL'],
      colors: 'Black, White',
      stock: 30,
    });
    setImagePreview(defaultImg);
    setCloudinarySaved({ frontImage: false, backImage: false });
    setUploadError('');

    // Switch to catalog view to show pending item status
    setActiveTab('catalog');
  };

  const toggleSize = (size) => {
    setProdForm(prev => {
      const exists = prev.sizes.includes(size);
      return {
        ...prev,
        sizes: exists ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size]
      };
    });
  };

  return (
    <div
      onClick={() => setIsSellerModalOpen(false)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh] border border-slate-200"
      >
        {/* Header Bar */}
        <div className="bg-[#f8fafc] border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {isApprovedSupplier || isPendingSupplier ? (
              <SupplierLogo
                supplier={activeSupplier}
                supplierId={currentUser.supplierId}
                brandName={currentBrandName}
                src={currentUser.logo}
                size="lg"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-[#008ecc] text-white flex items-center justify-center shadow-md">
                <Store className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-sans">
                  {isApprovedSupplier ? `Catalog Dashboard: ${currentBrandName}` : 'Supplier & Catalog Portal'}
                </h2>
                {isApprovedSupplier && (
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Approved Catalog</span>
                  </span>
                )}
                {isPendingSupplier && (
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    <span>Awaiting Admin Approval</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {isApprovedSupplier
                  ? `Logged in: ${currentBrandName} (${currentUser.name}) • ඇඳුම් ඇතුළත් කිරීම සහ කළමනාකරණය`
                  : 'සැපයුම්කරුවන් ලියාපදිංචි වීම සහ Admin අනුමැතිය ලැබීම'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSellerModalOpen(false)}
            className="text-slate-400 hover:text-slate-800 p-2 rounded-full hover:bg-slate-200 transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white border-b border-slate-200 px-6 flex items-center gap-2 overflow-x-auto text-xs shrink-0">
          {!isApprovedSupplier && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className={`py-3 px-3.5 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'register'
                    ? 'border-[#008ecc] text-[#008ecc]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                <span>1. Register New Supplier (ලියාපදිංචිය)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`py-3 px-3.5 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'login'
                    ? 'border-[#008ecc] text-[#008ecc]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Catalog Account Login</span>
              </button>
            </>
          )}

          {/* Add Item Tab: Enabled ONLY for approved suppliers in their account! */}
          {isApprovedSupplier && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('add-product')}
                className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'add-product'
                    ? 'border-[#008ecc] text-[#008ecc]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Add Item Form (ඇඳුමක් දැමීම)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'catalog'
                    ? 'border-[#008ecc] text-[#008ecc]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>My Catalog Items ({sellerProducts.length})</span>
                {pendingItems.length > 0 && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1">
                    {pendingItems.length} pending
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLogoUrlInput(activeSupplier?.logo || currentUser.logo || '');
                  setActiveTab('logo');
                }}
                className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'logo'
                    ? 'border-[#008ecc] text-[#008ecc]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Brand Logo (Logo එක)</span>
              </button>
            </>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-[#fcfcfd]">
          {/* SECTION 1: SUPPLIER REGISTRATION FORM (Asks Name, Catalog Name, Address, WhatsApp, Password) */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4 max-w-lg mx-auto py-1">
              <div className="bg-[#f0f9ff] border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 flex items-start gap-3">
                <Store className="w-5 h-5 text-[#008ecc] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#008ecc] text-sm">
                    සැපයුම්කරුවෙකු ලෙස ලියාපදිංචි වන්න (Supplier Registration)
                  </h4>
                  <p className="mt-0.5 text-slate-600 leading-relaxed">
                    ඔබගේ තොරතුරු ලබා දී Register වන්න. ඔබ Submit කළ පසු <strong>Admin Approve කරන තෙක් ඇඳුම් දැමිය නොහැක</strong>. Admin Approve කළ පසු ඔබගේ Catalog නම සහ Password මඟින් Login වී ඇඳුම් ඇතුළත් කළ හැක.
                  </p>
                </div>
              </div>

              {/* 1. Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  1. ඔබේ සම්පූර්ණ නම (Your Full Name) *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chamuditha Perera"
                    value={regForm.ownerName}
                    onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              {/* 2. Catalog Name / Brand Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  2. ඔබේ Catalog එකට දෙන නම (Catalog / Brand Name) *
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aveensa, Crown Luxe, Little Star, Urban Vibe..."
                    value={regForm.brandName}
                    onChange={(e) => setRegForm({ ...regForm, brandName: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
                <span className="text-[10px] text-slate-500">වෙබ් සයිට් එකේ ඔබගේ නමින් හැදෙන Catalog ගිණුමේ නම</span>
              </div>

              {/* Brand / Catalog Logo Upload (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">
                  Brand / Catalog Logo එක (Logo Image - Optional)
                </label>
                <div className="bg-white border border-slate-300 rounded-xl p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {regForm.logo ? (
                      <img
                        src={regForm.logo}
                        alt="Logo preview"
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#f0f9ff] border border-sky-200 text-[#008ecc] flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <div className="text-[11px] text-slate-600 truncate">
                      {regForm.logo ? (
                        <span className="text-emerald-700 font-bold">✓ Brand Logo එක Upload වී ඇත</span>
                      ) : (
                        <span>ඔබේ Brand Logo එක Upload කරන්න (නම අසලින්ම පෙන්වයි)</span>
                      )}
                    </div>
                  </div>

                  <label className={`inline-flex items-center gap-1.5 bg-[#008ecc] hover:bg-[#0077b0] text-white text-[11px] font-bold py-2 px-3 rounded-xl cursor-pointer transition shrink-0 ${logoUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                    {logoUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{logoUploading ? 'Uploading...' : regForm.logo ? 'Change Logo' : 'Upload Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={logoUploading}
                      onChange={(e) => handleLogoFileUpload(e, 'register')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* 3. Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  3. ලිපිනය (Business Address & City) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. No 45, High Level Road, Colombo 05"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              {/* 4. WhatsApp Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  4. WhatsApp දුරකථන අංකය (WhatsApp Number) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="077 123 4567"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
              </div>

              {/* 5. Password */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  5. Catalog ගිණුමේ Password එක (Account Password) *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="•••••••• (Enter your password)"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    className="w-full bg-white text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                  />
                </div>
                <span className="text-[10px] text-slate-500">Approve වූ පසු ඔබගේ Catalog ගිණුමට ඇතුළු වීමට භාවිතා කරන්න</span>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveTab('login')}
                  className="text-xs font-semibold text-[#008ecc] hover:underline"
                >
                  දැනටමත් Account එකක් තිබේද? Login වන්න →
                </button>

                <button
                  type="submit"
                  className="bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <span>අයදුම්පත යොමු කරන්න</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* SECTION 2: WAITING FOR ADMIN APPROVAL SCREEN (Requested: "admin approve krnkm wena mukut krnn denn epa") */}
          {activeTab === 'pending-screen' && (
            <div className="text-center py-10 max-w-lg mx-auto space-y-5 animate-in fade-in">
              <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-md border-2 border-amber-200 animate-pulse">
                <Clock className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                  Admin Approval Required
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-sans mt-3">
                  ඔබගේ අයදුම්පත Admin අනුමැතිය සඳහා යොමු කර ඇත
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  ස්තූතියි! <strong>Admin approve කරන තෙක් ඔබට ඇඳුම් ඇතුළත් කිරීමට හෝ වෙනත් කිසිවක් කිරීමට අවසර නැත.</strong> Admin විසින් ඔබගේ Catalog එක අනුමත කළ සැනින් ඔබගේ Catalog ගිණුම සක්‍රිය වී ඇඳුම් ඇතුළත් කිරීමේ පහසුකම ලැබෙනු ඇත.
                </p>
              </div>

              {/* Submitted Details Card */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left text-xs space-y-2 max-w-sm mx-auto">
                <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Catalog Name:</span>
                  <strong className="text-slate-900 inline-flex items-center gap-1.5">
                    <SupplierLogo supplier={activeSupplier} brandName={currentBrandName} src={regForm.logo} size="xs" />
                    <span>{currentBrandName}</span>
                  </strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Applicant:</span>
                  <strong className="text-slate-900">{currentUser.name || regForm.ownerName}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Status:</span>
                  <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full">
                    ⏳ Pending Admin Review
                  </span>
                </div>
              </div>

              {/* Notify Owner via WhatsApp (+94 76 852 1424) */}
              <div className="pt-2 space-y-2">
                <a
                  href={
                    ownerWaUrl ||
                    buildOwnerWhatsAppUrl(
                      activeSupplier || {
                        id: currentUser.supplierId,
                        ownerName: currentUser.name || regForm.ownerName,
                        brandName: currentBrandName,
                        address: regForm.address,
                        phone: currentUser.phone || regForm.phone,
                      }
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Owner වෙත WhatsApp පණිවිඩය යවන්න (+94 76 852 1424)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-[11px] text-slate-500">
                  ලියාපදිංචි විස්තර ස්වයංක්‍රීයව Owner (+94 76 852 1424) වෙත WhatsApp මඟින් විවෘත වේ. එය open නොවුණේ නම් ඉහත බටනය ක්ලික් කරන්න.
                </p>
              </div>
            </div>
          )}

          {/* SECTION 3: CATALOG ACCOUNT LOGIN */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4 max-w-sm mx-auto py-4">
              <div className="text-center space-y-1 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#008ecc] text-white flex items-center justify-center mx-auto shadow-md">
                  <LogIn className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Catalog ගිණුමට Login වීම
                </h3>
                <p className="text-xs text-slate-500">
                  ඔබේ Catalog නම හෝ WhatsApp අංකය සහ Password ඇතුළත් කරන්න
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Catalog නම හෝ WhatsApp අංකය
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aveensa හෝ 077 123 4567"
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  මුරපදය (Password)
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs py-2.5 rounded-xl shadow-md transition cursor-pointer"
              >
                Login to Catalog Account
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="text-xs text-slate-600 hover:text-[#008ecc] underline"
                >
                  තවම Register වී නැද්ද? Register as Supplier →
                </button>
              </div>
            </form>
          )}

          {/* SECTION 4: ADD NEW ITEM FORM (Unlocked ONLY after Admin approves supplier!) */}
          {activeTab === 'add-product' && isApprovedSupplier && (
            <form onSubmit={handleAddProduct} className="space-y-6 max-w-2xl mx-auto">
              {/* Status Banner */}
              <div className="bg-[#f0f9ff] border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#008ecc] shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-[#008ecc] text-sm">
                        ඇඳුම ඇතුළත් කිරීමේ පෝරමය
                      </h4>
                      <span className="text-[10px] font-bold bg-white text-slate-800 px-2 py-0.5 rounded-full border border-sky-200 inline-flex items-center gap-1.5">
                        <SupplierLogo supplier={activeSupplier} brandName={currentBrandName} src={currentUser.logo} size="xs" />
                        <span>Catalog: {currentBrandName}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLogoUrlInput(activeSupplier?.logo || currentUser.logo || '');
                          setActiveTab('logo');
                        }}
                        className="text-[10px] font-bold text-[#008ecc] hover:underline cursor-pointer"
                      >
                        Change Logo
                      </button>
                    </div>
                    <p className="mt-0.5 leading-relaxed text-slate-600">
                      ඔබගේ Catalog එක Admin විසින් අනුමත කර ඇත. ඔබ මෙහි ඇතුළත් කරන අලුත් ඇඳුම් කෙලින්ම <strong>Admin Review</strong> එකට යොමු වන අතර, ඇඩ්මින් අනුමත කළ පසු public store එකට live වේ.
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. What kind of item is it? (මොන වගේ ඇඳුමක්ද / Title) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  1. මොන වගේ Item එකක්ද? (Item Type & Title) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <select
                      value={prodForm.itemType}
                      onChange={(e) => {
                        setProdForm(prev => ({
                          ...prev,
                          itemType: e.target.value,
                          title: prev.title || `${currentBrandName} Premium ${e.target.value}`
                        }));
                      }}
                      className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                    >
                      <option value="T-Shirt">T-Shirt (ටී ෂර්ට්)</option>
                      <option value="Casual Shirt">Shirt (ෂර්ට්)</option>
                      <option value="Dress / Frock">Dress / Frock (ගවුම්)</option>
                      <option value="Hoodie / Sweatshirt">Hoodie (හුඩී)</option>
                      <option value="Shorts / Pants">Pants / Shorts (කලිසම්)</option>
                      <option value="Kids Set">Kids Outfit (ළමා ඇඳුම්)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aveensa Graphic Oversized Heavy Cotton Tee"
                      value={prodForm.title}
                      onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })}
                      className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Who is it for? (Child ද? Women ද? Men ද?) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  2. කා සඳහාද? (Child ද? Women ද? Men ද?) *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Men', label: 'Men (පිරිමි)', icon: '👨' },
                    { id: 'Women', label: 'Women (කාන්තා)', icon: '👩' },
                    { id: 'Children / Kids', label: 'Child / Kids (ළමා)', icon: '🧒' },
                  ].map((cat) => {
                    const isSelected = prodForm.category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setProdForm({ ...prodForm, category: cat.id })}
                        className={`p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                          isSelected
                            ? 'border-[#008ecc] bg-[#f0f9ff] text-[#008ecc] font-bold shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-xl">{cat.icon}</span>
                        <span className="text-xs">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Available Sizes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    3. ඇඳුමේ Size මොනවාද? (Available Sizes) *
                  </label>
                  <span className="text-[11px] text-[#008ecc] font-semibold">
                    තෝරාගත් Sizes: {prodForm.sizes.join(', ')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {prodForm.category === 'Children / Kids' ? (
                    ['1-2Y', '2-3Y', '3-4Y', '4-5Y', '6-7Y', '8-10Y', '10-12Y'].map((s) => {
                      const isSelected = prodForm.sizes.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleSize(s)}
                          className={`text-xs px-3.5 py-1.5 rounded-xl border font-bold transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#008ecc] text-white border-[#008ecc] shadow-xs'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })
                  ) : (
                    ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((s) => {
                      const isSelected = prodForm.sizes.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleSize(s)}
                          className={`text-xs px-3.5 py-1.5 rounded-xl border font-bold transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#008ecc] text-white border-[#008ecc] shadow-xs'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* 4. Selling Price */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  4. විකුණුම් මිල (Selling Price in LKR) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">
                        Rs.
                      </span>
                      <input
                        type="number"
                        required
                        placeholder="3450"
                        value={prodForm.price}
                        onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                        className="w-full bg-white text-slate-900 text-sm font-bold rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">පාරිභෝගිකයාට විකුණන මිල</span>
                  </div>

                  <div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">
                        Rs.
                      </span>
                      <input
                        type="number"
                        placeholder="4200 (Optional Original Price)"
                        value={prodForm.originalPrice}
                        onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                        className="w-full bg-white text-slate-900 text-sm rounded-xl pl-10 pr-3.5 py-2.5 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">කලින් මිල (Strike-through Discount පෙන්වීමට)</span>
                  </div>
                </div>
              </div>

              {/* 5. Product Photo (Cloudinary Cloud Upload) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-bold text-slate-800 block">
                    5. ඇඳුමේ ඡායාරූපය (Cloudinary Cloud Upload) *
                  </label>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-sky-50 text-[#008ecc] px-2 py-0.5 rounded-full border border-sky-200">
                    <Cloud className="w-3 h-3" />
                    <span>Cloudinary Connected ({CLOUDINARY_CONFIG.cloudName})</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200">
                  <div className="sm:col-span-4 flex flex-col items-center gap-2">
                    <div className="w-32 h-36 rounded-xl overflow-hidden bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center relative shadow-xs">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className={`w-full h-full object-contain p-1 ${uploadingSlot === 'frontImage' ? 'opacity-40' : ''}`}
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-slate-400" />
                      )}

                      {uploadingSlot === 'frontImage' && (
                        <div className="absolute inset-0 bg-white/75 flex flex-col items-center justify-center gap-1 text-[#008ecc]">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span className="text-[10px] font-bold">Uploading...</span>
                        </div>
                      )}

                      {cloudinarySaved.frontImage && uploadingSlot !== 'frontImage' && (
                        <span className="absolute bottom-1 right-1 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-xs">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Cloud
                        </span>
                      )}
                    </div>

                    {prodForm.backImage && (
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Back Photo Saved</span>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className={`inline-flex items-center gap-2 bg-[#008ecc] hover:bg-[#0077b0] text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition shadow-xs ${uploadingSlot ? 'opacity-60 pointer-events-none' : ''}`}>
                        {uploadingSlot === 'frontImage' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                        <span>{uploadingSlot === 'frontImage' ? 'Uploading Front Photo...' : 'Upload Front Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingSlot !== null}
                          onChange={(e) => handleCloudinaryUpload(e, 'frontImage')}
                          className="hidden"
                        />
                      </label>

                      <label className={`inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 px-3.5 rounded-xl cursor-pointer transition border border-slate-200 ${uploadingSlot ? 'opacity-60 pointer-events-none' : ''}`}>
                        {uploadingSlot === 'backImage' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>{uploadingSlot === 'backImage' ? 'Uploading...' : '+ Back Photo (Optional)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingSlot !== null}
                          onChange={(e) => handleCloudinaryUpload(e, 'backImage')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <span className="block text-[11px] text-slate-500">
                      ඔබ Upload කරන ඡායාරූප කෙලින්ම <strong>Cloudinary Cloud Storage</strong> වෙත ස්ථිරව save වේ.
                    </span>

                    {uploadError && (
                      <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                        හෝ සාම්පල ඡායාරූප වලින් තෝරන්න:
                      </span>
                      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                        {PRESET_MOCKUP_IMAGES.slice(0, 6).map((preset, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setProdForm(prev => ({ ...prev, frontImage: preset.url }));
                              setImagePreview(preset.url);
                              setCloudinarySaved(prev => ({ ...prev, frontImage: false }));
                            }}
                            className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                              imagePreview === preset.url ? 'border-[#008ecc] ring-2 ring-[#008ecc]/30' : 'border-slate-200 opacity-70 hover:opacity-100'
                            }`}
                            title={preset.label}
                          >
                            <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  ඇඳුම පිළිබඳ කෙටි විස්තරයක් (Description)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 240 GSM heavy French terry cotton, high quality durable print, pre-shrunk..."
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full bg-white text-slate-900 text-xs rounded-xl px-3.5 py-2 border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                />
              </div>

              {/* Submit CTA (ඇඩ්මින්ට යැවීම) */}
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>Submits with <strong>Pending Admin Approval</strong> status</span>
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsSellerModalOpen(false)}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={uploadingSlot !== null}
                    className={`flex-1 sm:flex-none bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${uploadingSlot ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {uploadingSlot ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingSlot ? 'Uploading Photo...' : 'ඇඩ්මින් අනුමැතිය සඳහා යොමු කරන්න'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* SECTION 5: MY CATALOG ITEMS */}
          {activeTab === 'catalog' && isApprovedSupplier && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
                  <span className="text-[11px] text-slate-500">මුළු ඇඳුම් ගණන (Total)</span>
                  <h4 className="text-xl font-black text-slate-900">{sellerProducts.length}</h4>
                </div>
                <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 shadow-xs">
                  <span className="text-[11px] text-emerald-700 font-bold">Approved & Live in Store</span>
                  <h4 className="text-xl font-black text-emerald-800">{approvedItems.length}</h4>
                </div>
                <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200 shadow-xs">
                  <span className="text-[11px] text-amber-800 font-bold">Pending Admin Approval</span>
                  <h4 className="text-xl font-black text-amber-800">{pendingItems.length}</h4>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                {sellerProducts.map((prod) => (
                  <div key={prod.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0">
                        <img
                          src={prod.frontImage}
                          alt={prod.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-[#008ecc] font-bold uppercase">
                            {prod.category}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-xs font-black text-slate-900">
                            Rs. {Number(prod.price).toLocaleString()}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 line-clamp-1">
                          {prod.title}
                        </h5>
                        <span className="text-[11px] text-slate-500">
                          Sizes: {prod.sizes?.join(', ')} | Stock: {prod.stock}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {prod.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Approved & Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full animate-pulse">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Pending Admin Approval</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteProduct(prod.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition cursor-pointer"
                        title="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 6: BRAND LOGO MANAGEMENT */}
          {activeTab === 'logo' && isApprovedSupplier && (
            <div className="max-w-xl mx-auto space-y-5 py-2">
              <div className="bg-[#f0f9ff] border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 flex items-start gap-3">
                <Camera className="w-5 h-5 text-[#008ecc] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#008ecc] text-sm">
                    ඔබගේ Brand / Catalog Logo එක එක් කරන්න හෝ වෙනස් කරන්න
                  </h4>
                  <p className="mt-0.5 text-slate-600 leading-relaxed">
                    මෙම Logo එක වෙබ් අඩවියේ සෑම Product Card එකකම සහ Store පිටුවේ ඔබගේ නමේ <strong>වම් පසින් (Left)</strong> කුඩාවට ප්‍රදර්ශනය වේ.
                  </p>
                </div>
              </div>

              {/* Current & Product Card Preview */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5 shadow-xs">
                <SupplierLogo
                  supplier={activeSupplier}
                  supplierId={currentUser.supplierId}
                  brandName={currentBrandName}
                  src={currentUser.logo}
                  size="xl"
                />

                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Product Card Preview (පාරිභෝගිකයන්ට පෙනෙන ආකාරය)
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-[#f8fafc] border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold text-[#008ecc]">
                    <SupplierLogo
                      supplier={activeSupplier}
                      supplierId={currentUser.supplierId}
                      brandName={currentBrandName}
                      src={currentUser.logo}
                      size="xs"
                    />
                    <span>{currentBrandName}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    නමට වම් පැත්තෙන් කුඩා Logo එක ස්වයංක්‍රීයව සෑම ඇඳුමකම ඉහළින් පෙන්වයි.
                  </p>
                </div>
              </div>

              {/* Upload via Cloudinary */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      1. දුරකථනයෙන් හෝ පරිගණකයෙන් Logo Upload කරන්න
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      PNG, JPG හෝ WebP Logo ගොනුවක් තෝරන්න (Cloudinary Cloud වෙත save වේ)
                    </p>
                  </div>

                  <label className={`inline-flex items-center justify-center gap-2 bg-[#008ecc] hover:bg-[#0077b0] text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition shadow-sm shrink-0 ${logoUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                    {logoUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{logoUploading ? 'Uploading Logo...' : 'Upload New Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={logoUploading}
                      onChange={(e) => handleLogoFileUpload(e, 'dashboard')}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Or Paste URL */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!logoUrlInput.trim()) return;
                    const targetId = currentUser.supplierId || activeSupplier?.id;
                    updateSupplierLogo(targetId, logoUrlInput.trim());
                  }}
                  className="pt-4 border-t border-slate-100 space-y-2"
                >
                  <label className="text-xs font-bold text-slate-800 block">
                    2. හෝ Image URL එකක් ඇතුළත් කරන්න (Optional URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://example.com/your-brand-logo.png"
                      value={logoUrlInput}
                      onChange={(e) => setLogoUrlInput(e.target.value)}
                      className="flex-1 bg-[#f8fafc] text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008ecc]"
                    />
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
                    >
                      Save URL
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

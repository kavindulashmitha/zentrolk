import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../utils/firebase';
import { INITIAL_SUPPLIERS, INITIAL_PRODUCTS } from '../data/mockData';

const AppContext = createContext();

const STORAGE_KEYS = {
  SUPPLIERS: 'zentro_suppliers_v3',
  PRODUCTS: 'zentro_products_v3',
  CUSTOMERS: 'zentro_customers_v3',
  ORDERS: 'zentro_orders_v3',
  CART: 'zentro_cart_v3',
  USER: 'zentro_user_v3'
};

// Sort newest records first while preserving legacy records without createdAt
function sortByNewest(items) {
  return [...items].sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tB - tA;
  });
}

export function AppProvider({ children }) {
  // Load cached initial state synchronously, then sync real-time from Firestore
  const [suppliers, setSuppliers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CART);
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : { role: 'buyer', isRegistered: false, name: 'Buyer User', email: '' };
  });

  const [dbStatus, setDbStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'

  // Navigation & Modal State
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingSupplierId, setViewingSupplierId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);
  const [sellerModalTab, setSellerModalTab] = useState('register');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerModalTab, setCustomerModalTab] = useState('login');
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderProductTarget, setOrderProductTarget] = useState(null);
  const [notification, setNotification] = useState(null);

  // Sync localStorage cache
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  // Toast notification helper
  const notify = (message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => {
      setNotification(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Generic Firestore persistence helpers
  const saveFirestoreDoc = async (collectionName, id, data) => {
    try {
      await setDoc(doc(db, collectionName, id), data);
    } catch (err) {
      console.error(`Firestore save error (${collectionName}/${id}):`, err);
    }
  };

  const patchFirestoreDoc = async (collectionName, id, patch) => {
    try {
      await updateDoc(doc(db, collectionName, id), patch);
    } catch (err) {
      console.error(`Firestore update error (${collectionName}/${id}):`, err);
    }
  };

  const removeFirestoreDoc = async (collectionName, id) => {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (err) {
      console.error(`Firestore delete error (${collectionName}/${id}):`, err);
    }
  };

  // Initialize & subscribe to Cloud Firestore collections
  useEffect(() => {
    let unsubSuppliers = () => {};
    let unsubProducts = () => {};
    let unsubCustomers = () => {};
    let unsubOrders = () => {};
    let cancelled = false;

    async function initFirestore() {
      try {
        // Seed initial brands & apparel items if Firestore is brand new
        const [supSnap, prodSnap] = await Promise.all([
          getDocs(collection(db, 'suppliers')),
          getDocs(collection(db, 'products'))
        ]);

        if (cancelled) return;

        if (supSnap.empty) {
          await Promise.all(
            INITIAL_SUPPLIERS.map((s) =>
              setDoc(doc(db, 'suppliers', s.id), {
                ...s,
                status: s.status || 'approved',
                password: s.password || 'password123',
                createdAt: s.createdAt || '2026-01-01T00:00:00Z'
              })
            )
          );
        }

        if (prodSnap.empty) {
          await Promise.all(
            INITIAL_PRODUCTS.map((p) => setDoc(doc(db, 'products', p.id), p))
          );
        }

        if (cancelled) return;

        // Subscribe to real-time updates across all devices
        unsubSuppliers = onSnapshot(
          collection(db, 'suppliers'),
          (snapshot) => {
            const list = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
            if (list.length > 0) setSuppliers(sortByNewest(list));
            setDbStatus('connected');
          },
          (err) => {
            console.error('Suppliers snapshot error:', err);
            setDbStatus('offline');
          }
        );

        unsubProducts = onSnapshot(
          collection(db, 'products'),
          (snapshot) => {
            const list = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
            if (list.length > 0) setProducts(sortByNewest(list));
          },
          (err) => console.error('Products snapshot error:', err)
        );

        unsubCustomers = onSnapshot(
          collection(db, 'customers'),
          (snapshot) => {
            const list = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
            setCustomers(sortByNewest(list));
          },
          (err) => console.error('Customers snapshot error:', err)
        );

        unsubOrders = onSnapshot(
          collection(db, 'orders'),
          (snapshot) => {
            const list = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
            setOrders(sortByNewest(list));
          },
          (err) => console.error('Orders snapshot error:', err)
        );
      } catch (err) {
        console.error('Firestore initialization error:', err);
        if (!cancelled) setDbStatus('offline');
      }
    }

    initFirestore();

    return () => {
      cancelled = true;
      unsubSuppliers();
      unsubProducts();
      unsubCustomers();
      unsubOrders();
    };
  }, []);

  // Keep active seller/customer status in sync if updated in Firestore (e.g. Admin approves supplier)
  useEffect(() => {
    if (currentUser?.role === 'seller' && currentUser.supplierId) {
      const matched = suppliers.find(s => s.id === currentUser.supplierId);
      if (matched && matched.status && matched.status !== currentUser.supplierStatus) {
        setCurrentUser(prev => ({
          ...prev,
          supplierStatus: matched.status
        }));
      }
    }
  }, [suppliers, currentUser?.role, currentUser?.supplierId, currentUser?.supplierStatus]);

  // Supplier Actions (Persisted in Firestore 'suppliers')
  const registerSupplier = (supplierData) => {
    const newId = 'sup-' + Date.now();
    const newSupplier = {
      id: newId,
      name: supplierData.brandName + ' Official',
      brandName: supplierData.brandName,
      ownerName: supplierData.ownerName,
      phone: supplierData.phone,
      address: supplierData.address,
      city: supplierData.city || supplierData.address || 'Colombo, Sri Lanka',
      password: supplierData.password || '123456',
      status: 'pending',
      logo: supplierData.logo || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300&auto=format&fit=crop&q=80',
      banner: supplierData.banner || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80',
      rating: 5.0,
      reviewsCount: 0,
      verified: false,
      description: supplierData.description || `${supplierData.brandName} official apparel collection.`,
      joinedDate: new Date().toLocaleDateString('en-LK'),
      createdAt: new Date().toISOString(),
    };

    setSuppliers(prev => [newSupplier, ...prev]);
    saveFirestoreDoc('suppliers', newId, newSupplier);

    setCurrentUser({
      role: 'seller',
      name: supplierData.ownerName,
      supplierId: newId,
      brandName: supplierData.brandName,
      phone: supplierData.phone,
      logo: newSupplier.logo,
      supplierStatus: 'pending',
    });

    notify(`අයදුම්පත Firebase Database වෙත යොමු විය! Admin approve කරන තෙක් ඇඳුම් ඇතුළත් කළ නොහැක.`, 'info');
    return newSupplier;
  };

  const updateSupplierLogo = (supplierId, logoUrl) => {
    const cleanLogo = (logoUrl || '').trim();
    if (!supplierId || !cleanLogo) return;

    const target = suppliers.find(s => s.id === supplierId);
    setSuppliers(prev =>
      prev.map(s => s.id === supplierId ? { ...s, logo: cleanLogo } : s)
    );

    if (target) {
      saveFirestoreDoc('suppliers', supplierId, { ...target, logo: cleanLogo });
    } else {
      patchFirestoreDoc('suppliers', supplierId, { logo: cleanLogo });
    }

    setCurrentUser(prev => {
      if (prev.role === 'seller' && prev.supplierId === supplierId) {
        return { ...prev, logo: cleanLogo };
      }
      return prev;
    });

    notify('Brand Logo එක සාර්ථකව update කරන ලදී!', 'success');
  };

  const approveSupplier = (supplierId) => {
    setSuppliers(prev =>
      prev.map(s => s.id === supplierId ? { ...s, status: 'approved', verified: true } : s)
    );
    patchFirestoreDoc('suppliers', supplierId, { status: 'approved', verified: true });

    setCurrentUser(prev => {
      if (prev.supplierId === supplierId) {
        return { ...prev, supplierStatus: 'approved' };
      }
      return prev;
    });

    const sup = suppliers.find(s => s.id === supplierId);
    notify(`සැපයුම්කරු "${sup?.brandName || supplierId}" අනුමත කරන ලදී! Catalog ගිණුම සක්‍රිය විය.`, 'success');
  };

  const rejectSupplier = (supplierId, reason = 'Registration details did not meet requirements') => {
    setSuppliers(prev =>
      prev.map(s => s.id === supplierId ? { ...s, status: 'rejected', rejectionReason: reason } : s)
    );
    patchFirestoreDoc('suppliers', supplierId, { status: 'rejected', rejectionReason: reason });
    notify(`Supplier registration rejected.`, 'info');
  };

  const loginSupplierAccount = (catalogOrPhone, password) => {
    const cleanQuery = (catalogOrPhone || '').trim().toLowerCase();
    const sup = suppliers.find(s =>
      (s.brandName.toLowerCase() === cleanQuery || (s.phone || '').replace(/\s+/g, '') === cleanQuery.replace(/\s+/g, ''))
    );

    if (!sup) {
      notify('මෙම නමින් හෝ WhatsApp අංකයෙන් Catalog ගිණුමක් හමු නොවීය.', 'error');
      return false;
    }

    if (sup.password && sup.password !== password) {
      notify('මුරපදය (Password) වැරදියි. නැවත උත්සාහ කරන්න.', 'error');
      return false;
    }

    const effectiveStatus = sup.status || 'approved';
    const isApproved = effectiveStatus === 'approved';
    setCurrentUser({
      role: 'seller',
      name: sup.ownerName,
      supplierId: sup.id,
      brandName: sup.brandName,
      phone: sup.phone,
      logo: sup.logo,
      supplierStatus: effectiveStatus,
    });

    if (isApproved) {
      notify(`"${sup.brandName}" Catalog ගිණුමට සාර්ථකව Login විය! දැන් ඔබට ඇඳුම් දැමිය හැක.`, 'success');
    } else {
      notify(`"${sup.brandName}" Catalog ගිණුම තවමත් Admin අනුමැතිය ලැබෙන තෙක් Pending පවතී.`, 'info');
    }
    return true;
  };

  // Customer Actions (Persisted in Firestore 'customers')
  const registerCustomer = (customerData) => {
    const cleanEmail = (customerData.email || '').trim().toLowerCase();
    const existing = customers.find(c => (c.email || '').toLowerCase() === cleanEmail);

    if (existing) {
      const updated = {
        ...existing,
        name: customerData.name || customerData.customerName || existing.name,
        phone: customerData.phone || existing.phone,
        address: customerData.address || existing.address,
        city: customerData.city || existing.city,
        password: customerData.password || existing.password,
        isEmailVerified: customerData.isEmailVerified ?? existing.isEmailVerified,
      };
      setCustomers(prev => prev.map(c => c.id === existing.id ? updated : c));
      patchFirestoreDoc('customers', existing.id, updated);

      setCurrentUser({
        role: 'buyer',
        isRegistered: true,
        customerId: existing.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: updated.address,
        city: updated.city,
      });
      return updated;
    }

    const newId = 'cust-' + Date.now();
    const newCustomer = {
      id: newId,
      name: customerData.name || customerData.customerName || 'Customer',
      email: cleanEmail,
      phone: customerData.phone || '',
      address: customerData.address || '',
      city: customerData.city || 'Colombo',
      password: customerData.password || '',
      isEmailVerified: Boolean(customerData.isEmailVerified),
      createdAt: new Date().toISOString(),
    };

    setCustomers(prev => [newCustomer, ...prev]);
    saveFirestoreDoc('customers', newId, newCustomer);

    setCurrentUser({
      role: 'buyer',
      isRegistered: true,
      customerId: newId,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      address: newCustomer.address,
      city: newCustomer.city,
    });

    notify(`පාරිභෝගික ගිණුම (${newCustomer.name}) සාර්ථකව සුරැකුණි!`, 'success');
    return newCustomer;
  };

  const loginCustomerAccount = (email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cust = customers.find(c => (c.email || '').toLowerCase() === cleanEmail);

    if (!cust) {
      return { ok: false, error: 'මෙම ඊමේල් ලිපිනයෙන් ලියාපදිංචි වූ පාරිභෝගික ගිණුමක් හමු නොවීය.' };
    }

    if (cust.password && cust.password !== password) {
      return { ok: false, error: 'මුරපදය (Password) වැරදියි. කරුණාකර නැවත පරීක්ෂා කරන්න.' };
    }

    setCurrentUser({
      role: 'buyer',
      isRegistered: true,
      customerId: cust.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      address: cust.address,
      city: cust.city,
    });

    notify(`ආයුබෝවන් ${cust.name}! ඔබගේ ගිණුමට සාර්ථකව Login විය.`, 'success');
    return { ok: true, customer: cust };
  };

  const logoutCustomer = () => {
    setCurrentUser({ role: 'buyer', isRegistered: false, name: 'Buyer User', email: '' });
    notify('Logged out from customer account.');
  };

  // Product Actions (Persisted in Firestore 'products')
  const addProduct = (productData) => {
    const newProduct = {
      id: 'prod-' + Date.now(),
      supplierId: productData.supplierId || (currentUser.role === 'seller' ? currentUser.supplierId : 'sup-1'),
      brandName: productData.brandName || (currentUser.brandName || 'Aveensa'),
      title: productData.title,
      category: productData.category || 'Men',
      price: Number(productData.price),
      originalPrice: productData.originalPrice ? Number(productData.originalPrice) : Math.round(Number(productData.price) * 1.2),
      discountPercentage: productData.originalPrice ? Math.round(((Number(productData.originalPrice) - Number(productData.price)) / Number(productData.originalPrice)) * 100) : 15,
      frontImage: productData.frontImage || 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80',
      backImage: productData.backImage || productData.frontImage || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80',
      description: productData.description || 'High quality custom fabric clothing.',
      sizes: productData.sizes && productData.sizes.length > 0 ? productData.sizes : ['S', 'M', 'L', 'XL'],
      colors: productData.colors && productData.colors.length > 0 ? productData.colors : ['Standard'],
      stock: Number(productData.stock) || 20,
      status: 'pending',
      isFeatured: false,
      rating: 5.0,
      reviewsCount: 0,
      soldCount: 0,
      reviews: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    setProducts(prev => [newProduct, ...prev]);
    saveFirestoreDoc('products', newProduct.id, newProduct);
    notify(`Item "${newProduct.title}" submitted! It is now pending Admin approval before appearing publicly.`, 'info');
    return newProduct;
  };

  const approveProduct = (productId) => {
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, status: 'approved' } : p)
    );
    patchFirestoreDoc('products', productId, { status: 'approved' });
    const prod = products.find(p => p.id === productId);
    notify(`Approved product: "${prod?.title || productId}". It is now live in the marketplace!`, 'success');
  };

  const rejectProduct = (productId, reason = 'Did not meet quality standards') => {
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, status: 'rejected', rejectionReason: reason } : p)
    );
    patchFirestoreDoc('products', productId, { status: 'rejected', rejectionReason: reason });
    notify(`Product rejected: "${reason}"`, 'info');
  };

  const deleteProduct = (productId) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    removeFirestoreDoc('products', productId);
    notify('Product removed successfully.', 'info');
  };

  const addProductReview = (productId, review) => {
    const prod = products.find(p => p.id === productId);
    const updatedReviews = [review, ...(prod?.reviews || [])];
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, reviews: updatedReviews } : p)
    );
    patchFirestoreDoc('products', productId, { reviews: updatedReviews });
  };

  const addProductComment = (productId, comment, baseComments = []) => {
    const prod = products.find(p => p.id === productId);
    const existing = prod?.comments && prod.comments.length > 0 ? prod.comments : baseComments;
    const updatedComments = [comment, ...existing];
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, comments: updatedComments } : p)
    );
    patchFirestoreDoc('products', productId, { comments: updatedComments });
  };

  const addProductCommentReply = (productId, commentId, reply, baseComments = []) => {
    const prod = products.find(p => p.id === productId);
    const existing = prod?.comments && prod.comments.length > 0 ? prod.comments : baseComments;
    const updatedComments = existing.map(c =>
      c.id === commentId
        ? { ...c, replies: [...(c.replies || []), reply] }
        : c
    );
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, comments: updatedComments } : p)
    );
    patchFirestoreDoc('products', productId, { comments: updatedComments });
  };

  // Cart Actions
  const addToCart = (product, selectedSize, selectedColor, quantity = 1) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item =>
        item.id === product.id && item.selectedSize === selectedSize && item.selectedColor === selectedColor
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, {
          ...product,
          cartItemId: `${product.id}-${selectedSize}-${selectedColor}`,
          selectedSize: selectedSize || product.sizes[0] || 'Standard',
          selectedColor: selectedColor || (product.colors ? product.colors[0] : 'Standard'),
          quantity
        }];
      }
    });

    notify(`Added "${product.title}" to cart!`);
  };

  const removeFromCart = (cartItemId) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateCartQty = (cartItemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item));
  };

  const clearCart = () => setCart([]);

  // Checkout Order (Persisted in Firestore 'orders')
  const placeOrder = (orderData) => {
    const newOrder = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      ...orderData,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };

    setOrders(prev => [newOrder, ...prev]);
    saveFirestoreDoc('orders', newOrder.id, newOrder);
    clearCart();
    notify(`Order #${newOrder.id} placed & saved to Database!`, 'success');
    return newOrder;
  };

  // Reset demo data
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.SUPPLIERS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setSuppliers(INITIAL_SUPPLIERS);
    setProducts(INITIAL_PRODUCTS);
    setCustomers([]);
    setOrders([]);
    setCart([]);
    setCurrentUser({ role: 'buyer', isRegistered: false, name: 'Buyer User', email: '' });
    setViewingSupplierId(null);
    notify('Demo data reset to default state.');
  };

  // Switch role convenience (admin elevation requires password login via /admin)
  const switchRole = (role, supplierId = 'sup-1') => {
    if (role === 'seller') {
      const targetId = supplierId || currentUser.supplierId;
      const sup = suppliers.find(s => s.id === targetId) || suppliers[0];
      setCurrentUser({
        role: 'seller',
        name: sup ? sup.ownerName : 'Aveensa Owner',
        email: sup ? sup.email : 'aveensa@zentro.lk',
        supplierId: sup ? sup.id : 'sup-1',
        brandName: sup ? sup.brandName : 'Aveensa',
        supplierStatus: sup ? (sup.status || 'approved') : 'approved',
      });
      setIsSellerModalOpen(true);
      notify(`Switched to Seller Role: Managing "${sup ? sup.brandName : 'Aveensa'}"`);
    } else {
      setCurrentUser({ role: 'buyer', isRegistered: false, name: 'Buyer User', email: '' });
      notify('Switched to Buyer Mode.');
    }
  };

  // Pending counts
  const pendingCount = products.filter(p => p.status === 'pending').length;
  const pendingSuppliersCount = suppliers.filter(s => s.status === 'pending').length;

  return (
    <AppContext.Provider
      value={{
        suppliers,
        setSuppliers,
        products,
        setProducts,
        customers,
        orders,
        cart,
        currentUser,
        setCurrentUser,
        dbStatus,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        viewingSupplierId,
        setViewingSupplierId,
        selectedProduct,
        setSelectedProduct,
        isCartOpen,
        setIsCartOpen,
        isSellerModalOpen,
        setIsSellerModalOpen,
        sellerModalTab,
        setSellerModalTab,
        isCustomerModalOpen,
        setIsCustomerModalOpen,
        customerModalTab,
        setCustomerModalTab,
        isAdminModalOpen,
        setIsAdminModalOpen,
        isOrderModalOpen,
        setIsOrderModalOpen,
        orderProductTarget,
        setOrderProductTarget,
        notification,
        notify,
        registerSupplier,
        updateSupplierLogo,
        approveSupplier,
        rejectSupplier,
        loginSupplierAccount,
        registerCustomer,
        loginCustomerAccount,
        logoutCustomer,
        addProduct,
        approveProduct,
        rejectProduct,
        deleteProduct,
        addProductReview,
        addProductComment,
        addProductCommentReply,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        placeOrder,
        resetDemoData,
        switchRole,
        pendingCount,
        pendingSuppliersCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

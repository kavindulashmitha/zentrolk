import React from 'react';
import { useApp } from '../context/AppContext';
import SupplierLogo from './SupplierLogo';
import {
  X,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQty,
    setIsOrderModalOpen,
    setOrderProductTarget
  } = useApp();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0);

  const handleProceedToCheckout = () => {
    setOrderProductTarget(null); // checkout entire cart
    setIsCartOpen(false);
    setIsOrderModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#13131a] border-l border-white/10 shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#191924]">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white font-serif">
                Shopping Cart ({cart.length})
              </h3>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-20 text-slate-400 space-y-3">
                <ShoppingCart className="w-12 h-12 mx-auto text-slate-600" />
                <p className="text-sm">Your shopping cart is empty.</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-xs text-amber-400 font-bold hover:underline"
                >
                  Explore Marketplace Collections
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-[#181822] p-3 rounded-2xl border border-white/10 flex items-center gap-3 relative"
                >
                  <img
                    src={item.frontImage}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover bg-black border border-white/10 shrink-0"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'; }}
                  />

                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-amber-400 font-semibold inline-flex items-center gap-1 uppercase">
                      <SupplierLogo supplierId={item.supplierId} brandName={item.brandName} size="xs" />
                      <span className="truncate">{item.brandName}</span>
                    </span>
                    <h5 className="text-xs font-bold text-white truncate">
                      {item.title}
                    </h5>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Size: <span className="text-white font-semibold">{item.selectedSize}</span> | Color: {item.selectedColor}
                    </div>
                    <div className="text-xs font-black text-amber-400 mt-1">
                      Rs. {Number(item.price).toLocaleString()}
                    </div>
                  </div>

                  {/* Quantity and Delete */}
                  <div className="flex flex-col items-end justify-between self-stretch">
                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-slate-500 hover:text-red-400 transition p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center border border-white/10 rounded-lg bg-black/40 text-xs">
                      <button
                        onClick={() => updateCartQty(item.cartItemId, item.quantity - 1)}
                        className="px-2 py-0.5 text-slate-400 hover:text-white"
                      >
                        -
                      </button>
                      <span className="px-2 font-bold text-amber-300">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.cartItemId, item.quantity + 1)}
                        className="px-2 py-0.5 text-slate-400 hover:text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Subtotal and Checkout */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-white/10 bg-[#161620] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Subtotal:</span>
                <span className="text-lg font-black text-amber-400">
                  Rs. {subtotal.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Delivery and taxes calculated at checkout. Island-wide COD available.
              </p>
              <button
                onClick={handleProceedToCheckout}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs py-3 rounded-xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Mail, MapPin, Store, ShieldCheck, Truck, ShoppingBag } from 'lucide-react';

export default function Footer() {
  const { setIsSellerModalOpen, setSellerModalTab, setActiveCategory } = useApp();

  return (
    <footer className="bg-[#008ecc] text-white mt-12 sm:mt-16">
      {/* Main Footer Container matching MegaMart reference image! */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand & Contact Info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white p-0.5 overflow-hidden shadow-sm flex items-center justify-center">
                <img src="/assets/zentrolanka-logo.jpg" alt="Zentro Lanka.lk" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-white font-sans">
                  Zentro Lanka<span className="text-sky-200">.lk</span>
                </span>
                <span className="block text-[10px] text-sky-100 uppercase tracking-widest font-semibold">
                  Wear Your Style
                </span>
              </div>
            </div>

            <p className="text-xs text-sky-100 max-w-sm leading-relaxed">
              Sri Lanka's leading direct apparel marketplace connecting local clothing manufacturers, fabric innovators, and fashion lovers in one unified shopping destination.
            </p>

            <div className="space-y-1.5 text-xs text-sky-100 pt-2">
              <div className="font-bold text-white uppercase text-[11px] tracking-wider mb-1">
                Contact Us
              </div>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-white" />
                <a
                  href="https://wa.me/94768521424"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline transition"
                >
                  WhatsApp: +94 76 852 1424
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-white" />
                <a href="tel:+94768521424" className="hover:text-white hover:underline transition">
                  Call Us: +94 76 852 1424
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-white" />
                <a href="mailto:zentrolanka36@gmail.com" className="hover:text-white hover:underline transition">
                  zentrolanka36@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Most Popular Categories */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-sky-400/40 pb-2">
              Popular Categories
            </h4>
            <ul className="space-y-2 text-xs text-sky-100">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveCategory('Men')}
                  className="hover:text-white hover:underline transition"
                >
                  Men's Streetwear & Tees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveCategory('Women')}
                  className="hover:text-white hover:underline transition"
                >
                  Women's Dresses & Casuals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveCategory('Children / Kids')}
                  className="hover:text-white hover:underline transition"
                >
                  Children & Kids Wear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="hover:text-white hover:underline transition"
                >
                  All Factory Garments
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Services & Seller Portal */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-sky-400/40 pb-2">
              For Garment Suppliers & Sellers
            </h4>
            <ul className="space-y-2 text-xs text-sky-100">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setSellerModalTab('register');
                    setIsSellerModalOpen(true);
                  }}
                  className="text-white font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Register Your Brand / Supplier Store</span>
                </button>
              </li>
              <li>
                <span className="text-sky-200">
                  100% Island-wide Cash on Delivery (COD) Enabled
                </span>
              </li>
              <li>
                <span className="text-sky-200">
                  Vetted Sri Lankan Manufacturing Quality
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright matching reference image */}
        <div className="mt-12 pt-6 border-t border-sky-400/30 flex flex-col sm:flex-row items-center justify-between text-xs text-sky-200 gap-2 text-center sm:text-left">
          <p>© 2026 ZentroLanka.lk. All rights reserved.</p>
          <p>
            Design by :{' '}
            <a
              href="https://www.kledits.lk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white font-semibold hover:underline transition"
            >
              www.kledits.lk
            </a>
          </p>
          <p>Sri Lanka's Premier Multi-Vendor Apparel Platform</p>
        </div>
      </div>
    </footer>
  );
}

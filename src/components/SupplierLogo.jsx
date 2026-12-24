import React, { useState, useEffect } from 'react';
import { Store } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SIZE_CLASSES = {
  xs: 'w-4 h-4 rounded-full',
  sm: 'w-5 h-5 rounded-full',
  md: 'w-7 h-7 rounded-lg',
  lg: 'w-10 h-10 rounded-xl',
  xl: 'w-14 h-14 rounded-2xl',
};

/**
 * Renders a supplier's brand logo with live lookup and graceful fallback icon.
 */
export default function SupplierLogo({
  supplier,
  supplierId,
  brandName,
  src,
  size = 'xs',
  className = '',
}) {
  const { suppliers } = useApp();
  const [imgError, setImgError] = useState(false);

  const matchedSupplier =
    supplier ||
    suppliers.find(
      (s) =>
        (supplierId && s.id === supplierId) ||
        (brandName && (s.brandName || '').toLowerCase() === brandName.toLowerCase())
    );

  const logoUrl = src || matchedSupplier?.logo || '';
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.xs;

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  if (!logoUrl || imgError) {
    return (
      <span
        className={`${sizeCls} bg-sky-100 text-[#008ecc] border border-sky-200 inline-flex items-center justify-center shrink-0 ${className}`}
      >
        <Store className={size === 'xs' ? 'w-2.5 h-2.5' : size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      </span>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={matchedSupplier?.brandName || brandName || 'Supplier Logo'}
      onError={() => setImgError(true)}
      className={`${sizeCls} object-cover border border-slate-200 bg-white shrink-0 ${className}`}
    />
  );
}

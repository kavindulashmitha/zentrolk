export const OWNER_WHATSAPP_NUMBER = '94768521424';

/**
 * Normalizes a Sri Lankan phone number to international WhatsApp digits (e.g. 94771234567).
 */
export function formatWhatsAppNumber(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `94${digits.slice(1)}`;
  if (digits.length === 9) return `94${digits}`;
  return digits;
}

/**
 * Builds a pre-filled wa.me link notifying the platform owner of a new supplier registration.
 */
export function buildOwnerWhatsAppUrl(supData = {}) {
  const message = [
    'ZentroLanka.lk - New Supplier Registration Request',
    '',
    `Applicant Name: ${supData.ownerName || '-'}`,
    `Catalog / Brand Name: ${supData.brandName || '-'}`,
    `Address / City: ${supData.address || supData.city || '-'}`,
    `Supplier WhatsApp: ${supData.phone || '-'}`,
    `Request ID: ${supData.id || '-'}`,
    '',
    'Please review and approve this supplier in the Admin Portal (/admin).'
  ].join('\n');

  return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Groups ordered items by supplier and resolves each supplier's WhatsApp contact info.
 */
export function groupOrderItemsBySupplier(items = [], suppliers = []) {
  const groupsMap = new Map();

  for (const item of items) {
    const matchedSupplier = suppliers.find(
      s =>
        (item.supplierId && s.id === item.supplierId) ||
        (s.brandName || '').toLowerCase() === (item.brandName || '').toLowerCase()
    );

    const key = matchedSupplier?.id || item.supplierId || item.brandName || 'unknown';
    if (!groupsMap.has(key)) {
      const rawPhone = matchedSupplier?.phone || '';
      groupsMap.set(key, {
        supplierId: matchedSupplier?.id || item.supplierId || key,
        brandName: matchedSupplier?.brandName || item.brandName || 'Supplier',
        rawPhone,
        waNumber: formatWhatsAppNumber(rawPhone),
        items: [],
        subtotal: 0,
      });
    }

    const group = groupsMap.get(key);
    group.items.push(item);
    group.subtotal += Number(item.price || 0) * Number(item.quantity || 1);
  }

  return Array.from(groupsMap.values());
}

/**
 * Builds a pre-filled wa.me link sending confirmed order details directly to the supplier's WhatsApp.
 */
export function buildSupplierOrderWhatsAppUrl(supplierGroup, order) {
  if (!supplierGroup?.waNumber) return '';

  const itemLines = supplierGroup.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.title} | Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity} | Rs. ${(Number(item.price) * item.quantity).toLocaleString()}`
  );

  const message = [
    `ZentroLanka.lk - New Customer Order (${order.id})`,
    `Brand Store: ${supplierGroup.brandName}`,
    '',
    'Ordered Items:',
    ...itemLines,
    '',
    `Items Total: Rs. ${supplierGroup.subtotal.toLocaleString()}`,
    `Order Grand Total (incl. delivery): Rs. ${Number(order.total || supplierGroup.subtotal).toLocaleString()}`,
    `Payment Method: ${order.paymentMethod || 'COD'}`,
    '',
    'Customer Details:',
    `Name: ${order.customerName}`,
    `Phone / WhatsApp: ${order.phone}`,
    `Verified Email: ${order.verifiedEmail || order.email}`,
    `Address: ${order.address}, ${order.city}`,
  ].join('\n');

  return `https://wa.me/${supplierGroup.waNumber}?text=${encodeURIComponent(message)}`;
}

// Must match backend/config/pricing.js (server recalculates the final bill anyway)
export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 499;
export const GST_PERCENT = 5;

export const calculateBill = (subtotal) => {
  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const tax = Math.round((subtotal * GST_PERCENT) / 100);
  return { subtotal, deliveryFee, tax, total: subtotal + deliveryFee + tax };
};

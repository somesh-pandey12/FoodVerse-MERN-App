// Single source of truth for bill calculation (frontend/src/utils/pricing.js mirrors this).
export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 499;
export const GST_PERCENT = 5;

export const calculateBill = (subtotal) => {
    const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    const tax = Math.round((subtotal * GST_PERCENT) / 100);
    const total = subtotal + deliveryFee + tax;
    return { subtotal, deliveryFee, tax, total };
};

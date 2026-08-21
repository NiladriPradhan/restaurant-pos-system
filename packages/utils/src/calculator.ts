export function calculateTax(subtotal: number, taxPercent: number): number {
  return Number(((subtotal * taxPercent) / 100).toFixed(2));
}

export function calculateDiscount(subtotal: number, discountPercent: number): number {
  return Number(((subtotal * discountPercent) / 100).toFixed(2));
}

export function calculateOrderTotal(
  subtotal: number,
  taxPercent: number,
  discountPercent = 0,
): number {
  const discount = calculateDiscount(subtotal, discountPercent);
  const taxable = subtotal - discount;
  const tax = calculateTax(taxable, taxPercent);
  return Number((taxable + tax).toFixed(2));
}

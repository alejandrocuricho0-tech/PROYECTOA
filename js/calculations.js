const AMOUNT_FIELDS = [
  "productPrice",
  "discount",
  "shippingCharged",
  "productCost",
  "packagingCost",
  "deliveryCost",
  "commissionFixed",
  "otherCosts"
];

/**
 * Calculates the estimated contribution of one order.
 * The percentage payment fee is applied to the full amount collected:
 * discounted product subtotal + shipping charged to the customer.
 *
 * This is not net accounting profit: fixed overhead, taxes, returns and
 * costs not entered by the user are intentionally excluded.
 */
export function calculateOrder(input) {
  if (!input || typeof input !== "object") {
    throw new TypeError("Ingresa los datos del pedido.");
  }

  const values = {};
  for (const field of AMOUNT_FIELDS) {
    const value = Number(input[field] ?? 0);
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError("Los importes deben ser números válidos y no negativos.");
    }
    values[field] = value;
  }

  const commissionRate = Number(input.commissionRate ?? 0);
  if (!Number.isFinite(commissionRate) || commissionRate < 0 || commissionRate > 100) {
    throw new RangeError("La comisión porcentual debe estar entre 0 y 100.");
  }

  if (values.discount > values.productPrice) {
    throw new RangeError("El descuento no puede superar el precio de los productos.");
  }

  const productsAfterDiscount = values.productPrice - values.discount;
  const totalCollected = productsAfterDiscount + values.shippingCharged;
  const percentageCommission = totalCollected * commissionRate / 100;
  const totalCommission = percentageCommission + values.commissionFixed;

  const directCosts =
    values.productCost +
    values.packagingCost +
    values.deliveryCost +
    values.otherCosts;

  const totalCosts = directCosts + totalCommission;
  const estimatedProfit = totalCollected - totalCosts;
  const marginPercent = totalCollected > 0
    ? (estimatedProfit / totalCollected) * 100
    : null;

  return {
    productsAfterDiscount,
    totalCollected,
    percentageCommission,
    totalCommission,
    directCosts,
    totalCosts,
    estimatedProfit,
    marginPercent
  };
}

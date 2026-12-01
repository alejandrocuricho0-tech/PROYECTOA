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

const MAX_AMOUNT = 1_000_000_000_000;

/**
 * Calculates the estimated contribution of one order.
 * The percentage payment fee is applied to the collected amount:
 * discounted products + shipping charged to the customer.
 *
 * Excludes fixed overhead, taxes, returns and costs not entered by the user.
 */
export function calculateOrder(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Ingresa los datos del pedido.");
  }

  const values = {};
  for (const field of AMOUNT_FIELDS) {
    const value = Number(input[field] ?? 0);
    if (!Number.isFinite(value) || value < 0 || value > MAX_AMOUNT) {
      throw new RangeError("Los importes deben ser números válidos entre 0 y 1.000.000.000.000.");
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
  const commissionBase = input.commissionBase ?? "totalCollected";
  if (!["totalCollected", "productsAfterDiscount"].includes(commissionBase)) {
    throw new RangeError("Selecciona una base válida para la comisión.");
  }
  const commissionableAmount = commissionBase === "productsAfterDiscount"
    ? productsAfterDiscount
    : totalCollected;
  const percentageCommission = commissionableAmount * commissionRate / 100;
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

  const outputs = [productsAfterDiscount, totalCollected, percentageCommission, totalCommission, directCosts, totalCosts, estimatedProfit];
  if (outputs.some((value) => !Number.isFinite(value) || Math.abs(value) > MAX_AMOUNT)) {
    throw new RangeError("Los valores combinados superan el límite de 1.000.000.000.000 que puede calcular la herramienta.");
  }

  return {
    productsAfterDiscount,
    totalCollected,
    commissionBase,
    commissionableAmount,
    percentageCommission,
    totalCommission,
    directCosts,
    totalCosts,
    estimatedProfit,
    marginPercent
  };
}

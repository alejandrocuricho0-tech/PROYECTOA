import test from "node:test";
import assert from "node:assert/strict";
import { calculateOrder } from "../js/calculations.js";

const closeTo = (actual, expected) => {
  assert.ok(Math.abs(actual - expected) < 1e-9, "Esperado " + expected + ", recibido " + actual);
};

test("calcula el ejemplo base: utilidad de 11.10 y margen de 37%", () => {
  const result = calculateOrder({
    productPrice: 30,
    discount: 0,
    shippingCharged: 0,
    productCost: 15,
    packagingCost: 1,
    deliveryCost: 2,
    commissionRate: 3,
    commissionFixed: 0,
    otherCosts: 0
  });
  closeTo(result.totalCollected, 30);
  closeTo(result.percentageCommission, 0.9);
  closeTo(result.totalCosts, 18.9);
  closeTo(result.estimatedProfit, 11.1);
  closeTo(result.marginPercent, 37);
});

test("aplica el descuento antes de calcular la comisión porcentual", () => {
  const result = calculateOrder({
    productPrice: 50,
    discount: 10,
    shippingCharged: 0,
    productCost: 20,
    commissionRate: 5
  });
  closeTo(result.totalCollected, 40);
  closeTo(result.percentageCommission, 2);
  closeTo(result.estimatedProfit, 18);
});

test("suma el envío cobrado al ingreso y resta el costo real de entrega", () => {
  const result = calculateOrder({
    productPrice: 25,
    shippingCharged: 3,
    productCost: 10,
    deliveryCost: 5,
    commissionRate: 0
  });
  closeTo(result.totalCollected, 28);
  closeTo(result.estimatedProfit, 13);
});

test("incluye comisión fija además de la porcentual", () => {
  const result = calculateOrder({
    productPrice: 100,
    productCost: 50,
    commissionRate: 2,
    commissionFixed: 0.35
  });
  closeTo(result.totalCommission, 2.35);
  closeTo(result.estimatedProfit, 47.65);
});

test("devuelve margen null cuando no se cobra nada", () => {
  const result = calculateOrder({});
  closeTo(result.estimatedProfit, 0);
  assert.equal(result.marginPercent, null);
});

test("rechaza un descuento mayor al precio de los productos", () => {
  assert.throws(
    () => calculateOrder({ productPrice: 10, discount: 10.01 }),
    /descuento no puede superar/
  );
});

test("rechaza importes negativos", () => {
  assert.throws(
    () => calculateOrder({ productPrice: 10, productCost: -1 }),
    /números válidos/
  );
});

test("rechaza una comisión porcentual mayor al 100%", () => {
  assert.throws(
    () => calculateOrder({ productPrice: 10, commissionRate: 100.01 }),
    /entre 0 y 100/
  );
});

test("identifica un pedido con pérdida sin ocultar el resultado negativo", () => {
  const result = calculateOrder({
    productPrice: 10,
    productCost: 12,
    commissionRate: 0
  });
  closeTo(result.estimatedProfit, -2);
  closeTo(result.marginPercent, -20);
});

test("rechaza importes que superan el límite admitido", () => {
  assert.throws(
    () => calculateOrder({ productPrice: 1e20 }),
    /1.000.000.000.000/
  );
});

test("rechaza valores combinados que desbordan la capacidad numérica", () => {
  assert.throws(
    () => calculateOrder({
      productPrice: 1_000_000_000_000,
      shippingCharged: 1_000_000_000_000,
      productCost: 1_000_000_000_000,
      packagingCost: 1_000_000_000_000,
      deliveryCost: 1_000_000_000_000,
      otherCosts: 1_000_000_000_000,
      commissionFixed: 1_000_000_000_000,
      commissionRate: 100
    }),
    /superan el límite de 1.000.000.000.000/
  );
});

test("permite calcular comisión solo sobre productos, excluyendo el envío", () => {
  const result = calculateOrder({
    productPrice: 30,
    shippingCharged: 5,
    productCost: 15,
    commissionRate: 10,
    commissionBase: "productsAfterDiscount"
  });
  closeTo(result.commissionableAmount, 30);
  closeTo(result.percentageCommission, 3);
  closeTo(result.totalCollected, 35);
  closeTo(result.estimatedProfit, 17);
});

test("rechaza una base de comisión desconocida", () => {
  assert.throws(
    () => calculateOrder({ productPrice: 20, commissionBase: "unknown" }),
    /base válida/
  );
});

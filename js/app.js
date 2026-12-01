import { calculateOrder } from "./calculations.js";

const form = document.querySelector("#calculator-form");
const errorBox = document.querySelector("#form-error");
const currencySelect = document.querySelector("#currency");
const copyStatus = document.querySelector("#copy-status");

const fields = {
  productPrice: "product-price",
  discount: "discount",
  shippingCharged: "shipping-charged",
  productCost: "product-cost",
  packagingCost: "packaging-cost",
  deliveryCost: "delivery-cost",
  commissionRate: "commission-rate",
  commissionFixed: "commission-fixed",
  otherCosts: "other-costs"
};

const outputIds = [
  "metric-profit",
  "metric-margin",
  "metric-collected",
  "metric-costs",
  "detail-products",
  "detail-shipping-in",
  "detail-collected",
  "detail-product-cost",
  "detail-packaging",
  "detail-delivery",
  "detail-commission",
  "detail-other",
  "detail-profit"
];

let latestSummary = "";

function readNumber(id) {
  const element = document.getElementById(id);
  const raw = element.value.trim();
  if (raw === "") return 0;
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    throw new RangeError("Revisa los valores ingresados.");
  }
  if (value < 0) {
    throw new RangeError("No ingreses valores negativos.");
  }
  return value;
}

function readInputs() {
  const values = {};
  for (const [key, id] of Object.entries(fields)) {
    values[key] = readNumber(id);
  }
  return values;
}

function formatMoney(value) {
  const currency = currencySelect.value;
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function formatPercent(value) {
  if (value === null) return "—";
  return new Intl.NumberFormat("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + "%";
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function showInvalid(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  for (const id of outputIds) setText(id, "—");
  document.getElementById("profit-status").textContent = "Revisa los datos";
  document.getElementById("profit-status").className = "profit-status neutral";
  latestSummary = "";
}

function updateCurrencySymbols() {
  const currency = currencySelect.value;
  const symbol = new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).formatToParts(0).find((part) => part.type === "currency")?.value || currency;
  document.querySelectorAll("[data-currency-symbol]").forEach((element) => {
    element.textContent = symbol;
  });
}

function updateCalculator() {
  try {
    const values = readInputs();
    const result = calculateOrder(values);
    const currency = currencySelect.value;

    errorBox.hidden = true;
    setText("metric-profit", formatMoney(result.estimatedProfit));
    setText("metric-margin", formatPercent(result.marginPercent));
    setText("metric-collected", formatMoney(result.totalCollected));
    setText("metric-costs", formatMoney(result.totalCosts));

    setText("detail-products", formatMoney(result.productsAfterDiscount));
    setText("detail-shipping-in", formatMoney(values.shippingCharged));
    setText("detail-collected", formatMoney(result.totalCollected));
    setText("detail-product-cost", "−" + formatMoney(values.productCost));
    setText("detail-packaging", "−" + formatMoney(values.packagingCost));
    setText("detail-delivery", "−" + formatMoney(values.deliveryCost));
    setText("detail-commission", "−" + formatMoney(result.totalCommission));
    setText("detail-other", "−" + formatMoney(values.otherCosts));
    setText("detail-profit", formatMoney(result.estimatedProfit));

    const status = document.getElementById("profit-status");
    if (result.estimatedProfit > 0) {
      status.textContent = "Vas con saldo a favor";
      status.className = "profit-status positive";
    } else if (result.estimatedProfit < 0) {
      status.textContent = "Este pedido genera una pérdida";
      status.className = "profit-status negative";
    } else {
      status.textContent = "Pedido en punto de equilibrio";
      status.className = "profit-status neutral";
    }

    latestSummary = [
      "NEXO RENTABILIDAD — RESUMEN DEL PEDIDO",
      "Total cobrado: " + formatMoney(result.totalCollected),
      "Costos y comisiones: " + formatMoney(result.totalCosts),
      "Utilidad estimada: " + formatMoney(result.estimatedProfit),
      "Margen sobre lo cobrado: " + formatPercent(result.marginPercent),
      "",
      "Incluye solo los costos ingresados. No incluye gastos fijos, impuestos ni otros costos omitidos."
    ].join("\n");

    document.documentElement.dataset.calculatorCurrency = currency;
  } catch (error) {
    showInvalid(error instanceof Error ? error.message : "No se pudo calcular. Revisa los datos.");
  }
}

form.addEventListener("input", updateCalculator);
currencySelect.addEventListener("change", () => {
  updateCurrencySymbols();
  updateCalculator();
});

document.querySelector("#load-example").addEventListener("click", () => {
  const example = {
    "product-price": 30,
    "discount": 0,
    "shipping-charged": 0,
    "product-cost": 15,
    "packaging-cost": 1,
    "delivery-cost": 2,
    "other-costs": 0,
    "commission-rate": 3,
    "commission-fixed": 0
  };
  for (const [id, value] of Object.entries(example)) {
    document.getElementById(id).value = String(value);
  }
  currencySelect.value = "USD";
  updateCurrencySymbols();
  updateCalculator();
  copyStatus.textContent = "";
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    currencySelect.value = "USD";
    updateCurrencySymbols();
    updateCalculator();
    copyStatus.textContent = "";
  }, 0);
});

document.querySelector("#copy-summary").addEventListener("click", async () => {
  if (!latestSummary) {
    copyStatus.textContent = "Corrige los datos antes de copiar el resumen.";
    return;
  }
  try {
    await navigator.clipboard.writeText(latestSummary);
    copyStatus.textContent = "Resumen copiado.";
  } catch {
    copyStatus.textContent = "No se pudo copiar. Revisa los permisos del navegador.";
  }
});

updateCurrencySymbols();
updateCalculator();

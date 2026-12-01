import { calculateOrder } from "./calculations.js";

const STORAGE_KEY = "nexo.rentabilidad.orders.v1";
const form = document.querySelector("#calculator-form");
const currencySelect = document.querySelector("#currency");
const errorBox = document.querySelector("#form-error");
const historyBody = document.querySelector("#history-body");
const historyStatus = document.querySelector("#history-status");
const copyText = (value) => String(value ?? "");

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

let latestResult = null;
let latestValues = null;
let latestSummary = "";

function readNumber(id) {
  const element = document.getElementById(id);
  const raw = element.value.trim();
  if (raw === "") return 0;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError("Usa importes válidos y no negativos.");
  }
  return value;
}

function readInputs() {
  const values = {};
  for (const [key, id] of Object.entries(fields)) values[key] = readNumber(id);
  return values;
}

function money(value, currency = currencySelect.value) {
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function percent(value) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + "%";
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function setBar(id, amount, total) {
  const element = document.getElementById(id);
  const share = total > 0 ? Math.max(0, amount / total * 100) : 0;
  element.style.width = share + "%";
  element.title = percent(share);
}

function setCurrencySymbols() {
  const symbol = new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: currencySelect.value,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).formatToParts(0).find((part) => part.type === "currency")?.value || currencySelect.value;
  document.querySelectorAll("[data-currency-symbol]").forEach((element) => {
    element.textContent = symbol;
  });
}

function updateInvalid(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  latestResult = null;
  latestValues = null;
  latestSummary = "";
  document.getElementById("save-order").disabled = true;
  ["kpi-profit","kpi-margin","kpi-collected","result-profit","result-collected","result-costs","result-margin",
   "breakdown-products","breakdown-shipping","breakdown-collected","breakdown-product-cost","breakdown-packaging",
   "breakdown-delivery","breakdown-commission","breakdown-other","breakdown-profit"].forEach((id) => setText(id, "—"));
  const status = document.getElementById("result-status");
  status.textContent = "Revisa los datos";
  status.className = "result-state neutral";
  document.getElementById("insight-title").textContent = "Hay un dato que revisar.";
  document.getElementById("insight-copy").textContent = message;
  setText("insight-title", "Hay un dato que revisar.");
  setText("insight-copy", message);
  ["bar-product","bar-packaging","bar-delivery","bar-fees","bar-other"].forEach((id) => {
    document.getElementById(id).style.width = "0";
  });
}

function updateCalculator() {
  try {
    const values = readInputs();
    const result = calculateOrder(values);
    const currency = currencySelect.value;
    const directCosts = {
      product: values.productCost,
      packaging: values.packagingCost,
      delivery: values.deliveryCost,
      fees: result.totalCommission,
      other: values.otherCosts
    };

    errorBox.hidden = true;
    latestValues = values;
    latestResult = result;
    document.getElementById("save-order").disabled = false;

    setText("kpi-profit", money(result.estimatedProfit));
    setText("kpi-margin", percent(result.marginPercent));
    setText("kpi-collected", money(result.totalCollected));
    setText("result-profit", money(result.estimatedProfit));
    setText("result-collected", money(result.totalCollected));
    setText("result-costs", money(result.totalCosts));
    setText("result-margin", percent(result.marginPercent));

    setText("breakdown-products", money(result.productsAfterDiscount));
    setText("breakdown-shipping", money(values.shippingCharged));
    setText("breakdown-collected", money(result.totalCollected));
    setText("breakdown-product-cost", "−" + money(values.productCost));
    setText("breakdown-packaging", "−" + money(values.packagingCost));
    setText("breakdown-delivery", "−" + money(values.deliveryCost));
    setText("breakdown-commission", "−" + money(result.totalCommission));
    setText("breakdown-other", "−" + money(values.otherCosts));
    setText("breakdown-profit", money(result.estimatedProfit));

    const status = document.getElementById("result-status");
    if (result.estimatedProfit > 0) {
      status.textContent = "Este pedido deja margen";
      status.className = "result-state positive";
    } else if (result.estimatedProfit < 0) {
      status.textContent = "Este pedido genera una pérdida";
      status.className = "result-state negative";
    } else {
      status.textContent = "Este pedido queda en equilibrio";
      status.className = "result-state neutral";
    }

    const costs = result.totalCosts;
    setBar("bar-product", directCosts.product, costs);
    setBar("bar-packaging", directCosts.packaging, costs);
    setBar("bar-delivery", directCosts.delivery, costs);
    setBar("bar-fees", directCosts.fees, costs);
    setBar("bar-other", directCosts.other, costs);

    if (result.estimatedProfit < 0) {
      setText("insight-title", "El pedido no alcanza a cubrir sus costos.");
      setText("insight-copy", "Revisa el precio, el descuento o quién asume la entrega antes de confirmar la venta.");
    } else if (costs > 0 && directCosts.product / costs >= 0.6) {
      setText("insight-title", "El producto concentra la mayor parte del costo.");
      setText("insight-copy", "Compara proveedores o revisa si el precio de venta refleja el costo de compra.");
    } else if (costs > 0 && (directCosts.delivery + directCosts.fees) / costs >= 0.35) {
      setText("insight-title", "Entrega y cobro pesan en esta venta.");
      setText("insight-copy", "Comprueba si puedes negociar la entrega o ajustar cómo cobras al cliente.");
    } else {
      setText("insight-title", "Ya puedes ver qué deja este pedido.");
      setText("insight-copy", "Compara este margen con otros pedidos antes de decidir qué productos impulsar.");
    }

    latestSummary = [
      "NEXO — RESUMEN DEL PEDIDO",
      "Referencia: " + (document.getElementById("order-reference").value.trim() || "Sin referencia"),
      "Total cobrado: " + money(result.totalCollected, currency),
      "Costos y comisiones: " + money(result.totalCosts, currency),
      "Lo que queda antes de gastos fijos e impuestos: " + money(result.estimatedProfit, currency),
      "Margen sobre el cobro: " + percent(result.marginPercent),
      "Esta es una estimación con los costos ingresados; no equivale a utilidad neta contable."
    ].join("\\n");
  } catch (error) {
    updateInvalid(error instanceof Error ? error.message : "No se pudo calcular. Revisa los datos.");
  }
}

function loadOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === "string") : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch {
    historyStatus.textContent = "No se pudo guardar. Revisa el espacio disponible en el navegador.";
    return false;
  }
}

function makeCell(row, value, className) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = copyText(value);
  row.appendChild(cell);
  return cell;
}

function renderHistory() {
  const orders = loadOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const empty = document.getElementById("history-empty");
  const tableWrap = document.getElementById("history-table-wrap");
  empty.hidden = orders.length > 0;
  tableWrap.hidden = orders.length === 0;
  setText("history-count", orders.length + (orders.length === 1 ? " pedido guardado" : " pedidos guardados"));
  document.getElementById("export-csv").disabled = orders.length === 0;
  document.getElementById("clear-history").disabled = orders.length === 0;
  historyBody.replaceChildren();

  for (const order of orders) {
    const row = document.createElement("tr");
    makeCell(row, order.reference || "Pedido sin referencia");
    makeCell(row, new Intl.DateTimeFormat("es-EC", { dateStyle: "medium" }).format(new Date(order.createdAt)));
    makeCell(row, money(order.result.totalCollected, order.currency));
    makeCell(row, money(order.result.totalCosts, order.currency));
    const profitCell = makeCell(row, money(order.result.estimatedProfit, order.currency));
    const profit = document.createElement("strong");
    profit.className = order.result.estimatedProfit >= 0 ? "profit-positive" : "profit-negative";
    profit.textContent = money(order.result.estimatedProfit, order.currency);
    profitCell.replaceChildren(profit);
    makeCell(row, percent(order.result.marginPercent));
    const actionCell = makeCell(row, "");
    const remove = document.createElement("button");
    remove.className = "delete-order";
    remove.type = "button";
    remove.dataset.deleteOrder = order.id;
    remove.setAttribute("aria-label", "Eliminar " + (order.reference || "pedido"));
    remove.textContent = "×";
    actionCell.appendChild(remove);
    historyBody.appendChild(row);
  }
}

function saveCurrentOrder() {
  if (!latestResult || !latestValues) return;
  const orders = loadOrders();
  const order = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + "-" + String(orders.length),
    createdAt: new Date().toISOString(),
    reference: document.getElementById("order-reference").value.trim().slice(0, 48),
    currency: currencySelect.value,
    values: latestValues,
    result: latestResult
  };
  orders.push(order);
  if (saveOrders(orders.slice(-150))) {
    historyStatus.textContent = "Pedido guardado en este dispositivo.";
    renderHistory();
  }
}

function csvSafe(value) {
  const text = copyText(value);
  const protectedText = /^[=+\-@]/.test(text) ? "'" + text : text;
  return '"' + protectedText.replaceAll('"', '""') + '"';
}

function exportHistory() {
  const orders = loadOrders().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!orders.length) return;
  const lines = [
    ["Referencia","Fecha","Moneda","Total cobrado","Costos y comisiones","Utilidad estimada","Margen %"].join(",")
  ];
  for (const order of orders) {
    lines.push([
      csvSafe(order.reference || "Pedido sin referencia"),
      csvSafe(order.createdAt),
      csvSafe(order.currency),
      order.result.totalCollected,
      order.result.totalCosts,
      order.result.estimatedProfit,
      order.result.marginPercent ?? ""
    ].join(","));
  }
  const blob = new Blob(["\\uFEFF" + lines.join("\\r\\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "nexo-historial-pedidos.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  historyStatus.textContent = "Archivo CSV preparado.";
}

form.addEventListener("input", updateCalculator);
currencySelect.addEventListener("change", () => {
  setCurrencySymbols();
  updateCalculator();
});

document.getElementById("load-example").addEventListener("click", () => {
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
  for (const [id, value] of Object.entries(example)) document.getElementById(id).value = String(value);
  document.getElementById("order-reference").value = "Ejemplo · cartera";
  currencySelect.value = "USD";
  setCurrencySymbols();
  updateCalculator();
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    document.getElementById("order-reference").value = "";
    currencySelect.value = "USD";
    setCurrencySymbols();
    updateCalculator();
  }, 0);
});

document.getElementById("save-order").addEventListener("click", saveCurrentOrder);
document.getElementById("export-csv").addEventListener("click", exportHistory);

document.getElementById("clear-history").addEventListener("click", () => {
  if (!window.confirm("¿Eliminar todos los pedidos guardados en este navegador? Esta acción no se puede deshacer.")) return;
  localStorage.removeItem(STORAGE_KEY);
  historyStatus.textContent = "Historial eliminado.";
  renderHistory();
});

historyBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-order]");
  if (!button) return;
  const orders = loadOrders().filter((order) => order.id !== button.dataset.deleteOrder);
  if (saveOrders(orders)) {
    historyStatus.textContent = "Pedido eliminado.";
    renderHistory();
  }
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

setText("year", new Date().getFullYear());
setCurrencySymbols();
updateCalculator();
renderHistory();

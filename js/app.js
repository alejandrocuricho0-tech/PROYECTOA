import { calculateOrder } from "./calculations.js";

const STORAGE_KEY = "nexo.rentabilidad.orders.v1";
const MAX_SAVED_ORDERS = 150;
const MAX_REFERENCE_LENGTH = 48;

const form = document.getElementById("calculator-form");
const currencySelect = document.getElementById("currency");
const errorBox = document.getElementById("form-error");
const historyBody = document.getElementById("history-body");
const historyStatus = document.getElementById("history-status");
const saveButton = document.getElementById("save-order");
const menuToggle = document.getElementById("menu-toggle");
const mainNavigation = document.getElementById("main-navigation");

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
  "kpi-profit", "kpi-margin", "kpi-collected",
  "result-profit", "result-collected", "result-costs", "result-margin",
  "breakdown-products", "breakdown-shipping", "breakdown-collected",
  "breakdown-product-cost", "breakdown-packaging", "breakdown-delivery",
  "breakdown-commission-base", "breakdown-commission", "breakdown-other", "breakdown-profit"
];

let latestResult = null;
let latestValues = null;

function element(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error("No se encontró el elemento de interfaz: " + id);
  return node;
}

function setText(id, value) {
  element(id).textContent = String(value);
}

function readNumber(id) {
  const input = element(id);
  const raw = input.value.trim();

  if (raw === "") return 0;

  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000_000) {
    throw new RangeError("Ingresa importes válidos entre 0 y 1.000.000.000.000.");
  }
  return value;
}

function readInputs() {
  const values = {};
  for (const [key, id] of Object.entries(fields)) {
    values[key] = readNumber(id);
  }
  values.commissionBase = element("commission-base").value;
  return values;
}

function formatMoney(value, currency = currencySelect.value) {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency
  }).format(value);
}

function formatPercent(value) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + "%";
}

function setBar(id, amount, total) {
  const bar = element(id);
  const share = total > 0 ? Math.min(100, Math.max(0, amount / total * 100)) : 0;
  bar.style.width = share + "%";
  bar.title = formatPercent(share);
}

function setCurrencySymbols() {
  const currency = currencySelect.value;
  const symbol = new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).formatToParts(0).find((part) => part.type === "currency")?.value || currency;

  document.querySelectorAll("[data-currency-symbol]").forEach((node) => {
    node.textContent = symbol;
  });
}

function setStatus(message, type) {
  const status = element("result-status");
  status.textContent = message;
  status.className = "result-state " + type;
}

function clearBars() {
  ["bar-product", "bar-packaging", "bar-delivery", "bar-fees", "bar-other"].forEach((id) => {
    element(id).style.width = "0";
    element(id).title = "0%";
  });
}

function showInvalid(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  latestResult = null;
  latestValues = null;
  saveButton.disabled = true;

  outputIds.forEach((id) => setText(id, "—"));
  setStatus("Revisa los datos", "neutral");
  setText("insight-title", "Hay un dato que revisar.");
  setText("insight-copy", message);
  clearBars();
}

function renderInsight(result, values) {
  const costs = result.totalCosts;
  const productShare = costs > 0 ? values.productCost / costs : 0;
  const deliveryAndFeeShare = costs > 0
    ? (values.deliveryCost + result.totalCommission) / costs
    : 0;

  if (result.estimatedProfit < 0) {
    setText("insight-title", "Este pedido no cubre sus costos.");
    setText("insight-copy", "Revisa el precio, el descuento o quién asume el costo de entrega.");
  } else if (costs === 0) {
    setText("insight-title", "Todavía no registraste costos.");
    setText("insight-copy", "Añade el costo de compra o fabricación para obtener una estimación más útil.");
  } else if (productShare >= 0.6) {
    setText("insight-title", "El producto concentra la mayor parte del costo.");
    setText("insight-copy", "Compara proveedores o revisa si el precio refleja el costo de compra.");
  } else if (deliveryAndFeeShare >= 0.35) {
    setText("insight-title", "Entrega y cobro pesan en esta venta.");
    setText("insight-copy", "Comprueba el costo de entrega y la comisión aplicada por tu proveedor.");
  } else {
    setText("insight-title", "Ya puedes ver qué deja este pedido.");
    setText("insight-copy", "Compara este margen con otros pedidos antes de decidir qué productos impulsar.");
  }
}

function updateCommissionNote() {
  const note = element("commission-note");
  const icon = note.querySelector("span");
  const base = element("commission-base").value;
  const message = base === "productsAfterDiscount"
    ? "La comisión porcentual se calcula solo sobre los productos después del descuento. El envío queda fuera de esa base."
    : "La comisión porcentual se calcula sobre el total cobrado, incluido el envío.";
  note.replaceChildren(icon, document.createTextNode(" " + message + " Comprueba las condiciones de tu proveedor de pagos."));
}

function updateCalculator() {
  updateCommissionNote();
  try {
    const values = readInputs();
    const result = calculateOrder(values);

    latestValues = { ...values };
    latestResult = result;
    errorBox.hidden = true;
    saveButton.disabled = result.totalCollected <= 0;

    setText("kpi-profit", formatMoney(result.estimatedProfit));
    setText("kpi-margin", formatPercent(result.marginPercent));
    setText("kpi-collected", formatMoney(result.totalCollected));

    setText("result-profit", formatMoney(result.estimatedProfit));
    setText("result-collected", formatMoney(result.totalCollected));
    setText("result-costs", formatMoney(result.totalCosts));
    setText("result-margin", formatPercent(result.marginPercent));

    setText("breakdown-products", formatMoney(result.productsAfterDiscount));
    setText("breakdown-shipping", formatMoney(values.shippingCharged));
    setText("breakdown-collected", formatMoney(result.totalCollected));
    setText("breakdown-product-cost", "−" + formatMoney(values.productCost));
    setText("breakdown-packaging", "−" + formatMoney(values.packagingCost));
    setText("breakdown-delivery", "−" + formatMoney(values.deliveryCost));
    setText("breakdown-commission-base", formatMoney(result.commissionableAmount));
    setText("breakdown-commission", "−" + formatMoney(result.totalCommission));
    setText("breakdown-other", "−" + formatMoney(values.otherCosts));
    setText("breakdown-profit", formatMoney(result.estimatedProfit));

    if (result.estimatedProfit > 0) {
      setStatus("Este pedido deja margen", "positive");
    } else if (result.estimatedProfit < 0) {
      setStatus("Este pedido genera una pérdida", "negative");
    } else {
      setStatus("Este pedido queda en equilibrio", "neutral");
    }

    setBar("bar-product", values.productCost, result.totalCosts);
    setBar("bar-packaging", values.packagingCost, result.totalCosts);
    setBar("bar-delivery", values.deliveryCost, result.totalCosts);
    setBar("bar-fees", result.totalCommission, result.totalCosts);
    setBar("bar-other", values.otherCosts, result.totalCosts);

    renderInsight(result, values);
  } catch (error) {
    showInvalid(error instanceof Error ? error.message : "No se pudo calcular. Revisa los datos.");
  }
}

function loadOrders() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((order) =>
      order &&
      typeof order.id === "string" &&
      typeof order.createdAt === "string" &&
      Number.isFinite(Date.parse(order.createdAt)) &&
      ["USD", "EUR", "MXN", "COP", "PEN", "CLP", "ARS", "BRL"].includes(order.currency) &&
      order.result &&
      Number.isFinite(order.result.totalCollected) &&
      Number.isFinite(order.result.totalCosts) &&
      Number.isFinite(order.result.estimatedProfit) &&
      (order.result.commissionBase === undefined || ["totalCollected", "productsAfterDiscount"].includes(order.result.commissionBase)) &&
      (order.result.marginPercent === null || Number.isFinite(order.result.marginPercent))
    );
  } catch {
    historyStatus.textContent = "El historial no está disponible en este navegador.";
    return [];
  }
}

function saveOrders(orders) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch {
    historyStatus.textContent = "No se pudo guardar. El navegador puede estar bloqueando el almacenamiento.";
    return false;
  }
}

function makeCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  row.appendChild(cell);
  return cell;
}

function renderHistory() {
  const orders = loadOrders().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const empty = element("history-empty");
  const tableWrap = element("history-table-wrap");

  empty.hidden = orders.length > 0;
  tableWrap.hidden = orders.length === 0;
  setText("history-count", orders.length + (orders.length === 1 ? " pedido guardado" : " pedidos guardados"));
  element("export-csv").disabled = orders.length === 0;
  element("clear-history").disabled = orders.length === 0;
  historyBody.replaceChildren();

  for (const order of orders) {
    const row = document.createElement("tr");
    makeCell(row, order.reference || "Pedido sin referencia");
    makeCell(row, new Intl.DateTimeFormat("es-EC", { dateStyle: "medium" }).format(new Date(order.createdAt)));
    makeCell(row, formatMoney(order.result.totalCollected, order.currency));
    makeCell(row, formatMoney(order.result.totalCosts, order.currency));

    const profitCell = makeCell(row, "");
    const profit = document.createElement("strong");
    profit.className = order.result.estimatedProfit >= 0 ? "profit-positive" : "profit-negative";
    profit.textContent = formatMoney(order.result.estimatedProfit, order.currency);
    profitCell.appendChild(profit);

    makeCell(row, formatPercent(order.result.marginPercent));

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
  if (latestResult.totalCollected <= 0) {
    historyStatus.textContent = "Ingresa un precio de producto mayor que cero antes de guardar.";
    return;
  }

  const orders = loadOrders();
  const order = {
    id: typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : String(Date.now()) + "-" + String(orders.length),
    createdAt: new Date().toISOString(),
    reference: element("order-reference").value.trim().slice(0, MAX_REFERENCE_LENGTH),
    currency: currencySelect.value,
    values: latestValues,
    result: latestResult
  };

  if (saveOrders([...orders, order].slice(-MAX_SAVED_ORDERS))) {
    historyStatus.textContent = "Pedido guardado en este dispositivo.";
    renderHistory();
  }
}

function csvSafe(value) {
  const text = String(value ?? "");
  const safeText = /^[=+\-@]/.test(text) ? "'" + text : text;
  return '"' + safeText.replaceAll('"', '""') + '"';
}

function exportHistory() {
  const orders = loadOrders().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  if (orders.length === 0) return;

  const rows = [
    ["Referencia", "Fecha", "Moneda", "Total cobrado", "Costos y comisiones", "Utilidad estimada", "Margen %"].join(",")
  ];

  for (const order of orders) {
    rows.push([
      csvSafe(order.reference || "Pedido sin referencia"),
      csvSafe(order.createdAt),
      csvSafe(order.currency),
      order.result.totalCollected,
      order.result.totalCosts,
      order.result.estimatedProfit,
      order.result.marginPercent ?? ""
    ].join(","));
  }

  const csv = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "nexo-historial-pedidos.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  historyStatus.textContent = "Archivo CSV preparado.";
}

function clearHistory() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    historyStatus.textContent = "Historial eliminado.";
    renderHistory();
  } catch {
    historyStatus.textContent = "No se pudo eliminar el historial en este navegador.";
  }
}

form.addEventListener("input", updateCalculator);
form.addEventListener("change", updateCalculator);
currencySelect.addEventListener("change", setCurrencySymbols);

element("load-example").addEventListener("click", () => {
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

  for (const [id, value] of Object.entries(example)) element(id).value = String(value);
  element("order-reference").value = "Ejemplo · cartera";
  currencySelect.value = "USD";
  element("commission-base").value = "totalCollected";
  setCurrencySymbols();
  updateCalculator();
  historyStatus.textContent = "";
});

form.addEventListener("reset", (event) => {
  event.preventDefault();
  Object.values(fields).forEach((id) => {
    element(id).value = "0";
  });
  element("order-reference").value = "";
  element("commission-base").value = "totalCollected";
  currencySelect.value = "USD";
  setCurrencySymbols();
  updateCalculator();
  historyStatus.textContent = "";
});

saveButton.addEventListener("click", saveCurrentOrder);
element("export-csv").addEventListener("click", exportHistory);
element("clear-history").addEventListener("click", () => {
  if (window.confirm("¿Eliminar todos los pedidos guardados en este navegador? Esta acción no se puede deshacer.")) {
    clearHistory();
  }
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

function setMenuOpen(open) {
  if (!menuToggle || !mainNavigation) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  mainNavigation.classList.toggle("is-open", open);
}

if (menuToggle && mainNavigation) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  mainNavigation.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mainNavigation.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".topbar")) setMenuOpen(false);
  });
}

setText("year", new Date().getFullYear());
setCurrencySymbols();
updateCalculator();
renderHistory();

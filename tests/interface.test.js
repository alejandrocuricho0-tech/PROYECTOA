import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");

test("todos los identificadores estáticos usados por la app existen en index.html", () => {
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const usedIds = new Set();

  for (const match of app.matchAll(/(?:getElementById|setText|element)\("([^"]+)"\)/g)) {
    usedIds.add(match[1]);
  }

  const fieldsStart = app.indexOf("const fields = {");
  const fieldsEnd = app.indexOf("\n};", fieldsStart);
  assert.ok(fieldsStart >= 0 && fieldsEnd > fieldsStart, "No se encontró el mapa de campos de la aplicación");
  const fieldsBlock = app.slice(fieldsStart, fieldsEnd);
  for (const match of fieldsBlock.matchAll(/:\s*"([^"]+)"/g)) {
    usedIds.add(match[1]);
  }

  const missing = [...usedIds].filter((id) => !htmlIds.has(id));
  assert.deepEqual(missing, [], "Faltan IDs en index.html: " + missing.join(", "));
});

test("los identificadores del HTML no están duplicados", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicates)], []);
});

test("la interfaz incluye la selección de base de comisión y el desglose detallado", () => {
  assert.match(html, /id="commission-base"/);
  assert.match(html, /id="breakdown-commission-base"/);
  assert.match(html, /id="breakdown-profit"/);
});


test("la comisión explica la base seleccionada y reacciona al cambiar el selector", () => {
  assert.match(html, /id="commission-note"/);
  assert.match(app, /function updateCommissionNote\(\)/);
  assert.match(app, /form\.addEventListener\("change", updateCalculator\)/);
  assert.match(app, /productsAfterDiscount/);
});

test("el menú móvil tiene control accesible y comportamiento de apertura y cierre", () => {
  assert.match(html, /id="main-navigation"/);
  assert.match(html, /id="menu-toggle"/);
  assert.match(html, /aria-controls="main-navigation"/);
  assert.match(app, /function setMenuOpen\(open\)/);
  assert.match(app, /mainNavigation\.classList\.toggle\("is-open", open\)/);
});

test("la hoja de estilos utiliza los nombres de clases actuales del diseño", () => {
  const css = readFileSync(new URL("../css/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.hero-visual/);
  assert.match(css, /\.main-nav\.is-open/);
  assert.match(css, /\.calculator-layout/);
  assert.doesNotMatch(css, /\.hero-art\s*\{/);
});

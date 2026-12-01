import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");

test("todos los identificadores estáticos usados por la app existen en index.html", () => {
  const htmlIds = new Set([...html.matchAll(/\\bid="([^"]+)"/g)].map((match) => match[1]));
  const usedIds = new Set();

  for (const match of app.matchAll(/(?:getElementById|setText|element)\\("([^"]+)"\\)/g)) {
    usedIds.add(match[1]);
  }

  const fieldsBlock = app.match(/const fields = \\{([\\s\\S]*?)\\n\\};/);
  assert.ok(fieldsBlock, "No se encontró el mapa de campos de la aplicación");
  for (const match of fieldsBlock[1].matchAll(/:\\s*"([^"]+)"/g)) {
    usedIds.add(match[1]);
  }

  const missing = [...usedIds].filter((id) => !htmlIds.has(id));
  assert.deepEqual(missing, [], "Faltan IDs en index.html: " + missing.join(", "));
});

test("los identificadores del HTML no están duplicados", () => {
  const ids = [...html.matchAll(/\\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicates)], []);
});

test("la interfaz incluye la selección de base de comisión y el desglose detallado", () => {
  assert.match(html, /id="commission-base"/);
  assert.match(html, /id="breakdown-commission-base"/);
  assert.match(html, /id="breakdown-profit"/);
});

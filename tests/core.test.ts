import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { assess, graficoSvg, DEMO } from "../src/core.ts";
import { I18N } from "../src/i18n.ts";
import { pageHtml } from "../src/page.ts";

test("demo readings are ok with full score", () => {
  const a = assess(DEMO);
  assert.equal(a.overall, "ok"); assert.equal(a.score, 100); assert.deepEqual(a.alerts, []);
});
test("coliforms trigger alert", () => {
  const a = assess({ ...DEMO, coliforms_cfu_100ml: 12 });
  assert.equal(a.overall, "alert"); assert.ok(a.alerts.includes("coliforms_alert"));
});
test("low chlorine and high turbidity warn/alert", () => {
  const a = assess({ ...DEMO, chlorine_mg_l: 0.15, turbidity_ntu: 6 });
  assert.equal(a.overall, "alert");
  assert.ok(a.alerts.includes("chlorine_warn"));
  assert.ok(a.alerts.includes("turbidity_alert"));
  assert.ok(a.score < 100);
});
test("invalid readings throw", () => {
  assert.throws(() => assess({ ...DEMO, ph: 99 }));
  assert.throws(() => assess({ ...DEMO, chlorine_mg_l: -1 }));
});
test("grafico deterministic", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("ARA 1045"));
});
test("i18n same keys en/pt/es and page has selector", () => {
  const keys = Object.keys(I18N.en).sort();
  for (const lang of ["pt", "es"]) assert.deepEqual(Object.keys(I18N[lang]).sort(), keys);
  const page = pageHtml();
  for (const want of ["localStorage", 'data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "Monitor de Água", "Monitor de Agua"])
    assert.ok(page.includes(want), want);
});
test("three READMEs exist and link", () => {
  const en = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const f of ["README.pt-BR.md", "README.es.md"]) {
    assert.ok(existsSync(new URL("../" + f, import.meta.url)));
    assert.ok(en.includes(f));
  }
});

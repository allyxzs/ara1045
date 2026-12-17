// ARA 1045 — Drinking Water Monitor core.
// Reference ranges below are widely used operational guidance values for
// treated drinking water. They are NOT a substitute for the official
// standard of your country/utility, nor for laboratory analysis.
export interface Readings {
  chlorine_mg_l: number; ph: number; turbidity_ntu: number;
  coliforms_cfu_100ml: number; temperature_c?: number;
}
export type Level = "ok" | "warn" | "alert";
export interface ParamResult { key: string; value: number; unit: string; level: Level; range: string }
export interface Assessment {
  readings: Readings; overall: Level; score: number;
  params: ParamResult[]; alerts: string[]; reference_date: string;
}
export const DEMO: Readings = {
  chlorine_mg_l: 0.6, ph: 7.2, turbidity_ntu: 0.8,
  coliforms_cfu_100ml: 0, temperature_c: 21,
};

function levelChlorine(v: number): Level { // residual free chlorine
  if (v < 0.1 || v > 5) return "alert";
  if (v < 0.2 || v > 2) return "warn";
  return "ok";
}
function levelPh(v: number): Level {
  if (v < 6 || v > 9.5) return "alert";
  if (v < 6.5 || v > 8.5) return "warn";
  return "ok";
}
function levelTurbidity(v: number): Level {
  if (v > 5) return "alert";
  if (v > 1) return "warn";
  return "ok";
}
function levelColiforms(v: number): Level {
  return v > 0 ? "alert" : "ok"; // E. coli/coliforms should be absent
}

export function validate(r: Readings): string | null {
  const fields: Array<[string, number, number, number]> = [
    ["chlorine_mg_l", r.chlorine_mg_l, 0, 20],
    ["ph", r.ph, 0, 14],
    ["turbidity_ntu", r.turbidity_ntu, 0, 1000],
    ["coliforms_cfu_100ml", r.coliforms_cfu_100ml, 0, 100000],
  ];
  for (const [name, v, lo, hi] of fields) {
    if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)
      return `${name} must be a number between ${lo} and ${hi}`;
  }
  if (r.temperature_c !== undefined &&
      (typeof r.temperature_c !== "number" || r.temperature_c < -5 || r.temperature_c > 60))
    return "temperature_c must be between -5 and 60";
  return null;
}

export function assess(r: Readings): Assessment {
  const err = validate(r);
  if (err) throw new Error(err);
  const params: ParamResult[] = [
    { key: "chlorine", value: r.chlorine_mg_l, unit: "mg/L", level: levelChlorine(r.chlorine_mg_l), range: "0.2–2" },
    { key: "ph", value: r.ph, unit: "", level: levelPh(r.ph), range: "6.5–8.5" },
    { key: "turbidity", value: r.turbidity_ntu, unit: "NTU", level: levelTurbidity(r.turbidity_ntu), range: "≤1" },
    { key: "coliforms", value: r.coliforms_cfu_100ml, unit: "CFU/100mL", level: levelColiforms(r.coliforms_cfu_100ml), range: "0" },
  ];
  const penalty = { ok: 0, warn: 15, alert: 40 } as const;
  const score = Math.max(0, 100 - params.reduce((a, p) => a + penalty[p.level], 0));
  const overall: Level = params.some(p => p.level === "alert") ? "alert"
    : params.some(p => p.level === "warn") ? "warn" : "ok";
  return {
    readings: r, overall, score, params,
    alerts: params.filter(p => p.level !== "ok").map(p => `${p.key}_${p.level}`),
    reference_date: "2026-12-17",
  };
}

export function graficoSvg(): string {
  const a = assess(DEMO);
  const rows = a.params.map((p, i) => {
    const y = 92 + i * 58;
    const color = p.level === "ok" ? "#2dd4bf" : p.level === "warn" ? "#fbbf24" : "#fb7185";
    const width = Math.min(420, 60 + p.value * 90);
    return `<text x="56" y="${y + 5}" fill="#d7f5f2" font-family="sans-serif" font-size="16">${p.key} ${p.value} ${p.unit}</text>` +
      `<rect x="300" y="${y - 16}" width="${width.toFixed(1)}" height="24" rx="12" fill="${color}"/>` +
      `<text x="${(312 + width).toFixed(1)}" y="${y + 5}" fill="#9adcd4" font-family="sans-serif" font-size="14">ref ${p.range}</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="360" viewBox="0 0 860 360">\n` +
    `<rect width="100%" height="100%" fill="#04202a"/>\n` +
    `<text x="56" y="42" fill="#e6fffb" font-family="sans-serif" font-size="20" font-weight="bold">ARA 1045 — Demo readings vs reference ranges (score ${a.score}/100)</text>\n` +
    rows + `\n</svg>\n`;
}

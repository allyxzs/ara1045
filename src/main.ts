import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { assess, graficoSvg, DEMO, type Readings } from "./core.ts";
import { pageHtml } from "./page.ts";

export const PORT = 10450;
export const VERSION = "1.0.0";

function json(res: any, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

export function makeServer() {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname === "/api/health")
      return json(res, 200, { ok: true, agente: "ara1045", porta: PORT });
    if (url.pathname === "/api/demo") return json(res, 200, assess(DEMO));
    if (url.pathname === "/api/evaluate") {
      if (req.method !== "POST") return json(res, 405, { error: "POST only" });
      let data = "";
      req.on("data", (c) => { data += c; if (data.length > 65536) req.destroy(); });
      req.on("end", () => {
        try { json(res, 200, assess(JSON.parse(data) as Readings)); }
        catch (e) { json(res, 400, { error: String((e as Error).message) }); }
      });
      return;
    }
    if (url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(pageHtml());
    }
    json(res, 404, { error: "not found" });
  });
}

function main() {
  let args = process.argv.slice(2);
  const li = args.indexOf("--lang");
  if (li >= 0) {
    if (!["en", "pt", "es"].includes(args[li + 1] ?? "")) {
      console.error("invalid --lang, use en|pt|es"); process.exit(2);
    }
    args = args.filter((_, i) => i !== li && i !== li + 1);
  }
  const cmd = args[0] ?? "help";
  if (cmd === "--version" || cmd === "version") console.log("ara1045 " + VERSION);
  else if (cmd === "demo") console.log(JSON.stringify(assess(DEMO), null, 2));
  else if (cmd === "evaluate" || cmd === "avaliar") {
    if (!args[1]) { console.error("usage: ara1045 evaluate <file.json>"); process.exit(2); }
    console.log(JSON.stringify(assess(JSON.parse(readFileSync(args[1], "utf8"))), null, 2));
  } else if (cmd === "grafico") process.stdout.write(graficoSvg());
  else if (cmd === "serve") {
    makeServer().listen(PORT, "127.0.0.1", () =>
      console.log(`ARA 1045 Drinking Water Monitor at http://127.0.0.1:${PORT}`));
  } else {
    console.log("Usage: ara1045 [--lang en|pt|es] <demo|evaluate <file.json>|grafico|serve|--version>");
    if (cmd !== "help") process.exit(2);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { QuoteInputError, getSwapRiskQuote, SERVICE_VERSION } from "./quote.ts";

const port = Number(process.env.PORT || 3000);
const demoPath = fileURLToPath(new URL("../public/index.html", import.meta.url));

function json(res: any, status: number, value: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(value, null, 2));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(await readFile(demoPath));
  }
  if (req.method === "GET" && url.pathname === "/health") return json(res, 200, { status: "ok", version: SERVICE_VERSION, mode: "DETERMINISTIC_FIXTURE" });
  if (req.method === "POST" && url.pathname === "/api/quote") {
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 64 * 1024) throw new QuoteInputError("PAYLOAD_TOO_LARGE", "El cuerpo excede 64 KiB.");
        chunks.push(chunk);
      }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
      catch { throw new QuoteInputError("INVALID_JSON", "El cuerpo no contiene JSON válido."); }
      return json(res, 200, { ok: true, data: getSwapRiskQuote(body) });
    } catch (error) {
      if (error instanceof QuoteInputError) return json(res, error.code === "PAYLOAD_TOO_LARGE" ? 413 : 400, { ok: false, error: { code: error.code, message: error.message, details: error.details ?? null } });
      console.error(error);
      return json(res, 500, { ok: false, error: { code: "INTERNAL_ERROR", message: "Error interno no esperado.", details: null } });
    }
  }
  json(res, 404, { ok: false, error: { code: "NOT_FOUND", message: "Ruta no encontrada.", details: null } });
});

server.listen(port, "127.0.0.1", () => console.log(`Stellar DeFi Quote Service: http://127.0.0.1:${port}`));

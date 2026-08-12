export const SERVICE_VERSION = "0.1.0";

const FIXTURE = Object.freeze({
  id: "stellar-demo-fixture-2026-08-v1",
  price: 0.12,
  slippageBps: 50,
  feeBps: 30,
  maxAmount: 1_000_000,
});

export class QuoteInputError extends Error {
  code: string;
  details: unknown;
  constructor(code: string, message: string, details: unknown = undefined) {
    super(message);
    this.name = "QuoteInputError";
    this.code = code;
    this.details = details;
  }
}

function asset(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9:_-]{1,64}$/.test(value.trim())) {
    throw new QuoteInputError("INVALID_INPUT", `${field} debe ser un identificador de activo válido.`, { field });
  }
  return value.trim().toUpperCase();
}

function round7(value: number): number {
  return Number(value.toFixed(7));
}

export type QuoteInput = {
  sellAsset: string;
  buyAsset: string;
  amount: number | string;
  routeContext?: { hops?: string[]; note?: string };
};

export function getSwapRiskQuote(raw: QuoteInput) {
  if (!raw || typeof raw !== "object") throw new QuoteInputError("INVALID_INPUT", "El cuerpo JSON debe ser un objeto.");
  const sellAsset = asset(raw.sellAsset, "sellAsset");
  const buyAsset = asset(raw.buyAsset, "buyAsset");
  if (sellAsset === buyAsset) throw new QuoteInputError("INVALID_PAIR", "Los activos de venta y compra deben ser distintos.");
  const amount = typeof raw.amount === "string" && raw.amount.trim() !== "" ? Number(raw.amount) : raw.amount;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > FIXTURE.maxAmount) {
    throw new QuoteInputError("INVALID_AMOUNT", `amount debe ser mayor que 0 y menor o igual a ${FIXTURE.maxAmount}.`, { field: "amount" });
  }
  const route = raw.routeContext;
  if (route !== undefined && (typeof route !== "object" || route === null || Array.isArray(route))) {
    throw new QuoteInputError("INVALID_ROUTE_CONTEXT", "routeContext debe ser un objeto.");
  }

  const grossOutput = amount * FIXTURE.price;
  const slippageAmount = grossOutput * FIXTURE.slippageBps / 10_000;
  const feeAmount = grossOutput * FIXTURE.feeBps / 10_000;
  const estimatedOutput = grossOutput - slippageAmount - feeAmount;
  const largeTrade = amount >= 100_000;

  return {
    quoteId: `fixture-${sellAsset}-${buyAsset}-${round7(amount)}`,
    mode: "DETERMINISTIC_FIXTURE",
    pair: { sellAsset, buyAsset },
    amount: round7(amount),
    estimatedOutput: round7(estimatedOutput),
    assumptions: {
      fixturePrice: FIXTURE.price,
      priceMeaning: `1 ${sellAsset} = ${FIXTURE.price} ${buyAsset}`,
      slippageBps: FIXTURE.slippageBps,
      slippageAmount: round7(slippageAmount),
    },
    fees: { mode: "DEMO_ONLY", feeBps: FIXTURE.feeBps, estimatedFee: round7(feeAmount) },
    liquidity: {
      status: largeTrade ? "HIGH_FIXTURE_IMPACT" : "NOT_VERIFIED",
      caveat: "No se consultó orderbook, AMM, red Stellar ni liquidez real.",
    },
    routeContext: route ?? null,
    warnings: [
      "DATOS MOCK DETERMINISTAS: no representan un precio ejecutable ni actual.",
      "La salida real puede variar por liquidez, ruta, comisiones, red y movimiento de mercado.",
      ...(largeTrade ? ["Monto alto para el fixture: el riesgo de impacto real sería material."] : []),
      "No es asesoría financiera.",
    ],
    provenance: {
      source: "LOCAL_STATIC_FIXTURE",
      fixtureId: FIXTURE.id,
      liveDataUsed: false,
      generatedAt: null,
    },
    version: SERVICE_VERSION,
    disclaimer: "Solo demostración educativa. No es asesoría financiera ni una oferta para ejecutar operaciones.",
  };
}

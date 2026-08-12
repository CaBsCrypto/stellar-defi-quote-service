import test from "node:test";
import assert from "node:assert/strict";
import { getSwapRiskQuote, QuoteInputError } from "../src/quote.ts";

test("la salida es determinista y declara fixture", () => {
  const input = { sellAsset: "XLM", buyAsset: "USDC", amount: 100 };
  const a = getSwapRiskQuote(input), b = getSwapRiskQuote(input);
  assert.deepEqual(a, b);
  assert.equal(a.estimatedOutput, 11.904);
  assert.equal(a.mode, "DETERMINISTIC_FIXTURE");
  assert.equal(a.provenance.liveDataUsed, false);
});

test("rechaza monto inválido con código estable", () => {
  assert.throws(() => getSwapRiskQuote({ sellAsset: "XLM", buyAsset: "USDC", amount: -1 }), (e: unknown) => e instanceof QuoteInputError && e.code === "INVALID_AMOUNT");
});

test("rechaza el mismo activo", () => {
  assert.throws(() => getSwapRiskQuote({ sellAsset: "XLM", buyAsset: "xlm", amount: 1 }), (e: unknown) => e instanceof QuoteInputError && e.code === "INVALID_PAIR");
});

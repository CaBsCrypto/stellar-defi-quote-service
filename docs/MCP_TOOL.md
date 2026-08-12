# Contrato MCP-shaped: `get_swap_risk_quote`

Documentación preparatoria; no hay servidor MCP publicado ni transporte MCP activo.

```json
{
  "name": "get_swap_risk_quote",
  "description": "Devuelve una estimación determinista de fixture y una explicación de riesgo; no ejecuta operaciones.",
  "inputSchema": {
    "type": "object",
    "required": ["sellAsset", "buyAsset", "amount"],
    "properties": {
      "sellAsset": { "type": "string", "maxLength": 64 },
      "buyAsset": { "type": "string", "maxLength": 64 },
      "amount": { "oneOf": [{"type":"number"},{"type":"string"}] },
      "routeContext": { "type": "object", "additionalProperties": true }
    },
    "additionalProperties": false
  }
}
```

La implementación equivalente es `getSwapRiskQuote` en `src/quote.ts`; un adaptador MCP futuro deberá conservar el esquema de error y las marcas de procedencia.

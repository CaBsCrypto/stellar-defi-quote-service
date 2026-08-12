# Stellar DeFi Quote Service

> Proveedor local, autónomo y de solo lectura para explicar el riesgo de una cotización de swap en Stellar. La versión actual usa exclusivamente fixtures deterministas: **no ofrece precios en vivo ni ejecutables**.

## Qué hace

Recibe un activo de venta, un activo de compra, un monto y un contexto de ruta opcional. Devuelve una respuesta estructurada con:

- salida estimada y precio asumido;
- slippage y comisión de demostración;
- caveats de liquidez y advertencias;
- procedencia del fixture, versión y modo de datos;
- aviso explícito de que no constituye asesoría financiera.

```mermaid
flowchart LR
    A["Cliente local"] -->|"POST /api/quote"| B["Validación de entrada"]
    B --> C["Motor puro de cotización"]
    C --> D["Fixture estático versionado"]
    D --> E["Respuesta JSON con riesgos y procedencia"]
    E --> A
```

## Límites de seguridad

```mermaid
flowchart TB
    S["Stellar DeFi Quote Service"]
    S --> Y1["Sí: cálculo determinista"]
    S --> Y2["Sí: explicación de riesgos"]
    S --> N1["No: swaps o transacciones"]
    S --> N2["No: wallets, seeds o custodia"]
    S --> N3["No: escrituras en blockchain"]
    S --> N4["No: asesoría financiera"]
    S --> N5["No: precios o liquidez en vivo"]
```

El servicio no firma ni envía transacciones, no solicita secretos, no usa wallets, no custodia activos y no hace escrituras en Stellar. Tampoco recomienda comprar o vender. La salida real de cualquier mercado puede diferir sustancialmente del fixture.

## Inicio rápido

Requiere Node.js 22.6 o superior. No hay dependencias externas que instalar.

```powershell
git clone https://github.com/Grandote58/stellar-defi-quote-service.git
cd stellar-defi-quote-service
node src/server.ts
```

Abre `http://127.0.0.1:3000` para usar la demo. El servidor escucha únicamente en loopback por defecto.

Prueba desde PowerShell:

```powershell
$body = @{
  sellAsset = 'XLM'
  buyAsset = 'USDC'
  amount = 100
  routeContext = @{ note = 'demo local' }
} | ConvertTo-Json

Invoke-RestMethod -Method Post `
  -Uri http://127.0.0.1:3000/api/quote `
  -ContentType 'application/json' `
  -Body $body
```

## Contrato HTTP

`POST /api/quote`

```json
{
  "sellAsset": "XLM",
  "buyAsset": "USDC",
  "amount": 100,
  "routeContext": { "note": "demo" }
}
```

La respuesta exitosa contiene `{ "ok": true, "data": ... }`. `data.mode` es `DETERMINISTIC_FIXTURE`, `provenance.liveDataUsed` es `false` y `generatedAt` es `null`, preservando la reproducibilidad. Los errores usan una forma estable:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_AMOUNT",
    "message": "amount debe ser mayor que 0...",
    "details": { "field": "amount" }
  }
}
```

También está disponible `GET /health`.

## Contrato MCP-shaped

La herramienta futura se llama `get_swap_risk_quote` y refleja el mismo input del endpoint. El contrato preparatorio está en [`docs/MCP_TOOL.md`](docs/MCP_TOOL.md). Aún no existe un transporte o servidor MCP publicado: el nombre y el esquema sirven para integrar sin confundir documentación con una capacidad activa.

```mermaid
sequenceDiagram
    participant Agent as Cliente MCP futuro
    participant Adapter as Adaptador MCP (no implementado)
    participant Engine as getSwapRiskQuote
    Agent->>Adapter: get_swap_risk_quote(input)
    Adapter->>Engine: input validado
    Engine-->>Adapter: fixture + riesgos + procedencia
    Adapter-->>Agent: resultado estructurado
```

## Bazaar y x402

[`bazaar-listing.json`](bazaar-listing.json) es un manifiesto preliminar compatible **en espíritu** con discovery, no una afirmación de conformidad con un esquema oficial vigente. Hoy el endpoint devuelve HTTP 200 gratuitamente y no hay pagos, Testnet, facilitador ni wallet.

La integración prevista, en una rama futura y después de validación independiente, será:

```mermaid
flowchart LR
    C["Consumidor Bazaar"] --> Q["HTTP 402 + metadatos x402 exactos"]
    Q --> F["Facilitador existente verificado"]
    F --> T["Pago Stellar Testnet"]
    T --> R["Acceso a quote de solo lectura"]
```

Ese diagrama es un roadmap, **no funcionalidad existente**.

## Validación

```powershell
node --test test/*.test.ts
node --check src/server.ts
node --check src/quote.ts
```

Los tests cubren determinismo, procedencia de fixture, monto inválido y par inválido.

## Roadmap

1. Endurecer esquemas, observabilidad y límites operativos.
2. Añadir fuentes Stellar verificadas con timestamps y modo live explícito, sin reemplazar silenciosamente el fixture.
3. Implementar y auditar un adaptador MCP real.
4. Probar x402 exclusivamente en Stellar Testnet con un facilitador existente.
5. Revisar seguridad y compatibilidad antes de una publicación en Bazaar.

Más detalles en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) y [`docs/SAFETY.md`](docs/SAFETY.md).

## Licencia

Distribuido bajo [Apache License 2.0](LICENSE).

# Arquitectura y roadmap

## Estado actual

`POST /api/quote` valida una entrada explícita y llama a un motor puro. El motor aplica un fixture estático (precio 0,12; slippage 50 bps; comisión demo 30 bps) y devuelve resultado, supuestos, advertencias y procedencia. La UI solo consume ese endpoint. No existe estado persistente ni conexión externa.

## Límites de confianza

- Entrada no confiable → validación, límite de 64 KiB y errores JSON estables.
- Motor determinista → sin reloj, aleatoriedad, red, claves ni efectos secundarios.
- Salida → marcada `DETERMINISTIC_FIXTURE`, `DEMO_ONLY` y `liveDataUsed: false`.

## Roadmap (no implementado)

1. Añadir adaptador de datos Stellar verificado, con caché, timestamps y tolerancia a fallos; mantener fixture como modo explícito.
2. Evaluar rutas y profundidad con fuentes reproducibles, tests de precisión y límites de frescura.
3. En una rama futura, envolver el endpoint con HTTP 402 y metadatos x402 exactos de Stellar Testnet mediante un facilitador existente y auditado.
4. Publicar contrato MCP y entrada de Bazaar después de revisar seguridad, observabilidad, rate limits y términos.

El paso 3 nunca debe confundirse con el demo actual: hoy la respuesta HTTP es gratuita y no hay pagos.

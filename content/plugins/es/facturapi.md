---
name: Facturapi
logo: /plugins/facturapi.svg
category: sales
status: available
tagline: "La cotización sale con sus barandas y aterriza como CFDI borrador, lista para timbrar cuando aceptan."
description: "Junta el conector de Facturapi (MCP de la comunidad de TerminalSync sobre la API v2 de Facturapi: tus clientes y facturas CFDI 4.0) con Cotizaciones (convierte alcance + precio + condiciones en una cotización con ventana de validez, exclusiones y forma de pago — y nunca inventa un precio que no le diste), para que la cotización arranque de los datos reales del cliente y aterrice en Facturapi, lista para timbrar cuando el cliente acepta."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: facturapi
skillSlugs: ["cotizaciones"]
---
## Cuándo usarlo

- Facturas en México con Facturapi (CFDI 4.0) y cada cotización la armas a mano: alcance en párrafos, precio suelto y sin las cláusulas que te protegen si el trabajo cambia.
- Quieres que cada cotización salga con las mismas barandas — validez, exclusiones, forma de pago — sin reescribir el boilerplate ni olvidar una cláusula cada vez.
- La propia ficha del conector usa este trabajo como ejemplo de lo que sabe hacer: *"Crea una factura borrador para XABI010101: dos horas de consultoría a $850 más IVA."*

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Facturapi (el conector)** es el MCP de la comunidad de TerminalSync sobre la API v2 de Facturapi: con tu Secret Key, el agente lee clientes (búsqueda por texto) y facturas CFDI con sus partidas, y crea clientes (Facturapi valida el RFC contra el SAT) y facturas. Con llave de pruebas nada llega al SAT; con llave de producción, timbrar exige tu confirmación aparte porque un CFDI timbrado solo se corrige con nota de crédito. Una factura en `status: draft` no timbra ni pide confirmación.
- **Cotizaciones (la skill)** convierte tu alcance en partidas — solo lo que vendiste, nada que suene razonable y nadie pidió — con ventana de validez, exclusiones explícitas y condiciones de pago desde lo que tú digas (anticipo, hitos, plazo). Nunca inventa un precio que no le diste: si falta, pregunta. Cierra con un veredicto 0–100 de qué tan protegida está la cotización y el único hueco de mayor impacto.

**Un ejemplo real:** *"Cotízale a XABI010101 dos horas de consultoría a $850 más IVA, válidas 15 días, 50% de anticipo."* El agente consulta al cliente en Facturapi — RFC y régimen fiscal reales, no tipeados a mano —, la skill arma la cotización con sus barandas, y el resultado aterriza como factura borrador en tu Facturapi, lista para timbrar cuando el cliente acepta.

## Cómo usarlo

1. Instala el Plugin y conecta Facturapi con tu Secret Key del dashboard (`sk_test_...` para probar, `sk_live_...` para producir).
2. Describe el trabajo: alcance, precio o tarifa, y cómo quieres que te paguen. Si falta precio, alcance o condiciones, la skill pregunta en vez de rellenar con un default inventado.
3. Fija el precio con historial, no de memoria: pídele al agente las facturas anteriores de ese cliente antes de dictar la tarifa.
4. Cuando el cliente acepta, pide convertir el borrador en factura final — con llave de producción el agente te pide confirmar el timbrado antes de que llegue al SAT. Revisa el borrador antes de autorizar.

## Por qué el combo funciona

La skill sola es una buena plantilla trabajando sin datos: el RFC del cliente, su régimen fiscal y lo que le facturaste antes no los tiene, y pide lo que falta en vez de inventarlo. El conector solo ve registros — no sabe qué es una cotización protegida ni qué cláusulas te cubren. Juntos: la cotización nace con los datos reales del cliente y las barandas que te protegen, y aterriza donde ya facturas en lugar de quedarse en un documento suelto.

## Límites

- Facturapi no tiene objeto "cotización": lo más cercano es la factura CFDI en `status: draft`, que no timbra ni llega al SAT hasta que tú la conviertes. El borrador necesita el cliente registrado con su RFC (el conector puede crearlo, con el RFC validado por el SAT); para un prospecto sin RFC, la cotización es un documento que envías tú.
- No hay catálogo de productos en esta versión del conector — la referencia de precio sale del historial de facturas (`list_invoices` / `get_invoice`) o de lo que tú le dictes. La skill nunca inventa un precio que no le diste.
- Timbrar es irreversible: un CFDI timbrado solo se corrige con nota de crédito. Con llave `sk_live_` el servidor exige el argumento de confirmación aparte antes de llamar a Facturapi — trata el timbrado como una decisión por factura.
- Con una llave de pruebas (`sk_test_`) las facturas nunca llegan al SAT ni consumen folios: úsala para probar el flujo completo antes de pasar a producción.
- Es un MCP de la comunidad de TerminalSync sobre la API oficial de Facturapi: no es de Facturapi ni está avalado por ellos. El veredicto de la skill puntúa qué tan protegido está el documento, no si el cliente acepta el precio — y no sustituye a tu contador en el régimen fiscal que aplique a cada cliente.

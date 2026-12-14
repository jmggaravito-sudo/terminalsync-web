---
name: Quipu
logo: /plugins/quipu.svg
category: operations
status: available
tagline: "El conector ve qué facturas quedaron sin pagar y la skill redacta el cobro que cada una merece."
description: "Junta el conector de Quipu (MCP de la comunidad de TerminalSync sobre la API v1 de Quipu: tus contactos, facturas de ingreso y asientos) con Cobros Vencidos (convierte la lista de vencidos en una escalera de recordatorio → seguimiento firme → aviso final, dentro de tus condiciones), para que el cobro arranque del registro de la factura en Quipu — a quién, cuánto hace y por cuánto — en lugar de tu memoria."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: quipu
skillSlugs: ["cobros-vencidos"]
---
## Cuándo usarlo

- Trabajas en España y llevas tu facturación con Quipu (getquipu.com), y los clientes que pagan tarde viven en tu cabeza: quién debe, desde cuándo y qué le dijiste la última vez.
- Quieres que el seguimiento escale por pasos — recordatorio amable, seguimiento firme con plazo, aviso final — según cuán atrasada esté cada factura y quién sea el cliente, en lugar de un solo correo enojado para todos.
- La propia ficha del conector usa este trabajo como ejemplo de lo que sabe hacer: *"Encuentra la clienta Fisioterapia Ana y dime si tiene facturas sin pagar."*

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Quipu (el conector)** es el MCP de la comunidad de TerminalSync sobre la API v1 de Quipu: con tus credenciales de la integración API v1 (App ID, App secret y el slug de tu cuenta), el agente lee tus contactos (filtrables por NIF, tipo o país), tus facturas con sus líneas (búsqueda por texto y por periodo) y tus asientos. Leer no pide confirmación.
- **Cobros Vencidos (la skill)** convierte tu lista de vencidos en una escalera de mensajes: el recordatorio amable (días 1–7), el seguimiento firme con plazo (semanas 2–4) y el aviso final (pasado un mes) — cada uno con el número de factura, el monto, el vencimiento y los días de atraso. Pide lo que falta (contacto previo, condiciones acordadas) en vez de inventarlo, y nunca inventa intereses, recargos ni consecuencias legales que no estén en tus condiciones.

**Un ejemplo real:** *"¿A quién le sigo debiendo estar cobrando? Redacta el seguimiento de cada una."* El agente busca en Quipu las facturas que quedaron sin pagar — por cliente o por periodo, como en el ejemplo de la propia ficha —, la skill separa a quién le toca el empujón y a quién la nota firme, y redacta cada mensaje con los montos y las fechas reales. El envío lo haces tú.

## Cómo usarlo

1. Instala el Plugin y conecta Quipu con tus credenciales de la API v1 (Configuración → Integraciones → API v1 → Activar → Credenciales).
2. Pregunta qué facturas siguen sin pagar. El agente las lee de tu cuenta de Quipu en lugar de que tipes la lista a mano.
3. Dale a la skill lo que el registro de la factura no muestra: qué ya le dijiste a ese cliente y las condiciones de pago que acordaron. Pide lo que falta en vez de llenar el hueco con algo verosímil.
4. Revisa cada mensaje redactado — monto, número y fechas contra tu factura real — y envíalo tú desde tu correo o WhatsApp. Este conector no envía nada por ti.

## Por qué el combo funciona

La skill por sí sola redacta a ciegas — su propia ficha dice que la IA no ve tu sistema de facturación, así que la lista de vencidos llega de tu memoria. El conector por sí solo ve las facturas, pero te las muestra: no te dice qué decirles. Juntos: el cobro arranca del registro real (quién debe, cuánto hace, por cuánto) y cada cliente recibe el mensaje que corresponde a su grado de atraso.

## Límites

- Este conector no envía nada: no hay herramienta de envío ni de recordatorio. La skill redacta la escalera completa y tú la envías desde tu propio correo o WhatsApp — trata cada envío como una decisión por factura.
- Encontrar los vencidos es búsqueda, no un filtro dedicado: `list_invoices` lista facturas por texto (`q`) y por periodo (`period`), y `get_invoice` trae cada una con sus líneas. El agente localiza las pendientes por cliente o por periodo, como muestra el ejemplo de la propia ficha — si tienes muchas, pídelas mes a mes o cliente por cliente.
- Leer es gratis; facturar no es este trabajo. El conector puede crear contactos y facturas de ingreso (siempre con confirmación, porque cada factura queda registrada en el libro bajo las reglas de Veri*Factu), pero un cobro no crea una factura nueva: la factura ya existe. Este pack solo lee.
- La skill nunca promete que el cliente va a pagar, y no amenaza con consecuencias que no estén en tus condiciones. Para una deuda seria es una ayuda de redacción — no un abogado ni una empresa de cobranza.
- Es un MCP de la comunidad de TerminalSync sobre la API oficial de Quipu: no es de Quipu/TeamSystem ni está avalado por ellos. Lo que el agente ve está acotado por la cuenta de Quipu que conectes.

---
name: Bird
logo: /plugins/bird.svg
category: communication
status: available
tagline: "La escalera de cobro redactada y enviada por el canal donde tu cliente sí lee: WhatsApp, SMS o email."
description: "Junta el conector de Bird (MCP oficial de Bird: el email, SMS y WhatsApp de tu negocio por OAuth) con Cobros Vencidos (tu lista de facturas vencidas convertida en recordatorio amable → seguimiento firme → aviso final), para que cada cliente reciba el mensaje que corresponde a su grado de atraso por el canal en el que de verdad lo lee — no un borrador que se queda en el chat."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: bird
skillSlugs: ["cobros-vencidos"]
---
## Cuándo usarlo

- Cobras a tus clientes por WhatsApp, SMS o email y el seguimiento de los que se atrasan vive en tu cabeza: quién debe, desde cuándo y qué le dijiste la última vez.
- Quieres que el seguimiento escale por pasos según cuán atrasado esté cada cliente — un empujón primero, una nota firme después, el aviso final al final — en lugar de un solo mensaje enojado para todos.
- Ya redactaste el reclamo alguna vez y se quedó en borrador, porque enviarlo a mano por cada cliente y por cada escalón es justamente lo que nadie hace.

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Bird (el conector)** es el MCP oficial hospedado de Bird (antes MessageBird): con el login de tu propia cuenta (sin pegar ninguna API key), el agente envía por tus canales reales — `email_send`, `sms_send`, `whatsapp_send`, uno por uno o en lote — revisa lo enviado y sus eventos de entrega, y usa tus contactos y tus plantillas para que el mensaje llegue al número o correo correcto. La propia doc de Bird lo describe: *"Send and receive across email, SMS, WhatsApp, and voice. One API, one contract"*.
- **Cobros Vencidos (la skill)** convierte tu lista de vencidos en una escalera de mensajes: el recordatorio amable (días 1–7 de atraso), el seguimiento firme con fecha límite (semanas 2–4) y el aviso final (más de un mes), cada uno con el número de factura, el monto, el vencimiento y los días de atraso. Pide lo que falta (contacto previo, condiciones acordadas) en vez de inventarlo, y nunca inventa intereses, recargos ni consecuencias legales que no estén en tus condiciones.

**Un ejemplo real:** *"Estos tres clientes me deben de hace dos semanas; mándales el recordatorio."* La skill redacta el seguimiento firme de cada uno con su monto y su fecha, el conector lo cruza con tus contactos de Bird y lo manda por WhatsApp o SMS al número correcto — y tú revisas cada mensaje antes de que salga.

## Cómo usarlo

1. Instala el Plugin y conecta Bird — sin API key; entras con tu propia cuenta y apruebas los permisos de tu sesión.
2. Pasa tus facturas vencidas: cliente, monto, fecha de vencimiento y qué contacto ya hubo (si hubo). Este pack no lee tu sistema de facturación — la lista la das tú, igual que pide la skill.
3. Revisa la escalera redactada: verifica que monto, número y fechas coincidan con tu factura real antes de enviar.
4. Envía por el canal de cada cliente: pídele al agente mandar el mensaje (`whatsapp_send`, `sms_send`, `email_send`) y confirma cada envío, o cópiatelo y envíalo tú.

## Por qué el combo funciona

La skill por sí sola es una buena redactora trabajando a ciegas — su propia ficha dice "la IA no ve tu sistema de facturación", y su salida son mensajes listos que alguien tiene que enviar uno por uno. El conector por sí solo sabe enviar por WhatsApp, SMS y email, pero no sabe qué decirle a un deudor ni cuándo subir el tono. Juntos: la escalera de cobro correcta para cada grado de atraso, entregada por el canal en el que tu cliente realmente contesta — el recordatorio por WhatsApp donde antes mandabas la cita, el email donde viven las facturas formales.

## Límites

- **La mitad de los datos la pones tú.** El conector de Bird ve tu mensajería (envíos, contactos, plantillas), no tu sistema de facturación: no hay una lista de facturas vencidas que el agente pueda leer de tu cuenta. La lista de vencidos entra por ti, con sus montos y sus fechas — y la skill pregunta lo que falta en vez de llenar el hueco con algo verosímil.
- **Enviar es una acción real.** Cada mensaje sale de verdad a un destinatario real y consume el crédito o coste de tu cuenta de Bird. La documentación del MCP de Bird no declara un paso de confirmación por envío — trata cada "mándalo" como una decisión por cliente, y revisa antes de ordenarlo.
- **Este trabajo no es una campaña.** La escalera es un mensaje calibrado por cliente y por etapa; las tools de envío en lote (`email_send_batch`, `sms_send_batch`) existen en el catálogo pero no forman parte de este job.
- **WhatsApp puede exigir plantilla aprobada** para recordatorios proactivos fuera de la ventana de atención: el conector documenta las tools de plantillas (`whatsapp_templates_*`) para crearlas y gestionarlas, y la aprobación depende del canal, no del agente.
- La skill nunca promete que el cliente va a pagar, y no amenaza con consecuencias que no estén en tus condiciones. Para una deuda seria es una ayuda de redacción — no un abogado ni una empresa de cobranza.
- Es un server hospedado por Bird (`mcp.bird.com`), no algo que corre en tu computadora: lo que el agente puede ver y hacer está acotado por lo que pediste, lo que aprobaste y lo que tu cuenta tiene — y puedes revocarlo cuando quieras en Connected apps.

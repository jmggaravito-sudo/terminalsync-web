---
name: Klaviyo
logo: /plugins/klaviyo.svg
category: marketing
status: available
tagline: "Redacta la secuencia de carritos abandonados y déjala donde tu tienda manda email de verdad."
description: "Junta el conector de Klaviyo (MCP oficial de Klaviyo: tus campañas, flujos, perfiles y reportes por OAuth) con Recuperación de Carritos Abandonados (escribe la secuencia primer empujón → manejo de la objeción → último aviso, con tu incentivo al final), para que la copy se redacte contra tus listas y templates reales y caiga en la plataforma que la envía — en lugar de un doc que nadie manda."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: klaviyo
skillSlugs: ["carrito-abandonado"]
---
## Cuándo usarlo

- La gente agrega al carrito en tu tienda y no termina, y el email de recuperación vive en un doc que nadie envía.
- Quieres la secuencia — primer empujón, manejo de la objeción, último aviso — escrita con tus reglas de incentivo, y armada en la herramienta que de verdad envía el email y el SMS de tu tienda.
- Ya corres el marketing de tu tienda en Klaviyo (campañas, flujos, segmentos) y quieres la copy de recuperación escrita contra tus listas y templates reales, no de memoria.

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Klaviyo (el conector)** es el MCP oficial hospedado de Klaviyo: con el login de tu propia cuenta (sin pegar ninguna API key), el agente lee el rendimiento de tus campañas, tus flujos, perfiles y segmentos, y redacta campañas de email nuevas contra tus listas y templates reales — ejemplos de la propia doc de Klaviyo: *"Create an email campaign promoting our Memorial Day sale"*, *"Find this customer's profile and add them to the VIP segment."*
- **Recuperación de Carritos Abandonados (la skill)** escribe la secuencia: un primer empujón mientras la intención está fresca, un segundo que atiende la objeción probable (costo de envío, confianza, talla), y uno final antes de que el carrito se enfríe — nombra el producto exacto, deja una sola acción clara, y solo agrega un incentivo si tú lo autorizas, en el último paso, no en el primero. Cierra con un veredicto 0–100 sobre la copy y los tiempos, no una proyección de plata recuperada.

**Un ejemplo real:** *"Escríbeme una recuperación de carrito en 3 pasos por email; envío gratis solo por encima de $50, nada más."* La skill redacta los tres mensajes dentro de ese límite; el agente los arma en una campaña de Klaviyo contra el segmento que le nombres, y la secuencia queda donde tu tienda envía.

## Cómo usarlo

1. Instala el Plugin y conecta Klaviyo — sin API key; entras con tu propia cuenta (la doc de Klaviyo reserva el server a roles Owner, Admin o Manager).
2. Pásale los carritos abandonados — qué había en cada uno y el contacto del cliente — más tu límite de incentivo y tus datos de envíos/devoluciones.
3. Pide la secuencia. La skill la redacta; revisa la copy y los tiempos sugeridos entre mensajes.
4. Pídele al agente dejarla en Klaviyo — una campaña armada contra tu lista y template reales — revísala ahí, y envíala tú.

## Por qué el combo funciona

La skill por sí sola escribe una buena secuencia que se queda en el chat. El conector por sí solo arma campañas pero arranca de una página en blanco. Juntos: la copy llega lista (el producto exacto, la objeción atendida, el incentivo al final) y cae en la plataforma desde donde tu tienda manda email y SMS — con tus segmentos, templates y reportes alrededor.

## Límites

- Los carritos los das tú: Klaviyo recibe los eventos de checkout desde la integración de tu tienda, pero la lista de tools documentada de este conector no tiene un objeto de carrito/checkout — la skill pregunta qué había en cada carrito en vez de ir a buscarlo.
- No se promete un flujo automático: las tools documentadas del conector leen flujos (`get_flows`) y crean campañas/templates (`create_campaign`, `create_email_template`) — cablear la secuencia como flujo automático con disparos por tiempo es trabajo de panel en Klaviyo. Este pack redacta la copy y arma la campaña.
- Crear una campaña es una escritura real: revisa antes de que algo salga a tu lista.
- La skill escribe para email, WhatsApp o SMS; Klaviyo envía email y SMS, así que la copy de WhatsApp se queda contigo.
- Es un server hospedado por Klaviyo (`mcp.klaviyo.com`), no algo que corre en tu computadora: lo que el agente puede ver y hacer está acotado por la cuenta que conectes.

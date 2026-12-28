---
name: Mercado Pago
logo: /plugins/mercado-pago.svg
category: marketing
status: available
tagline: "Sabe quién es tu mejor cliente — por los pagos que realmente hizo."
description: "Junta el conector de Mercado Pago (MCP oficial de Mercado Pago: busca tus pagos y órdenes con tu propio login) con RFM Segmentation (puntúa a cada cliente por recencia, frecuencia y gasto, dimensiona cada grupo y nombra una acción por segmento), para que tu lista de mejores clientes salga de los pagos que de verdad pasaron por tu cuenta y no de tu memoria."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: mercado-pago
skillSlugs: ["rfm-segmentacion"]
---
## Cuándo usarlo

- Te pagan por Mercado Pago y no sabes de verdad quién es tu mejor cliente — quién compra más seguido, quién gastó más, quién compraba y se apagó.
- Quieres tu base de clientes separada en grupos con una acción concreta cada uno (premiar, reactivar, dar la bienvenida) en lugar de mandarle la misma promo a todos.
- No llevas planilla de clientes: tu historial de compras vive dentro de tu cuenta de Mercado Pago.

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Mercado Pago (el conector)** es el MCP oficial hospedado de Mercado Pago: con el login de tu propia cuenta (sin pegar ninguna API key), el agente busca tus pagos (`search_payments`) y lee cualquiera en detalle (`get_payment`) — en cuentas de Argentina, Brasil, México, Chile, Colombia, Perú y Uruguay.
- **RFM Segmentation (la skill)** toma ese historial y puntúa a cada cliente de 1 a 5 en Recencia, Frecuencia y Monto — con los rangos de tus propios datos, no umbrales fijos — y los agrupa en segmentos con nombre claro (Campeones, Leales, En Riesgo, Hibernando…), dimensiona cada segmento por clientes y por participación en la facturación, y recomienda una acción por grupo. Cierra con un veredicto: un puntaje 0–100 de qué tan usable es la segmentación con tus datos, un semáforo (🟢 actuá / 🟡 cerrá los baches primero / 🔴 no hay datos de sobra), y el único segmento por el que empezar.

**Un ejemplo real:** *"¿Qué clientes no compran hace más de 60 días y qué hago con cada grupo?"* El agente lee los pagos de tu cuenta de Mercado Pago, la skill arma la vista por cliente que necesita (última compra, cuántas veces, total gastado), la segmenta y te entrega la acción por grupo.

## Cómo usarlo

1. Instala el Plugin y conecta Mercado Pago — sin API key; entras con tu propia cuenta.
2. Pide la segmentación: *"Segmenta mis clientes por RFM y dime qué hacer con cada grupo."* El agente arma la lista desde tus pagos en lugar de que la exportes a mano.
3. Revisa los rangos que usó y el semáforo del veredicto — la skill solo trabaja con tus datos, y marca lo que falta en vez de rellenarlo.
4. Empieza por el único segmento que señala como de mayor impacto; los otros grupos guardan su acción para cuando llegues a ellos.

## Por qué el combo funciona

La skill por sí sola es una analista fuerte esperando una lista que tendrías que exportar a mano — su propia ficha dice que necesita última compra, cantidad de compras y total gastado por cliente. El conector por sí solo ve los pagos, pero los reporta como transacciones, no como clientes. Juntos: el historial de compras que la skill necesita se arma desde los pagos que de verdad pasaron por tu cuenta, y la recomendación que vuelve está dimensionada con plata real.

## Límites

- **Los pagos no son un registro de ventas completo.** La segmentación cubre lo que se movió por tu cuenta de Mercado Pago; ventas en efectivo, otros rieles de pago u otros canales no aparecen ahí. El puntaje 0–100 del veredicto refleja exactamente eso — mide la calidad de los datos que pudo ver, no promete resultados.
- **La identidad del cliente depende de lo que traiga el registro del pago.** Donde un pago no identifica a un cliente, ese registro va al balde de "sin resolver" de la skill en lugar de adivinarse dentro del historial de alguien.
- Este pack lee. Las tools documentadas del server no incluyen cobrar, reembolsar ni mover dinero, y el tooling de integración que sí trae (webhooks, aplicaciones, credenciales, usuarios de prueba, quality checks) no forma parte de este trabajo.
- Mercado Pago marca como **Beta** el toolkit que publica este server — bajo desarrollo activo. Es un server hospedado por Mercado Pago (`mcp.mercadopago.com/mcp`), no algo que corre en tu computadora: lo que el agente ve está acotado por la cuenta que conectes, y la disponibilidad depende del país y de la elegibilidad de la cuenta.

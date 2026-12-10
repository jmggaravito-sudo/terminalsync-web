---
name: Wompi
logo: /plugins/wompi.svg
category: operations
status: available
tagline: "Cobra lo que está vencido — y revisa primero si la plata ya llegó."
description: "Junta el conector de Wompi (MCP de Wompi sobre el API oficial de Wompi: tus transacciones y links de pago, PSE/Nequi/Bancolombia) con Cobros Vencidos (la escalera recordatorio amable → seguimiento firme → aviso final, dentro de tus condiciones), para que no le cobres a un cliente que ya pagó — y cada recordatorio pueda llevar un link que se paga en un toque."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: wompi
skillSlugs: ["cobros-vencidos"]
---
## Cuándo usarlo

- Cobras en Colombia — PSE, Nequi, el botón de Bancolombia, tarjetas — y tu lista de vencidos vive en tu cabeza o en tu sistema de facturación.
- Antes de cobrarle a alguien quieres saber si su pago ya cayó, referencia por referencia.
- Quieres que cada recordatorio incluya una forma de pagar ahora mismo, no solo un "págame por favor".

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Wompi (el conector)** es un MCP de la comunidad TerminalSync sobre el API oficial de Wompi: lee los datos de tu comercio y tus transacciones con estado y método de pago ("¿cayó el pago de la referencia 12345?"), y — con tu confirmación — crea links de pago (nombre, monto, de un solo uso, vencimiento) listos para mandar por WhatsApp.
- **Cobros Vencidos (la skill)** convierte tu lista de vencidos en una escalera de mensajes — recordatorio amable, seguimiento firme con plazo, aviso final — calibrada según cuán atrasado esté cada cliente y tu relación con él. Pide lo que falta (número de factura, vencimiento, contacto previo) en vez de inventarlo, nunca amenaza con consecuencias que no estén en tus condiciones, y te dice cuándo el caso ya es para un abogado o una empresa de cobranza.

**Un ejemplo real:** *"¿La referencia 12345 está pagada? Si no, redacta el recordatorio que se merece."* El agente revisa primero la transacción en Wompi — si sigue pendiente, la skill redacta el mensaje que corresponde a su grado de atraso, con un link de un solo uso por el monto exacto, listo para pegar en el WhatsApp.

## Cómo usarlo

1. Instala el Plugin y conecta Wompi con tus llaves de comercio (comercios.wompi.co → Desarrollo → Programadores). Las llaves `test` se quedan en sandbox: no se mueve plata real.
2. Pásale tus facturas vencidas: cliente, monto, número de factura, vencimiento y cualquier contacto hasta ahora — Wompi no guarda tus facturas, así que esa lista la das tú.
3. Pídele al agente revisar cuáles de verdad cayeron en Wompi antes de cobrarle a alguien.
4. Revisa cada mensaje redactado y envíalo tú — pide un link de pago por cliente si quieres que el "¿cómo le pago?" quede a un toque.

## Por qué el combo funciona

La skill redacta bien pero no ve tu plata: su propia ficha te pide revisar montos y fechas contra tu sistema de facturación antes de enviar. El conector ve las transacciones pero escribe mensajes genéricos. Juntos: no le cobras a un cliente que ya pagó, la escalera corresponde al grado de atraso de cada uno, y el mensaje lleva un link por el monto exacto en lugar de un "hazme la transferencia a esta cuenta".

## Límites

- Wompi no guarda tus facturas: la lista de vencidos, los números de factura y los vencimientos los das tú, y la skill pregunta lo que falta en vez de llenar el hueco con algo verosímil.
- Wompi no envía mensajes: cada recordatorio lo mandas tú por tu propio WhatsApp o email. El conector crea el link; el envío es tuyo.
- Crear un link de pago es una escritura real: el conector pide tu confirmación antes de crearlo, y el link lleva el monto que le pusiste.
- No forma parte de este trabajo: reembolsos, desembolsos de payouts, datáfonos o cobros directos — el conector no los hace.
- Este es un proyecto de la comunidad TerminalSync, no construido ni avalado por Wompi: habla con el API oficial de Wompi usando tus llaves de comercio, que quedan cifradas en TerminalSync Secrets.

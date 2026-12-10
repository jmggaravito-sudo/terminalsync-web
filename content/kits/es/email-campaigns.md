---
name: Kit de Campañas de Email
logo: /logos/ts-kit.svg
category: marketing
status: available
tagline: "Planifica el envío, crea la creatividad, llega a tu lista real y lee qué hizo — el loop recurrente de email a clientes en un solo kit."
description: "Un bundle de marketing coherente para el dueño de negocio que corre sus campañas de email y SMS en Brevo: escribe el brief de la campaña, produce las piezas visuales en Canva, arma la audiencia y envía desde Brevo, y después lee el reporte para alimentar el próximo envío."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: brevo
    reason: "Tiene la audiencia y el resultado: listas y segmentos de contactos, la campaña de email o SMS que sale hacia ellos, y el reporte de la campaña que cierra el loop — la capa de ejecución y medición de cada envío, corriendo sobre tu cuenta real de Brevo."
  - kind: connector
    slug: canva
    reason: "Hace la creatividad que el email necesita antes de salir: genera o edita el banner y sus variantes desde tus propios assets de marca y los exporta en el formato que la campaña acepta, para que el envío no salga como texto plano."
  - kind: skill
    slug: doc-coauthoring
    reason: "Convierte cada envío en un artefacto planificado — audiencia, oferta, mensaje, formato, fecha de envío y la métrica que define el éxito — que se mantiene entre campañas, así el próximo brief arranca de lo que mostró el último reporte y no de una página en blanco."
---
## Para quién es

El dueño de negocio o el equipo de marketing de una persona que ya corre su email marketing en Brevo — retail, ecommerce, servicios locales, educación, gastronomía. El trabajo recurrente que cubre este kit es la campaña: la newsletter, la promoción, el aviso de temporada que sale a tu lista cada semana o cada mes.

Úsalo cuando el envío es un apuro: la oferta vive en tu cabeza, el banner se hace una hora antes, la audiencia es "todos", y nadie mira qué hizo la última campaña de verdad.

## Qué te ayuda a hacer

El kit cubre el loop de una campaña, desde la decisión hasta el reporte:

- **Planificarlo**: para quién es la campaña, la oferta, el mensaje, el formato (email o SMS), la fecha de envío y la métrica que va a definir el éxito — por escrito en un brief, no improvisado.
- **Crear la creatividad**: el banner y sus variantes generados o editados en Canva desde tus propios assets de marca, exportados en el formato que la campaña acepta.
- **Llegar a la lista y enviar**: revisar el segmento en Brevo, armar la campaña, revisar lo que se va a mandar y programar el envío.
- **Leerlo y volcarlo**: el reporte de la campaña — qué abrió, qué clickeó, qué funcionó — alimenta el próximo brief, así cada envío arranca de evidencia y no de opinión.

El resultado esperado: las campañas dejan de ser apuros improvisados y se vuelven un loop repetible — **planificar → creatividad → enviar → leer → ajustar** — con registro de qué decidiste y por qué.

## Qué incluye

### Conectores

- **Brevo** — la audiencia y el envío. Lee tus contactos, listas y segmentos; crea y envía campañas de email o SMS; y reporta lo que hizo una campaña. Preguntale *"¿Cuántos contactos tengo y cómo se reparten entre mis listas?"* o *"¿Cómo performó mi última campaña de email?"* — son ejemplos documentados por la propia Brevo. Se conecta con un token MCP de Brevo; todo lo que cambia tu cuenta pasa antes por un paso de confirmación.
- **Canva** — la capa creativa. Genera y edita diseños y los exporta (PNG, PDF, JPG y más) desde tu propia cuenta de Canva y sus assets de marca — *"Exportá este diseño como PNG para la newsletter"* es el ejemplo del propio conector. Se conecta con tu login de Canva en el navegador; sin pegar ninguna API key.

### Skills

- **Doc Co-Authoring** — el plan. Guía el brief de la campaña por brief → outline → borrador → revisión: audiencia, oferta, mensaje, formato, fecha de envío, métrica de éxito y qué dijo el último reporte — mantenido como documento vivo entre envíos en vez de reescrito de cero cada vez.

## Cómo usarlo

1. Instala el kit y conecta las dos cuentas: Brevo con un token MCP (**Account > SMTP & API > API Keys** → *Generate a new API key* con el toggle **Create MCP server API key**), y Canva con tu login del navegador.
2. Arranca por el plan, no por el envío: pídele a Doc Co-Authoring el brief de la campaña — audiencia, oferta, mensaje, formato, fecha, métrica de éxito — y pásale los números de la última campaña si los tenés.
3. Hacé la creatividad en Canva: *"Genera un banner para esta promoción y expórtalo como PNG para la newsletter."*
4. Armá y enviá en Brevo: *"Crea una campaña de email para mi lista de newsletter con esta oferta"* — revisá la campaña que redacta y programá el envío. Las confirmaciones hacen de gate sobre las acciones que cambian tu cuenta.
5. Después del envío, leé el reporte: *"¿Cómo performó mi última campaña de email?"* — y volcá la respuesta en el próximo brief. En un trimestre te queda el registro de qué enviaste, por qué y qué hizo.

## Por qué estas piezas van juntas

El kit sigue el loop de una campaña, no una pila de herramientas de marketing:

- Doc Co-Authoring guarda **la decisión** — el brief que dice para quién es y qué se considera éxito, mantenido entre campañas.
- Canva guarda **la creatividad** — las piezas visuales que el email necesita, hechas de tus propios assets de marca en vez de un banner genérico puesto a último momento.
- Brevo guarda **la audiencia y el resultado** — las listas y segmentos a los que va la campaña, el envío mismo, y el reporte que cierra el loop.

Sin el brief, el envío es una improvisación de la que no se puede aprender; sin la creatividad, el plan sale como texto plano; sin Brevo, nada llega a una lista real y nada se mide. Por separado son tres pasos desconectados; juntos, un solo camino cubre el loop: **planificar el envío → crear la creatividad → enviar a la lista → leer el reporte → planificar el próximo.**

Es deliberadamente distinto de los otros kits de marketing: el Kit de campañas y SEO para marketing arma conceptos de avisos y audita búsqueda; el Kit de Estudio Creativo para Avisos y Redes genera imágenes para pauta pagada; el Kit de Contenido SEO corre el pipeline de blog orgánico. Este kit es el **canal propio** — tu lista, tu envío, tu reporte — que ninguno de los otros toca.

## Límites

- **Requiere Brevo.** Si tu email marketing corre en otra plataforma, no hay nada para conectar — este kit no tiene ancla equivalente para ella.
- **El token MCP de Brevo es potente.** La propia guía de Brevo advierte, textual, que *"grants full read/write access to your account"* — otorga acceso completo de lectura y escritura a tu cuenta, sin scopes, y el conector llega al server hospedado de Brevo con él. La app pone un gate de confirmación sobre las escrituras, pero revisá lo que el agente va a hacer antes de un envío o de un cambio masivo de contactos — y mantené el token fuera de cualquier lugar donde no va.
- **Algunas funciones de Canva dependen del plan**: redimensionar diseños en Pro+, brand kits y autofill de plantillas en Enterprise. En el plan gratis, algunas operaciones de marca pueden no estar disponibles.
- **No hace crecer la lista.** La captura de leads, el trabajo de deliverability (reputación de remitente, configuración de dominio) y qué segmento apuntar son decisiones tuyas — Brevo puede ejecutar el segmento que definís; decidirlo no es trabajo del kit.
- **Sin promesas de resultado.** Las aperturas, los clics y las ventas dependen de tu lista y de tu oferta; el reporte te dice qué pasó, no qué va a pasar la próxima vez.
- **No es pauta ni SEO.** Para conceptos de avisos, auditorías de búsqueda o el pipeline de contenido orgánico, usá los otros kits de marketing.

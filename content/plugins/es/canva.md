---
name: Canva
logo: /plugins/canva.svg
category: marketing
status: available
tagline: "Cada diseño que hace tu agente sale con tu marca, no genérico."
description: "Junta el conector de Canva (MCP oficial de Canva: generación, edición, exportación y gestión de assets de marca con tu propia cuenta de Canva) con Brand Guidelines (convierte el material de marca que tengas en una ficha de marca que se aplica de verdad), para que los diseños que te produce el agente sigan tus colores, tu tipografía y tu tono en lugar de inventarlos."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: canva
skillSlugs: ["brand-guidelines"]
---
## Cuándo usarlo

- Haces posts, volantes, presentaciones o piezas de campaña en Canva, y cada uno empieza con una discusión sobre cuál azul es el tuyo de verdad.
- Quieres que el agente te produzca el próximo diseño — pero con tu marca, no con los colores que un prompt genérico alcanza a elegir.
- Tu marca vive en material disperso (una guía, tu sitio, posts pasados, un volante viejo) y no en un sistema de diseño que alguien mantenga.

## Qué hace

Junta dos piezas que se refuerzan, en una sola instalación:

- **Canva (el conector)** es el MCP oficial hospedado de Canva: con el login de tu propia cuenta (sin pegar ninguna API key), el agente genera, edita y encuentra diseños, trabaja con tus assets y archivos de marca, y exporta el resultado (PDF, PNG, JPG, PPTX, MP4).
- **Brand Guidelines (la skill)** arma una ficha de marca antes de cualquier salida — colores con sus valores exactos, tipografía con un fallback, reglas de tono en palabras simples, y una lista explícita de sí/no — a partir del material que le des, y aplica esos valores a lo que produce. Lo que no le diste queda marcado como "sin definir": nunca elige un color o una fuente y te lo presenta como tu marca.

**Un ejemplo real:** *"Genera un post para la promo de esta semana."* El agente produce el diseño en Canva siguiendo la ficha — tu color primario, tu tipografía, tus sí/no — en lugar de una suposición con buena pinta, y lo exporta listo para publicar. Si un borrador se desvía ("este título usa #1A73E8, tu primario es #0B5CFF"), la skill señala el elemento exacto que rompió la marca.

## Cómo usarlo

1. Instala el Plugin y conecta Canva — sin API key; entras con tu propia cuenta.
2. Dale a la skill tu material de marca: pega el texto de la guía, describe tus colores y tu tono, o señala material donde se vea la marca.
3. Revisa primero la ficha de marca que devuelve — ahí es donde corriges un valor que leyó mal ("el gris es #6B7280, no ese").
4. Pide el diseño: "haz el volante", "genera el post de esta semana", "expórtalo en PNG para el newsletter".

## Por qué el combo funciona

El conector solo puede producir diseños, pero "hazme un post" sin reglas de marca cae donde cae el default genérico. La skill por sí sola escribe una ficha de marca cuidadosa que nunca llega a un lienzo real. Juntos: los diseños se generan en Canva siguiendo la ficha, y el borrador que se desvía recibe el elemento exacto que lo rompió — en el archivo que sí publicas.

## Límites

- **Los Brand Kits dependen del plan de Canva, y este pack no los promete.** La documentación del propio conector dice que los brand kits y las plantillas con autofill son features de Canva Enterprise. En los demás planes el agente *sigue* tu ficha de marca al generar — no escribe la ficha dentro de un Brand Kit de Canva.
- La skill trabaja con el material que le des: no ve tus archivos de logo, no puede verificar la licencia de una fuente, y lo dice en vez de fingirlo. Un logo, packaging o pieza para imprenta sigue necesitando un diseñador.
- Algunas operaciones de diseño también dependen del plan — el resize, en particular, es feature de Canva Pro+ según la documentación del conector; el agente choca con la misma pared que tu propia cuenta.
- Generar y editar pasa por tu cuenta de Canva con tu propio nivel de acceso: lo que el agente puede tocar es lo que tú puedes, y algunas capacidades dependen de tu plan.

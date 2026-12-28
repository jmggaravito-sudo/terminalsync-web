---
name: Kit de Analítica de Producto
logo: /logos/ts-kit.svg
category: operations
status: available
tagline: "Preguntale a tus números qué hicieron los usuarios esta semana, decidí qué corregir o lanzar, y dejá una minuta que el equipo pueda ejecutar."
description: "Un bundle coherente para el fundador o dueño de un producto web que corre el loop semanal de números en PostHog: ver qué hacen los usuarios sin abrir dashboards, decidir qué cambia, dejar la revisión por escrito y poner al equipo al tanto."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: posthog
    reason: "Tiene los números reales del producto — altas y tendencias, conversión de funnels, cohortes de retención, feature flags activos, experimentos y los errores que la gente pega de verdad — consultables en lenguaje común por el MCP oficial de PostHog, para que la revisión semanal corra sobre lo que pasó y no sobre lo que alguien recuerda."
  - kind: skill
    slug: doc-coauthoring
    reason: "Convierte las respuestas de cada semana en el artefacto recurrente del oficio — una minuta de números de producto con qué cambió, qué se frenó y qué se decidió — para que las decisiones sobrevivan al chat y la semana siguiente arranque de un documento vivo y no de cero."
  - kind: skill
    slug: internal-comms
    reason: "Lleva las decisiones a la gente que les toca cumplirlas — un rollout de flag, un experimento de pricing, un bug que salta la fila — como nota clara para el equipo con qué cambia y qué le toca a cada uno, en vez de un link al dashboard que nadie abre."
---
## Para quién es

El fundador o dueño de un producto web — un SaaS, un marketplace, una app con usuarios reales — que mide el uso en PostHog pero no es la persona que arma los dashboards. El oficio recurrente que cubre este kit es el loop semanal de números de producto: qué hicieron los usuarios, dónde se caen y qué debería cambiar por eso.

Usalo cuando las preguntas que se repiten son *"¿cuánta gente se registró esta semana?"*, *"¿dónde se frena el funnel?"*, *"¿vuelven los usuarios?"* y *"¿qué está rompiéndose para más gente?"* — y la respuesta honesta de hoy es o abrir PostHog y recorrer gráficos que nunca hay tiempo de mirar, o preguntarle al desarrollador y esperar.

## Qué te ayuda a hacer

Este kit cubre el loop de una revisión de producto, desde la pregunta hasta la decisión y la gente que le toca cumplirla:

- **Verlo**: altas por día, conversión de funnels, cohortes de retención, qué feature flags están activos y los errores top de la semana con cuántos usuarios afecta cada uno — preguntado en lenguaje común, respondido con los datos reales.
- **Decidirlo**: abrir un flag para una porción de usuarios, armar el experimento del cambio que estás evaluando o priorizar el error que afecta a más gente — dentro de lo que tu clave de PostHog tiene permitido.
- **Dejarlo por escrito**: una minuta semanal o mensual de producto — los números, qué cambió, qué decidiste, qué vigilar — que sobrevive al chat.
- **Comunicarlo**: cuando la revisión cambia algo, el equipo se entera como una nota clara — qué se lanzó, para quién, qué mirar — y no como un silencio seguido de ticket de soporte.

El resultado esperado: la revisión deja de depender de que alguien acuerde abrir PostHog y se vuelve un loop repetible — **ver → decidir → dejar por escrito → comunicar.**

## Qué incluye

### Conectores

- **PostHog** — los números del producto y las palancas. Consulta tendencias y funnels en lenguaje común ("¿cuántos usuarios únicos se registraron en los últimos 7 días, por día?"), lee cohortes de retención, dashboards, flags activos, experimentos y error tracking, y puede crear flags y experimentos cuando decidís actuar. Conecta con una personal API key de PostHog acotada a tu cuenta.

### Skills

- **Doc Co-Authoring** — el artefacto de la revisión. Acompaña la minuta semanal o mensual por brief → esquema → borrador → revisión, manteniendo números, decisiones y preguntas abiertas consistentes entre ediciones, para que mes a mes refines un documento vivo en vez de arrancar de nuevo.
- **Internal Comms** — la mitad que va al equipo. Redacta la nota que tu equipo necesita cuando la revisión decide algo — un rollout, un cambio de prioridad, un experimento que conviene conocer — con audiencia, tono y qué-cambia-para-vos, en vez de reenviar un gráfico.

## Cómo usarlo

1. Instalá el kit y conectá PostHog: creá una personal API key en los ajustes de PostHog con el preset MCP Server, pegala una vez cuando el Lab la pida — queda guardada cifrada y viaja como header de autenticación del server. Lo que el agente puede ver o hacer queda acotado por esa clave.
2. Primera mirada de la semana: *"¿Cuántos usuarios únicos se registraron en los últimos 7 días, por día?"* Después la fuga: *"¿Dónde se caen los usuarios entre el registro y el checkout?"*
3. El paseo de salud: *"¿Cuáles son los 5 errores top de mi proyecto esta semana y a cuántos usuarios afecta cada uno?"* — esa es tu fila, ordenada por radio de impacto y no por quién se queja más fuerte.
4. Decidí y actuá cuando la respuesta lo pide: *"Creá un feature flag llamado 'new-checkout-flow' habilitado para el 20% de los usuarios"* o armá el experimento de la página de precios. Las escrituras pasan por un paso de confirmación antes de cambiar nada.
5. Cerrá el loop: pedile a Doc Co-Authoring la minuta de producto — números, decisiones, qué vigilar — y cuando algo cambió para el equipo, pedile a Internal Comms la nota y compartila donde tu equipo realmente lee.

## Por qué estas piezas van juntas

El kit sigue el loop real de correr los números de un producto, no una pila de herramientas de analítica:

- PostHog tiene **lo que los usuarios hicieron de verdad** — y lleva las acciones en las que termina una revisión, de un rollout de flag a un experimento.
- Doc Co-Authoring convierte las respuestas en **el registro** — una minuta con estructura que sobrevive a la semana.
- Internal Comms hace que las decisiones **lleguen al equipo** — un rollout que la gente entiende en vez de un flag que nadie notó.

Instaladas por separado, tenés buenas respuestas en una ventana de chat que se cierra y se evapora, y un equipo que se entera del rollout cuando se entera soporte. Instaladas juntas, un solo camino cubre el loop: **preguntarle a los datos → decidir → dejar la minuta → poner al equipo al tanto.**

Comparte sus dos skills con los demás kits para dueños, pero el terreno es otro: Database Insights le hace preguntas SQL a tu base cruda — tablas y esquemas, sin primitivas de usuario; Small Business Finance mira la plata. Este kit corre sobre uso de producto — usuarios, funnels, retención, errores — y termina en decisiones de producto, no en un artefacto contable.

## Límites

- **Requiere PostHog.** Si tu producto no manda eventos a PostHog, no hay nada que conectar; este kit no tiene ancla equivalente en otra plataforma de analítica.
- **No instrumenta tu app.** Agregar eventos y propiedades al código es trabajo de desarrollador — este kit lee y actúa sobre los datos que tu app ya manda, no crea el tracking.
- **No es tu plata.** Facturación y contabilidad viven en los kits de finanzas; números de uso y números de dinero responden preguntas distintas y este kit cubre solo los primeros.
- **No es marketing de canales pagos.** El reporte de pauta y las métricas de campañas necesitan un conector de ads que este kit no incluye; para campañas, usá los kits de marketing.
- **La configuración necesita una clave**: una personal API key de PostHog (con el preset MCP Server). El server está hospedado por PostHog — es un proxy a tu proyecto que no almacena tus datos de analítica; todo lo que el agente puede ver o cambiar queda acotado por los scopes de la clave. Los proyectos de la UE deberían usar el endpoint de la UE.
- **Las escrituras tocan el proyecto en vivo.** Crear flags y experimentos cambia lo que ven los usuarios; el agente confirma antes de escribir, pero decidir *si* se abre el rollout sigue siendo decisión del dueño.

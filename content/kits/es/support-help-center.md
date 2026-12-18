---
name: Kit de Centro de Ayuda
logo: /logos/ts-kit.svg
category: support
status: available
tagline: "Miná las conversaciones que tus clientes de verdad mandan, escribí los artículos de ayuda que las responden, y poné al equipo al tanto de lo que se repite."
description: "Un bundle de soporte coherente para quien atiende la bandeja de Intercom de una pyme: leer las conversaciones reales, detectar lo que se repite, convertirlo en artículos del centro de ayuda que el cliente resuelve solo, dejar notas internas donde corresponden y poner al equipo al tanto de los temas de la semana."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: intercom
    reason: "Tiene la evidencia y la superficie de publicación — busca conversaciones, contactos y empresas para encontrar lo que los clientes de verdad preguntan, revisa qué dice ya el centro de ayuda, y después crea o actualiza artículos y deja notas internas (visibles solo para el equipo) justo donde ocurrió la conversación."
  - kind: skill
    slug: doc-coauthoring
    reason: "Lleva el artículo de ayuda por brief → outline → borrador → revisión a partir de evidencia real de conversación — un documento largo estructurado construido sobre lo que dijeron los clientes, no una respuesta genérica tipeada de memoria en una sola pasada."
  - kind: skill
    slug: internal-comms
    reason: "Convierte los temas recurrentes de la semana en un brief para el equipo — qué preguntan más los clientes, qué quedó documentado, qué necesita un arreglo de política o de producto — en vez de dejar el patrón atrapado en la bandeja de quien atiende."
---
## Para quién es

Quien atiende la bandeja de soporte de un negocio que corre sobre Intercom — muchas veces el dueño con el sombrero de soporte puesto, o el primer empleado de soporte. El trabajo recurrente que cubre este kit: la misma manojo de preguntas entra semana tras semana, y cada una se responde conversación por conversación.

Úsalo cuando el estado honesto de hoy sea: el centro de ayuda está desactualizado o vacío, escribiste la misma explicación cinco veces este mes, y nadie fuera de soporte sabe con qué están peleando de verdad los clientes.

## Qué te ayuda a hacer

El kit cubre el loop de la bandeja al centro de ayuda y del centro de ayuda al equipo:

- **Ver lo que se repite**: buscar conversaciones por cliente, empresa o tema, y leer lo que la gente pregunta con sus propias palabras.
- **Revisar lo que ya está documentado**: buscar y leer los artículos del centro de ayuda que ya tenés, así arreglás el desactualizado en vez de duplicarlo.
- **Escribir la respuesta una vez**: redactar el artículo que falta con Doc Co-Authoring, revisarlo y crearlo — o actualizar el viejo — en tu centro de ayuda.
- **Dejar la marca**: agregar una nota interna a la conversación apuntando al artículo nuevo, así la próxima respuesta lo reutiliza.
- **Poner al tanto al equipo**: los temas de la semana — qué apareció más, qué quedó documentado, qué necesita un arreglo de política o de producto — como un brief interno sobre el que se actúa, no un ticket reenviado.

El resultado esperado: un centro de ayuda que crece de preguntas reales, y un equipo que ve el patrón en vez de adivinar por anécdota.

## Qué incluye

### Conectores

- **Intercom** — las dos mitades del loop. Lee conversaciones, contactos, empresas y artículos por el MCP oficial; escribe donde el trabajo aterriza — crea y actualiza artículos del centro de ayuda, y deja notas internas que solo ve tu equipo (atribuidas al admin que autorizó la conexión). Login en el navegador, sin pegar token en TerminalSync.

### Skills

- **Doc Co-Authoring** — el proceso del artículo. Un artículo de ayuda es un documento largo y estructurado — problema, pasos, política, casos borde — y este lo lleva por brief → outline → borrador → revisión a partir de la evidencia de conversación que le des, manteniendo los detalles consistentes entre rondas.
- **Internal Comms** — la mitad que llega al equipo. Redacta el brief semanal de temas — lo más preguntado, lo recién documentado, lo que sigue abierto — con audiencia y tono calibrados, así el patrón llega al equipo en vez de quedarse en la bandeja.

## Cómo usarlo

1. Instala el kit y conecta Intercom con tu login — una autorización en el navegador; lo que el agente puede ver y cambiar queda acotado por tu cuenta de Intercom.
2. Encontrá el patrón: *"Busca las conversaciones de las últimas dos semanas sobre tiempos de envío y resume lo que la gente de verdad pregunta."*
3. Revisá lo que ya tenés: *"¿Qué artículos de ayuda tenemos sobre reembolsos y qué dicen hoy?"*
4. Escribí la respuesta una vez: dale a Doc Co-Authoring la evidencia de las conversaciones y pedile el artículo — problema, pasos, política, casos borde. Revisá el borrador antes de que salga a ningún lado.
5. Publícalo donde vive: *"Crea un artículo del centro de ayuda con este borrador"* (o *"actualiza el artículo de devoluciones con esto"*), y después *"Agrega una nota interna a estas conversaciones apuntando al artículo nuevo."*
6. Cerrá la semana con Internal Comms: el brief de temas — qué preguntaron más los clientes, qué documentaste, qué sigue necesitando una decisión — compartido donde tu equipo de verdad lee.

## Por qué estas piezas van juntas

El loop es evidencia → artefacto → equipo:

- Intercom tiene **la evidencia** — qué preguntan los clientes, con sus palabras — y **la superficie de publicación**: el centro de ayuda donde viven las respuestas, más las notas internas que amarran cada conversación a su artículo.
- Doc Co-Authoring convierte la evidencia en **el artefacto** — un artículo estructurado con una pasada de revisión de verdad, en vez de una respuesta de una sola vez.
- Internal Comms convierte el patrón en **conocimiento del equipo** — el brief que decide qué se documenta y qué necesita un arreglo de producto o de política.

Sin el conector, los artículos se escriben a partir de suposiciones sobre lo que preguntan los clientes. Sin el proceso de escritura, queda un borrador que nadie revisa. Sin el brief, el patrón se queda en la cabeza de una persona y el equipo sigue respondiendo lo mismo de a un ticket por vez.

Lo que no es, a propósito: un kit de redacción de respuestas. El MCP de Intercom no puede responder a clientes — la respuesta se queda con vos en Intercom — así que este kit construye contenido de autoservicio y notas internas, no respuestas al cliente. Tampoco es `docs-and-team-comms`, que redacta documentos internos en Notion y anuncios para tu propio equipo; la salida de este kit es conocimiento para clientes construido desde conversaciones de soporte reales.

## Límites

- **Requiere Intercom.** Si tu bandeja corre en otro lado, no hay nada que conectar; este kit no tiene ancla equivalente para otro helpdesk.
- **No puede responder a clientes.** El MCP no tiene tool de respuesta — a propósito, responder se queda con vos en Intercom. Este kit es para contenido de autoservicio y notas internas.
- **Las notas internas son solo internas.** Las ve tu equipo, el cliente nunca las ve, y quedan atribuidas al admin que autorizó la conexión.
- **Publicar escribe tu centro de ayuda.** Crear y actualizar artículos son escrituras reales — revisá el borrador antes de publicar; el conector no impone una pantalla de confirmación.
- **No es triage de tickets.** La gestión de la cola, los SLA y las asignaciones se quedan en las herramientas propias de Intercom — este kit no corre la bandeja.
- **El alcance sigue tu aprobación OAuth.** El agente ve y hace lo que la cuenta que autorizó puede ver y hacer.

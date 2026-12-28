---
name: Kit de Herramientas Propias
logo: /logos/ts-kit.svg
category: dev
status: available
tagline: "Cuando la herramienta que tu negocio usa no tiene conector acá, construyelo: un server MCP para el API, una skill para el saber cómo, y un repo que mantenga los dos."
description: "Un bundle dev coherente para el desarrollador u operador técnico que necesita una herramienta de asistente que el marketplace no vende: armar el conector MCP que falta contra el API real, empaquetar el saber recurrente como skill y versionar ambos en un repo de GitHub para que el trabajo itere en vez de evaporarse."
marketplaceSource: "terminalsync"
items:
  - kind: skill
    slug: mcp-builder
    reason: "El proceso de construcción de la pieza que falta — armar un server MCP contra un API real, definir sus tools, manejar auth y errores, y probarlo — para que el conector se escriba como funcionan los servers de verdad y no a puro intento."
  - kind: skill
    slug: skill-creator
    reason: "El proceso de empaquetado de la otra mitad — convertir el saber de cómo tu empresa usa esa herramienta en un SKILL.md que el asistente carga, para no volver a explicar el mismo criterio en cada sesión."
  - kind: connector
    slug: github
    reason: "La casa que el trabajo necesita — el código del server y la skill viven en un repo, se commitean y se revisan, y quedan a mano cuando el API cambia o aparece un hueco nuevo, para que la herramienta se mantenga en vez de morir después del primer chat."
---
## Para quién es

El desarrollador u operador técnico de una empresa chica cuya herramienta del día a día — el CRM, el sistema de facturación, el ERP, el API interno por donde pasa todo — no tiene conector en el marketplace. El oficio recurrente que cubre este kit es cerrar ese hueco uno mismo: construir el conector que falta, empaquetar el saber que lo rodea y mantener los dos.

Usalo cuando la frustración que se repite es *"el asistente es muy bueno, pero no puede tocar nuestro sistema real"* — y la opción de hoy es esperar a que alguien publique el conector o escribir el pegamento a mano, sin nada que muestre cómo.

## Qué te ayuda a hacer

Este kit cubre el loop de producir una herramienta que el asistente pueda usar, desde el hueco hasta la pieza funcionando y el lugar que la mantiene:

- **Construir el conector**: armar un server MCP contra el API real de la herramienta — definir las tools que el flujo necesita, manejar autenticación y errores, y probar el server antes de confiarle nada.
- **Empaquetar el saber**: capturar cómo tu empresa usa realmente esa herramienta — los campos que importan, los pasos que tienen que pasar en orden, lo que nunca se debe tocar — como una skill que el asistente lleva a cada sesión.
- **Mantenerlo vivo**: commitear el server y la skill a un repo, revisar los cambios antes de que entren, y volver al código cuando el API cambia o aparece un hueco nuevo.

El resultado esperado: la integración que falta deja de ser un deseo bloqueado y se vuelve un activo mantenido — **construir → empaquetar → versionar.**

## Qué incluye

### Skills

- **MCP Builder** — la mitad de construcción. Acompaña armar y refinar un server MCP para un API real: diseño de tools, esquemas, auth, manejo de errores y el pase de testing que separa una demo de algo que podés dejar corriendo.
- **Skill Creator** — la mitad de empaquetado. Guía convertir el saber recurrente en una skill bien estructurada — qué entra, qué queda afuera, cómo debería activarse — para que el asistente no solo tenga la herramienta sino que sepa cómo la usa tu equipo.

### Conectores

- **GitHub** — donde vive el resultado. El código del server y el archivo de la skill se commitean, se ramifican y se revisan en un repo, que es lo que vuelve mantenible la herramienta: el próximo cambio arranca del control de versiones, no de una transcripción perdida.

## Cómo usarlo

1. Instalá el kit y conectá GitHub para que el trabajo tenga dónde caer; creá el repo de tu herramienta antes de escribir código.
2. Nombrá el hueco en una línea: el sistema, las acciones que el asistente debería poder tomar y lo que jamás debe pasar. Ese es el brief.
3. Pedile a MCP Builder que arme el server contra la documentación real del API de ese sistema — tools, auth, errores — y corré su pase de testing antes de conectar nada real.
4. Pedile a Skill Creator que empaquete el saber del flujo: qué debería hacer siempre el asistente alrededor de esa herramienta y qué debe negarse a hacer.
5. Commiteá el server y la skill al repo, revisá el diff como cualquier otro código y conectá las piezas en tu setup. Cuando el API cambie o el flujo crezca, el repo es donde arranca el arreglo.

## Por qué estas piezas van juntas

El kit sigue el loop real de producir una integración que funciona, no una pila de herramientas dev:

- MCP Builder cubre **la herramienta** — un server que de verdad habla con el sistema y se prueba antes de confiarse.
- Skill Creator cubre **el criterio** — la parte del flujo que vive en la cabeza del equipo, capturada donde el asistente la puede usar.
- GitHub cubre **el después** — el control de versiones es lo que convierte un script de una vez en algo que sobrevive al próximo cambio de API.

Instaladas por separado, podés construir un server y nunca capturar el saber, o capturar el saber sin nada que lo ejecute, y en ambos casos el trabajo vive en una ventana de chat. Instaladas juntas, un solo camino cubre el loop: **construir el conector → empaquetar el saber → mantener ambos en el repo.**

Nada más en el catálogo cubre este oficio: los otros kits dev asumen que las piezas ya existen (Code Review & Triage trabaja sobre código que ya tenés, Ship a Supabase App lanza una app sobre conectores existentes). Este es para el caso en que la pieza misma es lo que falta.

## Límites

- **Produce código, no un ítem del catálogo.** Lo que construyas corre en tu propio setup; entrar al marketplace de TerminalSync es un proceso aparte y revisado — este kit no publica nada por vos.
- **Asume un API contra el cual construir.** Si el sistema de destino no tiene API (software solo de escritorio, un proceso en papel), no hay nada que armar; el kit no puede automatizar algo que no se puede alcanzar.
- **El conector de GitHub necesita un personal access token** con scope de repo; todo lo que puede leer o escribir queda acotado por ese token. Mantené el trabajo en un repo que controles y nunca pegues datos reales de clientes ni secretos en el código o la skill — probá contra sandboxes y placeholders.
- **Probarlo antes del uso real es responsabilidad tuya.** La skill MCP Builder incluye un pase de testing, pero un server que escribe sobre un sistema vivo de la empresa conviene probarlo primero solo-lectura, por vos, antes de que el asistente dependa de él.
- **Es un trabajo dev.** Si nadie en el equipo lee código, este kit no es la respuesta — lo que corresponde es documentar la necesidad para el Connector Loop o contratar el medio día de desarrollo que lleva.

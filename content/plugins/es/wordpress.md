---
name: WordPress
logo: /plugins/wordpress.svg
category: marketing
status: available
tagline: "Posts que suenan a ti, redactados directo en tu sitio."
description: "Combina el conector de WordPress (redacta y publica posts y páginas en tu sitio WordPress vía la REST API) con Brand Voice (extrae tu voz de escritura a partir de 3–5 muestras reales y la aplica a cada post que redacta), para que el post que llega a tu sitio esté escrito en tu voz en vez del tono genérico de la IA — y quede como borrador hasta que tú digas publicar."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: wordpress
skillSlugs: ["brand-voice"]
---
## Cuándo usarlo

- El sitio de tu negocio corre en WordPress y el blog es lo que siempre se atrasa: "habría que postear sobre eso" nunca se convierte en un post.
- Todo borrador que te escribe la IA suena a IA genérica con tu nombre puesto, y lo corriges a mano antes de que suba nada.
- Sabes exactamente cómo escribes — oraciones cortas, una forma particular de abrir, cosas que nunca dirías — pero nunca lo pusiste por escrito donde el agente pueda usarlo.
- Quieres los posts redactados en tu sitio como borradores, y publicados solo cuando tú lo digas.

## Qué hace

Combina dos piezas que se refuerzan, en una sola instalación:

- **WordPress (el conector)** habla con la REST API de WordPress con una contraseña de aplicación (nunca tu login real): redacta un post o página y lo guarda en tu sitio — sus pedidos documentados incluyen *"draft a short post announcing our new home-delivery service"*, *"Write a 300-word post about why we switched to eco-friendly packaging, and save it as a draft"*, *"Publish the draft about the holiday hours"* y *"Draft three blog title ideas about our winter menu"*. Publicar pasa por un paso de confirmación en el desktop, y el control de qué se publica queda en tus manos.
- **Brand Voice (la skill)** toma de 3 a 5 muestras de tu propia escritura y extrae un perfil de voz concreto — ritmo de oración, vocabulario, cómo abres y cierras, lo que nunca dices — y lo aplica al post que redacta. Pide las muestras antes de escribir en tu nombre, y señala las líneas específicas del borrador que suenan a IA genérica en vez de a ti. Si le entregan escritura de una persona real que no se la dio, se niega a imitarla.

**Un ejemplo real:** *"Redacta un post sobre nuestro nuevo servicio de delivery — tono amable."* La skill convierte "tono amable" en tu voz de verdad (con las muestras que le diste), el conector guarda el post como borrador en tu sitio, y lo revisas ahí antes de que se publique.

## Cómo usarlo

1. Instala el Plugin y conecta tu sitio de WordPress — dirección del sitio, usuario, una contraseña de aplicación que creas en Usuarios → Perfil, y tu id de autor.
2. Pega de 3 a 5 muestras de tu propia escritura (posts pasados, correos a clientes, tu newsletter). La skill las pide antes de escribir en tu nombre — no adivina tu voz.
3. Pide el post. El borrador llega a tu sitio de WordPress, en tu voz.
4. Revísalo en tu sitio, corrige lo que marcaron las notas de desvío, y publica cuando suene a ti.

## Por qué funciona el combo

La skill sola te entrega un post en tu voz que después tienes que llevar a WordPress con copiar y pegar; el conector solo redacta en tu sitio con el tono que le pidas — incluido el tono genérico de IA, que es justo lo que hace que un blog muera. Juntos: la voz queda por escrito antes de que el post se redacte, y el borrador ya está en el lugar desde donde se va a publicar. No hay paso de transcripción entre "lo escribió el agente" y "está en mi sitio".

## Límites

- **El perfil de voz viene de muestras que pegas tú.** Este pack no afirma que el agente lea por su cuenta el historial de publicaciones de tu sitio para aprender tu voz — trae las muestras; la regla propia de la skill es pedir antes de escribir en tu nombre.
- **Publicar es una decisión.** Un borrador sigue siendo borrador hasta que lo publicas; el paso de publicación del conector en el desktop pide confirmación, y ese gate es del conector, no algo que este pack agregue. Lo que se publica en un sitio público lo decides tú.
- La skill escribe copy; no hace investigación de palabras clave, scoring de SEO ni trabajo técnico del sitio — el conector maneja posts y páginas, no tu tema, plugins ni infraestructura.
- El conector se conecta a un sitio de WordPress con las credenciales que le des, y puede hacer con tu sitio lo que ese usuario pueda — revoca la contraseña de aplicación desde tu perfil cuando quieras.
- La skill se niega a imitar a una persona real concreta con material que esa persona no te entregó — las muestras de la escritura de otro no son una voz que puedas tomar prestada.

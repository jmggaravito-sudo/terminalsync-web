---
name: Kit de Tienda Online y Cobros
logo: /logos/ts-kit.svg
category: ecommerce
status: available
tagline: "Corre la semana de tu tienda online — pedidos, stock, cupones — y revisa si la plata de verdad llegó, sin abrir dos paneles."
description: "Un bundle coherente para el dueño de una tienda online latinoamericana que vende con Tiendanube y cobra con Mercado Pago: lee los pedidos y el stock de la semana, lanza un cupón o promoción, ajusta precios e inventario, y cruza lo que vendió contra lo que le pagaron."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: tiendanube
    reason: "Tiene la tienda misma — pedidos y clientes para revisar, stock y precios para corregir, cupones y promociones para lanzar — así las preguntas de todos los días ('¿qué sigue sin pagar?', '¿qué se agotó?') se responden con los datos reales de la tienda y la promo del fin de semana sale viva sin abrir el panel de administración."
  - kind: connector
    slug: mercado-pago
    reason: "Cubre la mitad de la plata que el panel de la tienda no ve — busca los pagos detrás de las ventas de la semana, lee el estado de un pedido, revisa el historial de notificaciones — así '¿me pagaron lo que vendí?' deja de ser un adivinanza entre pestañas."
  - kind: skill
    slug: doc-coauthoring
    reason: "Escribe la ficha que un producto nuevo necesita antes de existir — la descripción redactada por outline → borrador → revisión a partir de los detalles que le des, en vez de un texto apurado tipeado directo en el administrador."
---
## Para quién es

El dueño de una tienda online en Latinoamérica cuyo negocio corre sobre Tiendanube — Nuvemshop en Brasil — y cobra por Mercado Pago. Ropa, hogar, alimentos, comercio especializado: el trabajo recurrente que cubre este kit es la semana de la tienda — qué vendió, qué sigue sin pagar, qué se está agotando, qué promoción lanzar y si la plata de verdad llegó.

Úsalo cuando el estado honesto de hoy sea: revisar pedidos y stock obliga a abrir el panel de administración, las preguntas de cobros obligan a abrir Mercado Pago en otra pestaña y cuadrar fechas a ojo, y las promos salen tarde porque nadie tuvo la hora de armarlas.

## Qué te ayuda a hacer

El kit cubre la semana de la tienda como un solo loop — vender, cobrar, reabastecer, promocionar:

- **Leer la semana**: pedidos filtrados por estado, pago, envío o cliente, y los clientes detrás de ellos.
- **Arreglar el catálogo**: corregir stock y precios (hasta 50 variantes en una sola actualización), publicar o despublicar productos, organizar categorías.
- **Lanzar la promo**: un cupón — incluido el de "solo primera compra" —, una promoción de envío gratis o una promoción automática, armados desde una frase en vez del panel.
- **Revisar la plata**: buscar los pagos detrás de las ventas de la semana, leer el estado de un pedido, revisar el historial de notificaciones — así "¿me pagaron?" tiene respuesta, no corazonada.
- **Escribir la ficha**: cuando sube un producto nuevo, Doc Co-Authoring redacta la descripción desde los detalles del ítem antes de crear nada.

El resultado esperado: la semana de la tienda corre con datos reales y la plata revisada — no con arqueología de paneles entre dos pestañas.

## Qué incluye

### Conectores

- **Tiendanube** — la tienda misma. Lee pedidos, clientes, productos, cupones, promociones, métodos de pago y envío; actualiza stock y precios en lote, publica o despublica productos, organiza categorías y crea cupones y promociones. Se conecta con el login de tu tienda en el navegador — sin pegar ninguna API key.
- **Mercado Pago** — la plata de verdad. Busca pagos y órdenes, lee el estado de un pago y revisa el historial de notificaciones que Mercado Pago viene reportando. Se conecta con tu login de Mercado Pago en el navegador — sin API key.

### Skills

- **Doc Co-Authoring** — la ficha del catálogo. Toma los detalles del ítem que le pases y lleva la descripción del producto por outline → borrador → revisión, manteniendo el alcance y los detalles consistentes, así lo que sale publicado lee como una página de producto escrita y no como un texto de una sola pasada.

## Cómo usarlo

1. Instala el kit y conecta los dos conectores — dos logins en el navegador: tu cuenta de tienda Tiendanube y tu cuenta de Mercado Pago. Lo que el agente ve y puede hacer queda acotado por los permisos de cada cuenta.
2. La lectura del lunes: *"Muéstrame los pedidos de los últimos 7 días y dime cuáles siguen sin pagar"* — y después la pasada de stock: *"¿Qué productos me quedan con menos de 5 unidades?"*
3. Arregla lo que toque: *"Actualiza el stock del producto 45678 a 100 unidades"* o una corrección en lote de hasta 50 variantes — revisa cada escritura antes de aprobar; el conector no impone una pantalla de confirmación por sí mismo.
4. Lanza la promo del fin de semana: *"Crea el cupón BIENVENIDA10 con 10% de descuento para la primera compra de un cliente"* o una promoción de envío gratis para la categoría que quieras empujar.
5. La revisión de la plata: *"Busca los pagos de esta semana y dime cuáles siguen pendientes"* y *"¿Cuál es el estado del pedido 1234567890?"* — cruza lo que reporta Mercado Pago contra lo que dice la tienda.
6. Producto nuevo: dale a Doc Co-Authoring los detalles del ítem, revisa el borrador y crea el producto con la ficha aprobada.

## Por qué estas piezas van juntas

Porque el trabajo vive cruzado entre dos sistemas que no se hablan entre sí:

- Tiendanube tiene **el registro de la tienda** — qué se pidió, qué hay en stock, qué está promocionado.
- Mercado Pago tiene **el registro de la plata** — qué se pagó de verdad, qué sigue pendiente, qué notificaciones entraron.
- Doc Co-Authoring cubre **el único paso de escritura** que el loop produce — la ficha que un producto nuevo necesita antes de existir.

La conciliación es el trabajo real del kit: la tienda dice que tres pedidos salieron sin pagar; Mercado Pago dice si la plata llegó. Ninguno de los dos conectores responde eso solo — por eso van en un mismo kit y no en dos installs separados. Por separado tenés un panel de tienda y un panel de pagos; juntos tenés el loop **leer la tienda → arreglar stock y promos → revisar la plata → escribir la ficha de lo nuevo**.

No es deliberadamente `ecommerce-storefront`, que corre una tienda Square — comercio físico con catálogo y pagos centrados en EE. UU. —, y tampoco son los libros: el P&L y el resumen mensual del dueño son trabajo de `small-business-finance`; este kit se queda en el piso de la tienda y el rail de cobros.

## Límites

- **Requiere las dos plataformas.** La mitad de tienda solo funciona si tu negocio corre en Tiendanube (Argentina, México, Chile, Colombia — o el endpoint aparte de Nuvemshop en Brasil), y la mitad de cobros solo con una cuenta de Mercado Pago (Argentina, Brasil, México, Chile, Colombia, Perú, Uruguay).
- **Mercado Pago lee y reporta.** Sus tools no incluyen cobrar, reembolsar ni mover plata — los reembolsos, reclamos y cancelaciones se hacen en tu panel de Mercado Pago.
- **El MCP de Mercado Pago es beta.** Su propio repositorio dice que las APIs y las interfaces pueden cambiar entre versiones; tomá los cambios de superficie como esperables.
- **Las escrituras necesitan tu revisión.** Las anotaciones de tools de Tiendanube ayudan al agente a decidir cuándo preguntar, pero no hay una pantalla de confirmación impuesta por el server — conectar tu tienda no es aprobación general para cambiarla.
- **Los borrados son irreversibles.** Preferí desactivar — un cupón con `valid=false`, un producto despublicado — en vez de borrar productos, categorías o cupones.
- **No hay creación de productos en lote.** Los productos se crean de a uno por llamada; el presupuesto de tools de la tienda es de 200 llamadas por ventana de 60 segundos, compartido por todas las conexiones a la misma tienda.
- **No es contabilidad.** El libro mayor, los impuestos y el resumen financiero mensual son trabajo de `small-business-finance` o `bookkeeping-tax-handoff` — este kit no cuadra tu contabilidad.

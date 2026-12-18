---
name: Kit de Operaciones de Tiendanube
logo: /logos/ts-kit.svg
category: ecommerce
status: available
tagline: "Corré la semana de tu tienda: pedidos, stock, cupones y los pagos que hay detrás — y dejá escrito qué cambió."
description: "Un bundle de ecommerce coherente para el dueño de una tienda latinoamericana que corre sobre Tiendanube: revisá los pedidos de la semana y los impagos, ajustá stock y precios, armá el cupón o la promoción, verificá en Mercado Pago qué se pagó de verdad, y dejá la semana registrada en una nota de revisión."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: tiendanube
    reason: "La tienda misma: pedidos filtrables por estado de pago y envío, actualización de stock y precios de hasta 50 variantes, productos, categorías, cupones y promociones — las palancas de la operación semanal, sobre los datos reales de tu tienda."
  - kind: connector
    slug: mercado-pago
    reason: "La plata que hay detrás de los pedidos: busca pagos y órdenes, ve cuáles siguen pendientes y lee el historial de notificaciones — así el 'impago' del panel de la tienda se puede cruzar contra lo que realmente se asentó en la cuenta de pagos."
  - kind: skill
    slug: doc-coauthoring
    reason: "Convierte los números de la semana en una nota de revisión de tienda — qué vendió, qué se agotó, qué cupones funcionaron, qué cambiar — que se mantiene entre semanas, así la próxima revisión arranca de la anterior y no de cero."
---
## Para quién es

El dueño u operador de una tienda online en Tiendanube — Argentina, México, Chile o Colombia (Nuvemshop en Brasil) — que además cobra con Mercado Pago. El trabajo recurrente que cubre este kit es la revisión semanal de la tienda: qué entró, qué está trabado, qué se agotó, qué conviene promocionar y qué se pagó de verdad.

Úsalo cuando las preguntas de la semana sean *"¿qué pedidos no fueron pagados?"*, *"¿de qué me estoy quedando sin stock?"*, *"¿funcionó el cupón?"* — y las respuestas de hoy signifiquen abrir el panel de la tienda, la cuenta de pagos y una planilla por separado.

## Qué te ayuda a hacer

El kit cubre el loop semanal de la tienda, de los números a las decisiones:

- **Ver la semana**: pedidos filtrados por estado, pago y envío; cuáles siguen impagos; qué productos están con stock bajo.
- **Arreglar lo que está mal**: actualizar stock y precios (hasta 50 variantes de una vez), publicar o despublicar un producto, ajustar categorías.
- **Armar la promoción**: crear el cupón (porcentaje, monto fijo, envío gratis o solo primera compra) o la promoción automática, y revisar qué está activo.
- **Chequear la plata**: buscar en Mercado Pago los pagos detrás de esos pedidos — cuáles están aprobados y cuáles siguen pendientes — y leer el historial de notificaciones para ver qué reportó la plataforma.
- **Dejarlo escrito**: una nota de revisión de tienda con qué vendió, qué se agotó, qué cupones funcionaron y qué cambiar la próxima semana.

El resultado esperado: la revisión de la tienda se vuelve un loop repetible — **pedidos → ajustes → promoción → pagos → nota** — en vez de un conjunto de paneles revisados de memoria.

## Qué incluye

### Conectores

- **Tiendanube** — el admin de la tienda. 28 tools en seis grupos sobre los datos reales de tu tienda: productos, categorías, pedidos y clientes, cupones, promociones y métodos de pago y envío. Se conecta con el login de tu cuenta de tienda en el navegador; sin pegar ninguna API key. Existen tools destructivas (borrar producto/categoría/cupón/promoción), así que tratá cada escritura como algo para revisar antes de aprobar.
- **Mercado Pago** — la cuenta de pagos. Busca pagos y órdenes, lee el estado de cada pago y el historial de notificaciones, con tu propio login de Mercado Pago. Es la capa de verificación: te dice qué se asentó de verdad — no cobra, no reembolsa ni mueve plata.

### Skills

- **Doc Co-Authoring** — el registro. Guía la nota de revisión semanal por brief → outline → borrador → revisión, manteniendo decisiones, números y preguntas abiertas consistentes semana a semana, así la revisión acumula en vez de evaporarse con la ventana del chat.

## Cómo usarlo

1. Instala el kit y conecta las dos cuentas con tus propios logins: Tiendanube (una conexión = una tienda) y Mercado Pago.
2. Mirá la semana: *"Muéstrame los pedidos de los últimos 7 días y decime cuáles siguen impagos."* Después *"¿Qué productos tienen menos de 5 unidades de stock?"*
3. Arreglá lo que esté mal: *"Actualiza el stock del producto 45678 a 100 unidades"* o *"Poné el precio de la línea de invierno en $X."* Revisá cada cambio antes de aprobarlo — las escrituras van a la tienda real.
4. Armá la promoción: *"Crea un cupón WELCOME10 con 10% de descuento para la primera compra de un cliente."* Chequeá primero qué ya está activo — *"¿Qué promociones están corriendo ahora?"*
5. Chequeá la plata: *"Busca los pagos de esta semana y decime cuáles siguen pendientes."* Cruzá los pedidos impagos del paso 2 contra lo que muestra Mercado Pago.
6. Cerrá la semana: pedíle a Doc Co-Authoring la nota de revisión de tienda — qué vendió, qué se agotó, qué cupones funcionaron, qué cambiar — y armá la de la semana siguiente encima.

## Por qué estas piezas van juntas

El kit sigue el loop semanal de correr una tienda, no una pila de herramientas de ecommerce:

- Tiendanube tiene **el estado de la tienda y las palancas** — pedidos, stock, precios, cupones, promociones — donde aterriza toda decisión operativa.
- Mercado Pago tiene **el lado de la plata** — los pagos detrás de esos pedidos, cuáles se asentaron y cuáles no, directo de la cuenta de pagos en vez del campo de estado de pago de la tienda.
- Doc Co-Authoring tiene **el registro** — la nota de revisión que convierte una semana de paneles en un documento que podés comparar contra la semana anterior.

Los dos conectores no son duplicados: Tiendanube sabe lo que dice el pedido; Mercado Pago sabe lo que hizo la plata. Una tienda puede mostrar "impago" mientras el pago ya está aprobado y asentándose, y los pagos que nunca pasaron por la tienda (ventas fuera de la plataforma) solo existen en Mercado Pago. Sin el chequeo de pagos, se persiguen pedidos que ya pagaron; sin el lado de la tienda, no hay nada que ejecutar; sin la nota, cada semana arranca de cero. Juntos: **leer la semana → ajustar la tienda → chequear la plata → dejar la revisión escrita.**

Es deliberadamente distinto del Kit de Tienda Ecommerce, que corre sobre Square para copy de catálogo y comunicación al staff. Este kit es el stack latinoamericano — Tiendanube como plataforma, Mercado Pago como rail de pagos — y su loop es la revisión operativa semanal (pedidos, stock, cupones, verificación de pagos), no las descripciones de producto.

## Límites

- **Requiere Tiendanube.** Las tiendas en Shopify, WooCommerce u otras plataformas no tienen ancla acá — este kit no tiene equivalente para ellas.
- **Tiendas brasileñas**: en Brasil la plataforma es Nuvemshop, con una dirección de server aparte en portugués. El conector del catálogo shipea el endpoint de Tiendanube (Argentina, México, Chile, Colombia); el dueño de una tienda Nuvemshop debería revisar la sección técnica de la ficha del conector antes de confiar en la conexión.
- **Las tools de Mercado Pago consultan — no mueven plata.** Las tools documentadas del server buscan pagos y órdenes y leen notificaciones; cobrar, reembolsar o cancelar se hace en el dashboard propio de Mercado Pago. Su toolkit además está marcado **Beta** por Mercado Pago, con interfaces que pueden cambiar entre versiones.
- **Los borrados son irreversibles.** Tiendanube expone tools de borrado para productos, categorías, cupones y promociones; su propia documentación recomienda desactivar (`valid=false`, `published=false`) en vez de borrar. Revisá cada acción destructiva antes de aprobarla.
- **Límites de tasa y tamaño**: 200 llamadas por tienda por ventana móvil de 60 segundos (las conexiones que comparten tienda comparten el contador), `create_product` un producto por llamada, actualizaciones de stock/precio de hasta 50 variantes por vez.
- **No es contabilidad.** La conciliación acá es operativa ("¿este pedido se pagó?"), no contable — para los libros, el resumen mensual o el paquete del contador, usá los kits de finanzas.
- **Sin promesas de resultado.** Si un cupón levanta las ventas lo responde el mercado; la nota registra qué pasó, no garantiza la semana que viene.

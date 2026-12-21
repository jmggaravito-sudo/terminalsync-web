---
name: Nuvemshop
logo: /connectors/nuvemshop.png
category: automation
markets: ["BR"]
status: available
simpleTitle: "Pregúntale a tu tienda de Nuvemshop qué se vende y qué falta"
simpleSubtitle: "MCP oficial de Nuvemshop: productos, stock, pedidos, clientes, cupones, promociones y temas por OAuth, sin pegar ninguna API key."
devTitle: "Conector MCP de Nuvemshop"
devSubtitle: "MCP oficial hospedado de Nuvemshop/Tiendanube (admin-mcp.nuvemshop.com.br) — catálogo, stock, pedidos, cupones, promociones y temas sobre OAuth."
ctaUrl: "https://www.nuvemshop.com.br"
tokenHelpUrl: "https://nuvemshop.dev/ai-agents/admin-mcp"
manifest:
  mcpServers:
    nuvemshop:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://admin-mcp.nuvemshop.com.br/mcp"]
affiliate: false
tagline: "Tu tienda de Nuvemshop, al alcance del agente"
originalAuthor: "Nuvemshop (Tiendanube)"
originalAuthorUrl: "https://nuvemshop.dev/ai-agents/admin-mcp"
license: "proprietary"
licenseUrl: "https://www.nuvemshop.com.br/termos-de-uso"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-21T00:00:00.000Z"
verifiedPackageVersion: null
---
**Nuvemshop** es la plataforma de comercio electrónico con la que los negocios de Brasil manejan su tienda online: catálogo, pedidos, clientes y promociones en un solo lugar. Es la marca que la plataforma Tiendanube usa en Brasil — el propio vendor documenta que el mismo server MCP *"é publicado em duas marcas"*, Nuvemshop para tiendas de Brasil (idioma por defecto pt-BR) y Tiendanube para Argentina, México, Chile y Colombia. El server MCP oficial de Nuvemshop le da a tu agente acceso directo a la administración de tu tienda — sin pegar ninguna API key en TerminalSync, solo con el login de la cuenta de tu tienda.

Le preguntas *"Muéstrame los pedidos de la última semana"* y el agente los trae directo de tu tienda. Le pides *"Crea un cupón BOASVINDAS10 con 10% de descuento"* y el cupón queda creado sin abrir el administrador. Además de consultar, el conector crea y actualiza productos, ajusta precios y stock en lote, publica o despublica productos, organiza categorías, arma promociones (incluido envío gratis) y hasta arma borradores de diseño de tu tienda para que los revises antes de publicar — siempre sobre los datos reales de tu tienda.

### Qué le puedes pedir

- *"Muéstrame los pedidos de la última semana y dime cuáles siguen sin pagar."*
- *"¿Qué productos me quedan con menos de 5 unidades de stock?"*
- *"Crea un cupón BOASVINDAS10 con 10% de descuento para la primera compra."*
- *"¿Cuáles son mis promociones activas y cuáles dan envío gratis?"*
- *"Pasame el link de vista previa del borrador del tema de la tienda."*

Antes de pedir al agente que cambie tu tienda, revisa y aprueba expresamente esa acción concreta. La [documentación oficial](https://nuvemshop.dev/ai-agents/admin-mcp) describe indicaciones para que el agente decida cuándo preguntar; esto no acredita una pantalla de confirmación obligatoria del servidor. Conectar tu tienda no autoriza todas las escrituras.

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa el login de la cuenta de tu tienda:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Nuvemshop en tu navegador y te pide autorizar el acceso a tu tienda.
3. Apruébalo con tu cuenta — una conexión corresponde a una sola tienda, y el conector solo puede ver y hacer lo que esa cuenta tenga permitido. La guía oficial está en [nuvemshop.dev](https://nuvemshop.dev/ai-agents/admin-mcp).

**Tiendas de LATAM:** fuera de Brasil la misma plataforma opera como Tiendanube, con su propia dirección del mismo server. El catálogo tiene el conector de Tiendanube por separado.

**Aviso honesto:** es un **server hospedado por Nuvemshop/Tiendanube** (`https://admin-mcp.nuvemshop.com.br/mcp`), no algo que corre en tu computadora. Lo que el agente puede ver o cambiar queda acotado por los permisos de la cuenta de tu tienda. El server gestiona datos de la tienda — catálogo, stock, pedidos, clientes, cupones, promociones, medios de pago y envío, y borradores de temas — y también incluye herramientas que borran (productos, categorías, cupones, promociones): esos borrados son irreversibles, y la propia documentación recomienda desactivar en lugar de borrar cuando quieras volver a usar algo. El uso tiene un límite de 200 llamadas por minuto por tienda.

--- dev ---

Nuvemshop (Tiendanube en LATAM) publica un **server MCP remoto oficial**, el Admin MCP, en su portal de desarrolladores ([nuvemshop.dev/ai-agents/admin-mcp](https://nuvemshop.dev/ai-agents/admin-mcp); overview en [/ai-agents/mcps](https://nuvemshop.dev/ai-agents/mcps)). Cada marca tiene su endpoint, con tools idénticas — *"As tools são idênticas; muda apenas a marca e o idioma padrão da loja"*:

- Nuvemshop (Brasil; idioma por defecto pt-BR): `https://admin-mcp.nuvemshop.com.br/mcp`
- Tiendanube (Argentina, México, Chile, Colombia; idioma por defecto es): `https://admin-mcp.tiendanube.com/mcp`

El manifiesto del catálogo usa el endpoint de **Nuvemshop**, que la doc oficial lista para clientes MCP genéricos (Cursor, agentes propios; el vendor también lo publica como conector oficial en el directorio de Claude y ChatGPT). La auth es OAuth con el login de la cuenta de la tienda: *"The connection uses OAuth: sign in with the store account and authorize access."* Cada conexión se vincula a una sola tienda (*"One connection = one store"*): la URL no incluye identificador de tienda — la autorización determina sobre qué tienda opera cada conexión.

TerminalSync hace de puente con el endpoint hospedado:

```
npx -y mcp-remote@latest https://admin-mcp.nuvemshop.com.br/mcp
```

**Smoke (2026-12-21):** `initialize` sin credenciales contra `https://admin-mcp.nuvemshop.com.br/mcp` → 401; `/.well-known/oauth-authorization-server` → 200 con registro dinámico de clientes (`/register`, PKCE `S256`, `client_id_metadata_document_supported`) y scopes por grupo de datos (`read_products`, `write_orders`, `read_customers`, `read_coupons`, `write_shipping`…). El puente `mcp-remote` llega a la pantalla de autorización (verificado con `smoke-remote-login`); el endpoint gemelo de Tiendanube ya había pasado el mismo smoke el 2026-10-15. Completar el login necesita una cuenta real de tienda, así que el flujo quedó verificado hasta la pantalla de consentimiento.

Son 37 tools en siete grupos; el comportamiento de cada una está tipado en la doc (lectura / escritura / destructiva):

- **Productos:** `search_products` (búsqueda textual y semántica, 10–20 resultados), `list_products` (50 por página) (lectura); `create_product` (1 producto por llamada, con variantes, imágenes y categorías), `update_product`, `update_stock_and_price` (hasta 50 variantes), `update_visibility` (hasta 20 productos) (escritura); `delete_product`, `bulk_delete_products` (hasta 20) (destructivas).
- **Categorías:** `list_categories` (lectura); `create_category`, `assign_categories`, `update_category_visibility` (escritura); `delete_category` (destructiva, borra subcategorías en cascada).
- **Pedidos y clientes:** `list_orders` (filtros por estado, pago, envío, cliente, número y fecha), `list_customers` (lectura).
- **Cupones:** `list_coupons`, `get_coupon_details` (lectura); `create_coupon` (porcentual, valor fijo o envío gratis; campo `first_consumer_purchase` para primera compra), `update_coupon` (desactiva con `valid=false`) (escritura); `delete_coupon` (destructiva).
- **Promociones:** `get_promotions`, `get_free_shipping_promotions`, `get_promotions_by_products` (lectura); `create_promotion` (automática, sin código), `update_promotion` (activa/desactiva con `published`) (escritura); `delete_promotion` (destructiva).
- **Pago y envío:** `get_payment_methods`, `get_shipping_methods` (lectura; esta última puede calcular costos y plazos reales con los datos de un carrito).
- **Temas:** `list_themes`, `get_theme`, `list_theme_files`, `get_theme_file`, `get_theme_structure`, `get_theme_preview_url` (lectura); `create_theme` (borrador nuevo con Ipanema), `clone_theme` (copia del tema publicado) (escritura); `update_theme_files` (destructiva — el contenido sobrescrito no se recupera; hasta 50 cambios por llamada).

**Temas:** las tools de temas editan **temas seccionables** (Ipanema) y trabajan siempre sobre un **borrador** — los visitantes no ven nada hasta que el dueño de la tienda publica desde el admin, cosa que el MCP no hace (*"Publicar temas"* está fuera del server, igual que borrar temas y hacer fork). En un tema sin fork, `update_theme_files` solo escribe en `templates/` y `config/settings_data.json`; los temas clásicos (`is_sectionable: false`) no se pueden leer ni editar — en ese caso el agente ofrece un borrador nuevo con Ipanema.

**Límites (documentados):** 200 llamadas a tools por tienda en una ventana móvil de 60 segundos (cuenta `tools/call`, no `tools/list`; las conexiones que comparten tienda comparten el contador; Admin y Storefront tienen contadores separados). Máximos por operación: `create_product` 1 producto — *"Admin MCP does not expose a bulk product creation tool"* —, `update_stock_and_price` 50 variantes, `update_visibility` y `bulk_delete_products` 20 productos, `list_products` 50 por página, `search_products` 10–20 resultados. La doc advierte no interpretar el límite como capacidad garantizada de crear 200 productos por minuto.

**Divulgación:** server hospedado que lee y escribe datos reales de la tienda; las tools `delete_*` son irreversibles y la doc recomienda desactivar cupones (`valid=false`) y promociones (`published=false`) en lugar de borrarlos. El Storefront MCP oficial (por tienda, `https://<dominio-de-la-tienda>/api/mcp`) es un server distinto, para acciones de compra del lado del comprador, y no forma parte de este conector. La página no menciona requisitos de plan.

Licencia: SaaS propietario (términos de uso, `nuvemshop.com.br/termos-de-uso`). Fuente: nuvemshop.dev/ai-agents/admin-mcp.

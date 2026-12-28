export interface AdminNavLink {
  slug: string;
  /** Set when the section is another site: it opens in a new tab. */
  url?: string;
  es: string;
  en: string;
}

export interface AdminNavGroup {
  es: string;
  en: string;
  links: AdminNavLink[];
}

/** The one list of admin sections. The sidebar and the home page read it, and
 *  adminNav.test.ts checks that every slug has a page. */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    es: "Ventas",
    en: "Sales",
    links: [
      { slug: "ops", es: "Prospectos", en: "Prospects" },
      { slug: "ops/redes", es: "Mis redes", en: "My networks" },
      { slug: "crm", url: "https://crm.terminalsync.ai/crm", es: "CRM", en: "CRM" },
      { slug: "ops/filtros", es: "Filtros de búsqueda", en: "Search filters" },
    ],
  },
  {
    es: "Clientes",
    en: "Customers",
    links: [
      { slug: "affiliates", es: "Afiliados", en: "Affiliates" },
      { slug: "launch-metrics", es: "Métricas", en: "Metrics" },
      { slug: "soporte", es: "Soporte", en: "Support" },
      { slug: "ops/feedback", es: "Sugerencias", en: "Feedback" },
      { slug: "comp", es: "Cuentas de cortesía", en: "Comp accounts" },
      { slug: "mercadopago", es: "Mercado Pago", en: "Mercado Pago" },
    ],
  },
  {
    es: "Producto",
    en: "Product",
    links: [
      { slug: "integraciones", es: "Integraciones", en: "Integrations" },
      { slug: "integraciones/por-pais", es: "Integraciones por país", en: "Integrations by country" },
      { slug: "ai-center", es: "Centro de IAs", en: "AI Center" },
    ],
  },
  {
    es: "Sistema",
    en: "System",
    links: [
      { slug: "automatizaciones", es: "Automatizaciones", en: "Automations" },
      { slug: "ops/reports", es: "Reportes de uso", en: "Usage reports" },
    ],
  },
];

/** The section a path belongs to. The longest match wins, so
 *  /admin/ops/feedback is "ops/feedback" and not "ops". */
export function activeAdminSlug(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "").split("/admin/")[1];
  if (!path) return null;
  const matches = ADMIN_NAV.flatMap((group) => group.links)
    .map((link) => link.slug)
    .filter((slug) => path === slug || path.startsWith(`${slug}/`));
  return matches.sort((a, b) => b.length - a.length)[0] ?? null;
}

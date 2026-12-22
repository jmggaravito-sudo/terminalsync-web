import type { Metadata } from "next";
import { SearchFilters } from "@/components/admin/prospects/SearchFilters";

export const metadata: Metadata = { title: "Admin · Filtros de búsqueda" };

export default async function SearchFiltersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <SearchFilters isEs={lang === "es"} />;
}

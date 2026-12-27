import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/content";
import { AdminAffiliatesClient } from "./AdminAffiliatesClient";

export const metadata: Metadata = { title: "Afiliados · TS Admin", robots: { index: false, follow: false } };

export default async function AdminAffiliatesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <AdminAffiliatesClient lang={lang} />;
}

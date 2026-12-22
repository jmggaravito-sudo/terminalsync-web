import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/content";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <AdminShell lang={lang} theme={getDict(lang).theme}>
      {children}
    </AdminShell>
  );
}

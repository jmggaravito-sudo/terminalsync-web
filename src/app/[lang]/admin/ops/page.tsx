import type { Metadata } from "next";
import { Suspense } from "react";
import { ProspectsBoard } from "@/components/admin/prospects/ProspectsBoard";

export const metadata: Metadata = { title: "Admin · Prospectos" };

export default async function ProspectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <Suspense fallback={null}>
      <ProspectsBoard isEs={lang === "es"} />
    </Suspense>
  );
}

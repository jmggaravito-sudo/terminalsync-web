import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/content";
import { AffiliateDashboardClient } from "./AffiliateDashboardClient";

export const metadata: Metadata = {
  title: "Panel de afiliado · TS",
  robots: { index: false, follow: false },
};

export default async function AffiliatePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense>
      {/* The theme defines the button colors this panel uses. */}
      <div className="landing-b-theme">
        <AffiliateDashboardClient lang={lang} />
      </div>
    </Suspense>
  );
}

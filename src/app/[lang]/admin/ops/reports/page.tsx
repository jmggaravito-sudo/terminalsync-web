import type { Metadata } from "next";
import { OpsReports } from "./OpsReports";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "es" ? "Admin · Reportes" : "Admin · Reports",
    robots: { index: false },
  };
}

export default async function OpsReportsPage({ params }: Props) {
  const { lang } = await params;
  return <OpsReports lang={lang} />;
}

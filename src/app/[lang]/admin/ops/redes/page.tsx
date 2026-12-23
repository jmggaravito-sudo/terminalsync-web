import type { Metadata } from "next";
import { MyNetworks } from "@/components/admin/prospects/MyNetworks";

export const metadata: Metadata = { title: "Admin · Mis redes" };

export default async function MyNetworksPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <MyNetworks isEs={lang === "es"} />;
}

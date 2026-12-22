import { notFound } from "next/navigation";
import { isLocale } from "@/content";
import { EmailsClient } from "./EmailsClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ lang: string }>;
}

/**
 * /[lang]/admin/emails — editor del welcome email del flujo n8n. Página
 * delgada; el Client component habla con /api/admin/emails con el Bearer del
 * admin (mismo gate que launch-metrics).
 */
export default async function EmailsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EmailsClient lang={lang} />;
}

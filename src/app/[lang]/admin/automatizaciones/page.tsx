import type { Metadata } from "next";
import { OpsDashboard } from "./OpsDashboard";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "es" ? "Admin · Automatizaciones" : "Admin · Automations" };
}

export default async function AutomationsPage({ params }: Props) {
  const { lang } = await params;
  const isEs = lang === "es";
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Automatizaciones" : "Automations"}</h1>
      <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
        {isEs
          ? "Qué hizo cada flujo de n8n, cuándo corrió y cuál está fallando."
          : "What each n8n flow did, when it ran and which one is failing."}
      </p>
      <div className="mt-6">
        <OpsDashboard lang={lang} />
      </div>
    </section>
  );
}

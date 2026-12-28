"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BarChart3, Copy, Download, Link2 } from "lucide-react";
import type { Locale } from "@/content";
import { authedFetch } from "@/lib/supabase/browser";

type Commission = { id: string; amount: number | string; status: string; created_at: string; payout_reference: string | null };
type Account = { affiliate_code: string; display_name: string | null; email: string | null; total_earned: number | string; total_paid: number | string };

const copy = {
  es: { title: "Panel de afiliado", subtitle: "Gana comisiones recurrentes por cada suscripción que recomiendes.", earned: "Total ganado", paid: "Total pagado", pending: "Pendiente", approved: "Aprobado", link: "Tu enlace de afiliado", copy: "Copiar", copied: "Copiado", history: "Historial de comisiones", export: "Exportar CSV", date: "Fecha", amount: "Monto", status: "Estado", reference: "Referencia", join: "Crear mi cuenta de afiliado", loading: "Cargando…", signIn: "Entrar y crear mi cuenta", error: "No se pudo cargar el panel. Inténtalo de nuevo." },
  en: { title: "Affiliate dashboard", subtitle: "Earn recurring commissions for every subscription you refer.", earned: "Total earned", paid: "Total paid", pending: "Pending", approved: "Approved", link: "Your affiliate link", copy: "Copy", copied: "Copied", history: "Commission history", export: "Export CSV", date: "Date", amount: "Amount", status: "Status", reference: "Reference", join: "Create my affiliate account", loading: "Loading…", signIn: "Sign in and create my account", error: "Could not load the dashboard. Try again." },
} as const;

export function AffiliateDashboardClient({ lang }: { lang: Locale }) {
  const t = copy[lang];
  const [account, setAccount] = useState<Account | null>(null);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "anon" | "missing" | "error">("loading");
  const invite = useSearchParams().get("inv");
  const [copySuccess, setCopySuccess] = useState(false);

  async function load() {
    setState("loading");
    try {
      const response = await authedFetch("/api/affiliate/me", { cache: "no-store" });
      if (response.status === 401) return setState("anon");
      if (response.status === 404) return setState("missing");
      if (!response.ok) return setState("error");
      const data = (await response.json()) as { account: Account; commissions: Commission[] };
      setAccount(data.account);
      setCommissions(data.commissions);
      setState("ready");
    } catch { setState("error"); }
  }

  useEffect(() => { void load(); }, []);

  const affiliateOrigin = typeof window === "undefined" ? "https://terminalsync.ai" : window.location.origin;
  const affiliateLink = account ? `${affiliateOrigin}/?ref=${account.affiliate_code}` : "";
  const stats = useMemo(() => ({
    pending: commissions.filter((c) => c.status === "pending").reduce((sum, c) => sum + Number(c.amount), 0),
    approved: commissions.filter((c) => c.status === "approved").reduce((sum, c) => sum + Number(c.amount), 0),
  }), [commissions]);
  const money = (value: number | string) => `$${Number(value).toFixed(2)}`;

  function exportCSV() {
    const csv = [[t.date, t.amount, t.status, t.reference].join(","), ...commissions.map((c) => [new Date(c.created_at).toLocaleDateString(lang), money(c.amount), c.status, c.payout_reference || "-"].join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = `affiliate-commissions-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(url);
  }

  if (state === "loading") return <main className="min-h-screen bg-[var(--color-bg)] px-5 py-20 text-center text-[var(--color-fg-muted)]">{t.loading}</main>;
  // Signing in must bring the invitation back with it.
  if (state === "anon") return <Welcome lang={lang} action={t.signIn} href={`/${lang}/login?next=${encodeURIComponent(`/${lang}/affiliate${invite ? `?inv=${invite}` : ""}`)}`} />;
  if (state === "missing") return <Welcome lang={lang} action={t.join} onAction={async () => { const response = await authedFetch("/api/affiliate/me", { method: "POST", body: JSON.stringify({ invite }) }); if (response.ok) void load(); else setState("error"); }} />;
  if (state === "error" || !account) return <Notice text={t.error} onRetry={() => void load()} />;

  return <main className="min-h-screen bg-[var(--color-bg)] px-5 py-12 text-[var(--color-fg)] md:px-8 md:py-16">
    <div className="mx-auto max-w-5xl">
      <header className="mb-8"><p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-soft)]">Terminal Sync</p><h1 className="text-3xl font-semibold tracking-tight text-[var(--color-fg-strong)]">{t.title}</h1><p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">{t.subtitle}</p></header>
      <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label={t.earned} value={money(account.total_earned)} /><Stat label={t.paid} value={money(account.total_paid)} /><Stat label={t.pending} value={money(stats.pending)} /><Stat label={t.approved} value={money(stats.approved)} /></div>
      <section className="mb-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 shadow-sm"><h2 className="mb-3 flex items-center gap-2 text-[16px] font-semibold text-[var(--color-fg-strong)]"><Link2 size={17} />{t.link}</h2><div className="flex flex-col gap-2 sm:flex-row"><input readOnly value={affiliateLink} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2.5 text-[13px] text-[var(--color-fg)]" /><button type="button" onClick={() => { navigator.clipboard.writeText(affiliateLink); setCopySuccess(true); setTimeout(() => setCopySuccess(false), 1800); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-accent-solid)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--color-accent-solid-hover)]"><Copy size={15} />{copySuccess ? t.copied : t.copy}</button></div><p className="mt-3 text-[12px] text-[var(--color-fg-muted)]">{account.affiliate_code}</p></section>
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 shadow-sm"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-[17px] font-semibold text-[var(--color-fg-strong)]"><BarChart3 size={18} />{t.history}</h2><button type="button" onClick={exportCSV} className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-strong)] px-3.5 py-2 text-[13px] font-medium hover:border-[var(--color-accent)]"><Download size={15} />{t.export}</button></div><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-[13px]"><thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]"><tr><th className="px-3 py-3">{t.date}</th><th className="px-3 py-3">{t.amount}</th><th className="px-3 py-3">{t.status}</th><th className="px-3 py-3">{t.reference}</th></tr></thead><tbody>{commissions.map((commission) => <tr key={commission.id} className="border-b border-[var(--color-border)] last:border-0"><td className="px-3 py-3">{new Date(commission.created_at).toLocaleDateString(lang)}</td><td className="px-3 py-3 font-semibold">{money(commission.amount)}</td><td className="px-3 py-3"><Status value={commission.status} /></td><td className="px-3 py-3 text-[var(--color-fg-muted)]">{commission.payout_reference || "-"}</td></tr>)}</tbody></table></div>{commissions.length === 0 && <p className="py-8 text-center text-[13px] text-[var(--color-fg-muted)]">—</p>}</section>
    </div>
  </main>;
}

function Stat({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-4"><p className="text-[12px] text-[var(--color-fg-muted)]">{label}</p><p className="mt-2 text-2xl font-semibold text-[var(--color-fg-strong)]">{value}</p></div>; }
function Status({ value }: { value: string }) { return <span className="rounded-full bg-[var(--color-accent-glow)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-accent-soft)]">{value}</span>; }
function Notice({ text, onRetry }: { text: string; onRetry: () => void }) { return <main className="min-h-screen bg-[var(--color-bg)] px-5 py-24 text-center text-[var(--color-fg)]"><p className="text-[18px] font-semibold text-[var(--color-fg-strong)]">{text}</p><button type="button" onClick={onRetry} className="mt-5 rounded-full border border-[var(--color-border-strong)] px-5 py-2.5 text-[13px] font-semibold">↻</button></main>; }

/** Terms published in legal/affiliates; the amounts are 30% of Pro and Max. */
const welcome = {
  es: {
    title: "Recomienda TS y gana el 30%",
    body: "Compartes tu link y recibes el 30% de cada pago, sin impuestos, mientras tu cliente siga suscrito.",
    points: ["Pro de $34 al mes: ganas $10,20 al mes por cliente.", "Max de $54 al mes: ganas $16,20 al mes por cliente.", "Tu link se recuerda durante 30 días.", "Te pagamos en los primeros 10 días del mes, desde $50 acumulados."],
    accept: "Al crear tu cuenta aceptas los",
    terms: "términos de afiliados",
  },
  en: {
    title: "Recommend TS and earn 30%",
    body: "Share your link and get 30% of every payment, before tax, for as long as your customer stays subscribed.",
    points: ["Pro at $34 a month: you earn $10.20 a month per customer.", "Max at $54 a month: you earn $16.20 a month per customer.", "Your link is remembered for 30 days.", "We pay within the first 10 days of the month, from $50 accumulated."],
    accept: "By creating your account you accept the",
    terms: "affiliate terms",
  },
} as const;

/** First screen for someone invited: what they get, before asking them to sign in. */
function Welcome({ lang, action, href, onAction }: { lang: Locale; action: string; href?: string; onAction?: () => void }) {
  const t = welcome[lang];
  const button = "mt-7 inline-flex rounded-full bg-[var(--color-accent-solid)] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[var(--color-accent-solid-hover)]";
  return (
    <main className="min-h-screen bg-[var(--color-bg)] px-5 py-16 text-[var(--color-fg)] md:py-24">
      <div className="mx-auto max-w-lg">
        <p className="mb-2 text-[13px] font-semibold text-[var(--color-accent-soft)]">TS</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-fg-strong)]">{t.title}</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[var(--color-fg-muted)]">{t.body}</p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-[15px] leading-relaxed">{t.points.map((point) => <li key={point}>{point}</li>)}</ul>
        {href ? <a href={href} className={button}>{action}</a> : <button type="button" onClick={onAction} className={button}>{action}</button>}
        <p className="mt-4 text-[13px] text-[var(--color-fg-muted)]">{t.accept} <a href={`/${lang}/legal/affiliates`} className="underline underline-offset-2">{t.terms}</a>.</p>
      </div>
    </main>
  );
}

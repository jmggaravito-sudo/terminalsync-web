import type { ReactNode } from "react";

export const inputCls =
  "h-9 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-panel)] px-3 text-[13px] text-[var(--color-fg)] outline-none focus:border-[var(--color-accent)]";

const variants = {
  primary: "bg-[var(--color-accent-solid)] text-white hover:bg-[var(--color-accent-solid-hover)]",
  plain: "border border-[var(--color-border-strong)] bg-[var(--color-panel)] text-[var(--color-fg)] hover:border-[var(--color-accent)]",
  quiet: "text-[var(--color-fg-muted)] hover:bg-[var(--color-panel-2)] hover:text-[var(--color-fg)]",
};

export function buttonCls(variant: keyof typeof variants = "plain") {
  return `inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]}`;
}

export function Tag({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "ok" | "wait" | "no" }) {
  const tones = {
    plain: "bg-[var(--color-panel-2)] text-[var(--color-fg-muted)]",
    ok: "bg-emerald-500/15 text-emerald-300",
    wait: "bg-amber-500/15 text-amber-300",
    no: "bg-red-500/15 text-red-300",
  };
  return <span className={`inline-flex max-w-full items-center truncate rounded-md px-2 py-0.5 text-[12px] ${tones[tone]}`}>{children}</span>;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--color-border)] py-2 text-[13px] last:border-0">
      <dt className="shrink-0 text-[var(--color-fg-muted)]">{label}</dt>
      <dd className="min-w-0 break-words text-right">{children}</dd>
    </div>
  );
}

export function SafeLink({ href, children }: { href: string | null; children: ReactNode }) {
  if (!href || !/^https?:\/\//i.test(href)) return <>—</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--color-accent)] underline-offset-2 hover:underline">
      {children}
    </a>
  );
}

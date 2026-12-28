import { ArrowDown } from "lucide-react";


/** Franja "Arrastra a tu sesión" del catálogo de Conectores. */
export function DragStrip({ lang }: { lang: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 md:px-6 pb-16">
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--color-accent)]/40 bg-[var(--color-accent)]/8 px-6 py-5 text-center text-[var(--color-accent)]">
        <ArrowDown size={18} strokeWidth={2.2} />
        <span className="text-[14px] font-semibold">
          {lang === "es"
            ? "Arrástralo a tu sesión en TS para instalarlo. Cero código."
            : "Drag it into your TS session to install it. Zero code."}
        </span>
      </div>
    </div>
  );
}

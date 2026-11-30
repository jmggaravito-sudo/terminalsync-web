"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

type Choice = "light" | "dark" | "system";
type Resolved = "light" | "dark";

const STORAGE = "terminalsync:theme";

function resolve(c: Choice): Resolved {
  if (c === "system") {
    return typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return c;
}

function apply(r: Resolved) {
  if (r === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.colorScheme = r;
}

export function ThemeToggle({
  labels,
}: {
  labels: { light: string; dark: string; system: string };
}) {
  const [choice, setChoice] = useState<Choice>("system");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE);
    const legacy = localStorage.getItem("ts-theme");
    const saved: Choice = stored === "light" || stored === "dark" || stored === "system"
      ? stored
      : legacy === "light" || legacy === "dark" || legacy === "system"
        ? legacy
        : "system";
    setChoice(saved);
    apply(resolve(saved));
  }, []);

  // Re-apply when OS theme changes and user hasn't overridden manually.
  useEffect(() => {
    if (choice !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => apply(resolve("system"));
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [choice]);

  function change(next: Choice) {
    setChoice(next);
    localStorage.setItem(STORAGE, next);
    localStorage.setItem("ts-theme", next);
    apply(resolve(next));
  }

  const options: { id: Choice; Icon: typeof Sun; label: string }[] = [
    { id: "light", Icon: Sun, label: labels.light },
    { id: "dark", Icon: Moon, label: labels.dark },
    { id: "system", Icon: Monitor, label: labels.system },
  ];

  return (
    <div
      className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] p-0.5"
      role="radiogroup"
    >
      {options.map(({ id, Icon, label }) => {
        const active = choice === id;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={active}
            aria-label={label}
            onClick={() => change(id)}
            title={label}
            className={`h-7 w-7 rounded-full flex items-center justify-center transition-all ${
              active
                ? "bg-[var(--color-accent)]/12 text-[var(--color-accent)]"
                : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg-strong)]"
            }`}
          >
            <Icon size={12} strokeWidth={2} />
          </button>
        );
      })}
    </div>
  );
}

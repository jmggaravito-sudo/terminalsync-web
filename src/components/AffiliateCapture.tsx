"use client";

import { useEffect } from "react";
import { affiliatesAllowed, browserStorage, CONSENT_EVENT, effectiveConsent, type ConsentCategories } from "@/lib/consent";

/** Remembers the affiliate in ?ref=, only with affiliate consent.
 *  public/consent.js does the same on the static home. */
export function AffiliateCapture() {
  useEffect(() => {
    const send = (ref: string | null) =>
      void fetch("/api/affiliate/click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref }) }).catch(() => {});
    const capture = () => {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) send(ref);
    };

    if (affiliatesAllowed(effectiveConsent(browserStorage()))) capture();
    const onChange = (ev: Event) => (affiliatesAllowed((ev as CustomEvent<ConsentCategories>).detail) ? capture() : send(null));
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);
  return null;
}

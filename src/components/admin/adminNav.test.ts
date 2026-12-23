import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADMIN_NAV, activeAdminSlug } from "./adminNav";

describe("admin navigation", () => {
  it.each(ADMIN_NAV.flatMap((group) => group.links).filter((link) => !link.url).map((link) => link.slug))("%s has a page", (slug) => {
    expect(existsSync(`src/app/[lang]/admin/${slug}/page.tsx`)).toBe(true);
  });

  it("opens other sites only over https", () => {
    for (const { url } of ADMIN_NAV.flatMap((group) => group.links)) if (url) expect(url).toMatch(/^https:\/\//);
  });

  it("highlights the most specific section", () => {
    expect(activeAdminSlug("/es/admin/ops")).toBe("ops");
    expect(activeAdminSlug("/es/admin/ops/feedback")).toBe("ops/feedback");
    expect(activeAdminSlug("/es/admin/integraciones/loop-runs")).toBe("integraciones");
    expect(activeAdminSlug("/es/admin")).toBeNull();
  });
});

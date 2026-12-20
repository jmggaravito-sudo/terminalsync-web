// @vitest-environment jsdom
import { createElement } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { authedFetch } = vi.hoisted(() => ({ authedFetch: vi.fn() }));
vi.mock("@/lib/supabase/browser", () => ({ authedFetch }));

import { TeamPaidCheckoutCard } from "./TeamPaidCheckoutCard";

function response(status: number, body: unknown): Response {
  return { status, ok: status >= 200 && status < 300, json: async () => body } as Response;
}

const FIXED_UUID = "f1e2d3c4-b5a6-4918-8234-56789abcdef0";

afterEach(cleanup);
beforeEach(() => {
  authedFetch.mockReset();
  vi.stubGlobal("crypto", { randomUUID: () => FIXED_UUID });
});

describe("Team paid checkout card", () => {
  it("posts a bounded request and navigates to the returned Stripe URL", async () => {
    authedFetch.mockResolvedValueOnce(response(200, { url: "https://checkout.stripe.com/c/pay/cs_live_example" }));
    const onUnauthorized = vi.fn();
    const onUnavailable = vi.fn();
    const navigate = vi.fn();

    render(createElement(TeamPaidCheckoutCard, { lang: "es", onUnauthorized, onUnavailable, navigate }));
    fireEvent.change(screen.getByLabelText("Cupos totales (tu cuenta incluida)"), { target: { value: "3" } });
    await act(async () => {
      screen.getByRole("button", { name: "Comprar Team con Stripe" }).click();
    });

    const [input, init] = authedFetch.mock.calls[0] as [string, RequestInit];
    expect(input).toBe("/api/team/checkout");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ requestId: FIXED_UUID, seats: 3, lang: "es" });
    expect(navigate).toHaveBeenCalledWith("https://checkout.stripe.com/c/pay/cs_live_example");
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(onUnavailable).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps an insecure or missing checkout URL away from navigation", async () => {
    authedFetch.mockResolvedValueOnce(response(200, { url: "http://checkout.example.com/not-secure" }));
    const navigate = vi.fn();
    render(createElement(TeamPaidCheckoutCard, { lang: "en", onUnauthorized: vi.fn(), onUnavailable: vi.fn(), navigate }));
    await act(async () => {
      screen.getByRole("button", { name: "Buy Team with Stripe" }).click();
    });
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("We couldn't start the payment");
  });

  it("routes 401 and 503 to the owner callbacks without leaking provider details", async () => {
    const onUnauthorized = vi.fn();
    const onUnavailable = vi.fn();
    const navigate = vi.fn();
    render(createElement(TeamPaidCheckoutCard, { lang: "en", onUnauthorized, onUnavailable, navigate }));

    authedFetch.mockResolvedValueOnce(response(401, { error: "Unauthorized" }));
    await act(async () => {
      screen.getByRole("button", { name: "Buy Team with Stripe" }).click();
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();

    authedFetch.mockResolvedValueOnce(response(503, { error: "Team paid checkout is not available yet" }));
    await act(async () => {
      screen.getByRole("button", { name: "Buy Team with Stripe" }).click();
    });
    expect(onUnavailable).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows the reconciliation message on 409 and clamps out-of-range seats", async () => {
    authedFetch.mockResolvedValueOnce(response(409, { error: "reconciliation required", code: "team_checkout_reconciliation_required" }));
    const navigate = vi.fn();
    render(createElement(TeamPaidCheckoutCard, { lang: "es", onUnauthorized: vi.fn(), onUnavailable: vi.fn(), navigate }));

    const seatsInput = screen.getByLabelText("Cupos totales (tu cuenta incluida)") as HTMLInputElement;
    fireEvent.change(seatsInput, { target: { value: "0" } });
    expect(seatsInput.value).toBe("1");
    fireEvent.change(seatsInput, { target: { value: "500" } });
    expect(seatsInput.value).toBe("1");
    fireEvent.change(seatsInput, { target: { value: "2" } });

    await act(async () => {
      screen.getByRole("button", { name: "Comprar Team con Stripe" }).click();
    });
    expect(JSON.parse(String((authedFetch.mock.calls[0] as unknown as [string, RequestInit])[1].body)).seats).toBe(2);
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("compra previa sin resolver");
  });
});

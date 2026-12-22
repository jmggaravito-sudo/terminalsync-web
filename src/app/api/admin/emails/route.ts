import { NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET/PUT /api/admin/emails — editor del welcome email del flujo n8n.
 *
 * Lee y patchea el nodo "Email 1 · welcome (immediate)" del workflow
 * 9sMs1ExYtue9ay1n ("TSync · Welcome Flow (consumer + dev)"). El texto del
 * email vive DENTRO de una expresión n8n (un jsonBody con un ternario de 4
 * variantes: dev/en, dev/es, consumer/en, consumer/es). Este endpoint cambia
 * ÚNICAMENTE los dos cuerpos consumer (es/en) — subjects y variantes dev
 * quedan byte a byte intactos, así el flujo no cambia de comportamiento.
 *
 * Auth: Bearer access_token + email en ADMIN_EMAILS (mismo gate que
 * launch-metrics).
 */

const N8N_URL = process.env.N8N_URL || "https://n8n.nexflowai.net";
const WORKFLOW_ID = "9sMs1ExYtue9ay1n";
const EMAIL_NODE_NAME = "Email 1 · welcome (immediate)";

const MAX_BODY_CHARS = 20000;

type Workflow = {
  name: string;
  nodes: { name: string; parameters: { jsonBody?: string } & Record<string, unknown> }[];
  connections: unknown;
  settings: Record<string, unknown>;
  updatedAt?: string;
  active?: boolean;
};

function n8nHeaders(): HeadersInit {
  return { "X-N8N-API-KEY": process.env.N8N_API_KEY || "", accept: "application/json" };
}

async function fetchWorkflow(): Promise<Workflow> {
  const r = await fetch(`${N8N_URL}/api/v1/workflows/${WORKFLOW_ID}`, {
    headers: n8nHeaders(),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`n8n GET workflow ${r.status}`);
  return (await r.json()) as Workflow;
}

/** Los 4 template literals del ternario html, en orden de aparición. */
function htmlSegments(jsonBody: string): string[] {
  return [...jsonBody.matchAll(/`([^`]*)`/g)].map((m) => m[1]);
}

/** Los 4 subjects citados dentro de la expresión "subject", en orden. */
function subjectSegments(jsonBody: string): string[] {
  const idx = jsonBody.indexOf('"subject"');
  const end = jsonBody.indexOf('"html"');
  if (idx < 0 || end < 0 || end < idx) return [];
  const scope = jsonBody.slice(idx, end);
  return [...scope.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
}

/** Limpia el texto del editor para que no rompa la expresión n8n. */
function sanitizeHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/`/g, "'") // un backtick rompería el template literal
    .replace(/\$\{/g, "${ ") // evitar interpolación accidental de expresiones
    .replace(/\r\n/g, "\n")
    .replace(/\n/g, "<br>")
    .slice(0, MAX_BODY_CHARS);
}

/** Reemplaza el segmento backtick `index` (0-based) del jsonBody. */
function replaceSegment(jsonBody: string, index: number, value: string): string {
  const matches = [...jsonBody.matchAll(/`([^`]*)`/g)];
  if (matches.length !== 4) throw new Error("unexpected_expression_shape");
  const m = matches[index];
  if (!m) throw new Error("segment_not_found");
  return jsonBody.slice(0, m.index) + "`" + value + "`" + jsonBody.slice((m.index ?? 0) + m[0].length);
}

export async function GET(req: Request) {
  const user = await authenticate(req);
  if (!user || !isAdmin(user)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  return handler(null);
}

async function handler(putBody: { bodyEs?: string; bodyEn?: string } | null) {
  try {
    const wf = await fetchWorkflow();
    const node = wf.nodes.find((n) => n.name === EMAIL_NODE_NAME);
    if (!node?.parameters?.jsonBody) {
      return NextResponse.json({ error: "email_node_not_found" }, { status: 500 });
    }
    const jsonBody = node.parameters.jsonBody;
    const segments = htmlSegments(jsonBody);
    if (segments.length !== 4) {
      return NextResponse.json(
        { error: "unexpected_expression_shape", detail: `${segments.length} segmentos` },
        { status: 500 },
      );
    }
    // Orden del ternario: dev/en, dev/es, consumer/en, consumer/es
    const bodies = { en: segments[2], es: segments[3] };
    const subjectsRaw = subjectSegments(jsonBody);
    const subjects = { en: subjectsRaw[2] ?? "", es: subjectsRaw[3] ?? "" };

    if (!putBody) {
      // GET
      const lastRunInfo: { status: string; date: string | null } | null = null;
      let lastExecutions: { id: string; status: string; startedAt: string | null; error: string | null }[] = [];
      try {
        const r = await fetch(`${N8N_URL}/api/v1/executions?workflowId=${WORKFLOW_ID}&limit=5`, {
          headers: n8nHeaders(),
        });
        if (r.ok) {
          const data = (await r.json()) as {
            data?: { id?: string; status?: string; startedAt?: string }[];
          };
          const runs = data.data ?? [];
          lastExecutions = runs.slice(0, 5).map((x) => ({
            id: x.id ?? "",
            status: x.status ?? "?",
            startedAt: x.startedAt ?? null,
            error: null as string | null,
          }));
          // Para las que fallaron, traer el detalle (nodo y mensaje del error).
          for (const ejecucion of lastExecutions.filter((x) => x.status === "error").slice(0, 2)) {
            try {
              const det = await fetch(`${N8N_URL}/api/v1/executions/${ejecucion.id}`, {
                headers: n8nHeaders(),
              });
              if (!det.ok) continue;
              const d = (await det.json()) as {
                resultData?: { error?: { message?: string; node?: { name?: string } } };
              };
              const err = d.resultData?.error;
              if (err) {
                ejecucion.error = `${err.node?.name ? `${err.node.name}: ` : ""}${err.message ?? "sin detalle"}`.slice(0, 220);
              }
            } catch {
              /* el detalle es best-effort */
            }
          }
        }
      } catch {
        /* las ejecuciones son informativas; su fallo no tumba el GET */
      }
      return NextResponse.json({
        bodies,
        subjects,
        workflowName: wf.name,
        workflowUpdatedAt: wf.updatedAt ?? null,
        active: wf.active ?? null,
        lastRun: lastRunInfo,
        lastExecutions,
      });
    }

    // PUT — reconstruir el jsonBody con los nuevos cuerpos consumer
    const es = sanitizeHtml(putBody.bodyEs ?? "");
    const en = sanitizeHtml(putBody.bodyEn ?? "");
    if (!es.trim() || !en.trim()) {
      return NextResponse.json({ error: "empty_body" }, { status: 400 });
    }
    let patched = replaceSegment(jsonBody, 3, es); // consumer/es
    patched = replaceSegment(patched, 2, en); // consumer/en
    node.parameters.jsonBody = patched;

    const putRes = await fetch(`${N8N_URL}/api/v1/workflows/${WORKFLOW_ID}`, {
      method: "PUT",
      headers: { ...n8nHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings }),
    });
    if (!putRes.ok) {
      const detail = (await putRes.text()).slice(0, 200);
      return NextResponse.json({ error: `n8n PUT ${putRes.status}`, detail }, { status: 502 });
    }
    const updated = (await putRes.json()) as Workflow & { active?: boolean };

    // Si n8n desactivó el flujo al actualizar, reactivarlo.
    if (updated.active === false) {
      await fetch(`${N8N_URL}/api/v1/workflows/${WORKFLOW_ID}/activate`, {
        method: "POST",
        headers: { ...n8nHeaders(), "content-type": "application/json" },
        body: "{}",
      });
    }

    return NextResponse.json({ ok: true, updatedAt: updated.updatedAt ?? null, active: updated.active ?? true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 502 },
    );
  }
}

export async function PUT(req: Request) {
  const user = await authenticate(req);
  if (!user || !isAdmin(user)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: { bodyEs?: string; bodyEn?: string };
  try {
    body = (await req.json()) as { bodyEs?: string; bodyEn?: string };
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  return handler(body);
}

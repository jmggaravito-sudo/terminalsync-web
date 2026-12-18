import { NextResponse } from "next/server";
import {
  teamMetadataFailure,
  teamMetadataRpc,
  verifiedTeamUser,
} from "@/lib/teamMetadata";
import { teamJson } from "@/lib/teamApiResponse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INDEX_CATEGORIES = new Set([
  "folders",
  "documents",
  "notes",
  "memory",
  "recipes",
]);
const INDEX_MAX_ITEMS = 200;
const TITLE_MAX_OCTETS = 240;

class ContextIndexInputError extends Error {}

function inputError(): never {
  throw new ContextIndexInputError("invalid context index");
}

type ParsedIndexItem = {
  category: string;
  title: string;
  item_updated_at: string;
  hidden: boolean;
};

function parseIndexItems(value: unknown): ParsedIndexItem[] {
  if (!Array.isArray(value) || value.length > INDEX_MAX_ITEMS) inputError();
  const output: ParsedIndexItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) inputError();
    const item = raw as Record<string, unknown>;
    const keys = Object.keys(item);
    if (
      keys.some(
        (k) => !["category", "title", "item_updated_at", "hidden"].includes(k),
      )
    ) {
      inputError();
    }
    const category = item.category;
    if (typeof category !== "string" || !INDEX_CATEGORIES.has(category)) {
      inputError();
    }
    const title = item.title;
    if (
      typeof title !== "string" ||
      title.trim().length === 0 ||
      title.trim() !== title ||
      Buffer.byteLength(title, "utf8") > TITLE_MAX_OCTETS
    ) {
      inputError();
    }
    const updatedAt = item.item_updated_at;
    if (typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt))) {
      inputError();
    }
    const hidden = item.hidden;
    if (typeof hidden !== "boolean") inputError();
    output.push({
      category,
      title,
      item_updated_at: new Date(updatedAt).toISOString(),
      hidden,
    });
  }
  return output;
}

function parseSpaceId(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  ) {
    return null;
  }
  return value;
}

function respond(error: unknown, fallback: string) {
  if (error instanceof ContextIndexInputError) {
    return teamJson({ error: "Invalid context index" }, { status: 400 });
  }
  const failure = teamMetadataFailure(error, fallback);
  return teamJson(
    { error: failure.status === 503 ? fallback : "Invalid context index" },
    { status: failure.status },
  );
}

/** Lists the shared context index: the owner sees everything (including
 * hidden rows to manage them); an accepted Team member sees only visible rows.
 * Metadata only — never content. */
export async function GET(req: Request) {
  try {
    const user = await verifiedTeamUser(req);
    if (!user) return teamJson({ error: "Unauthorized" }, { status: 401 });
    const url = new URL(req.url);
    const spaceId = parseSpaceId(url.searchParams.get("spaceId"));
    if (!spaceId) return inputError();
    const result = await teamMetadataRpc<unknown>(
      "list_team_space_context_index_v1",
      { p_user_id: user.id, p_space_id: spaceId },
    );
    const items = Array.isArray(result) ? result : [];
    return teamJson({ items, nextCursor: null });
  } catch (error) {
    return respond(error, "Could not list the context index");
  }
}

/** Owner-only full replace of the context index (metadata: category, title,
 * date, hidden). The member's view excludes hidden rows server-side. */
export async function PUT(req: Request) {
  try {
    const user = await verifiedTeamUser(req);
    if (!user) return teamJson({ error: "Unauthorized" }, { status: 401 });
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return inputError();
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return inputError();
    const body = raw as Record<string, unknown>;
    const extra = Object.keys(body).filter(
      (k) => !["spaceId", "items"].includes(k),
    );
    if (extra.length > 0) return inputError();
    const spaceId = parseSpaceId(body.spaceId);
    if (!spaceId) return inputError();
    const items = parseIndexItems(body.items);
    await teamMetadataRpc<unknown>("set_team_space_context_index_v1", {
      p_user_id: user.id,
      p_space_id: spaceId,
      p_items: items,
    });
    return teamJson({ ok: true, count: items.length });
  } catch (error) {
    return respond(error, "Could not update the context index");
  }
}

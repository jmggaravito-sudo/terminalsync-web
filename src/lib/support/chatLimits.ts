export const MAX_MESSAGE_CHARS = 2000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 20;

const seen = new Map<string, number[]>();

/** The chat is public and every message costs money. Counts per server
 *  instance, so it stops one visitor who insists, not a large attack. */
export function tooManyMessages(ip: string, now = Date.now()): boolean {
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  const blocked = recent.length >= MAX_PER_WINDOW;
  if (!blocked) recent.push(now);
  seen.set(ip, recent);
  return blocked;
}

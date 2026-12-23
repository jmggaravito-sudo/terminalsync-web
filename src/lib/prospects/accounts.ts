import type { Channel } from "./contacts";

/** Who signs a message. JM's own profile unless he picks the company. */
export const SENDERS = { personal: "Juan Manuel", empresa: "TerminalSync" } as const;
export type Sender = keyof typeof SENDERS;

export const NETWORKS = {
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.com"] },
  instagram: { label: "Instagram", hosts: ["instagram.com"] },
  threads: { label: "Threads", hosts: ["threads.com", "threads.net"] },
  linkedin: { label: "LinkedIn", hosts: ["linkedin.com"] },
  x: { label: "X", hosts: ["x.com", "twitter.com"] },
  tiktok: { label: "TikTok", hosts: ["tiktok.com"] },
  youtube: { label: "YouTube", hosts: ["youtube.com"] },
  reddit: { label: "Reddit", hosts: ["reddit.com"] },
} as const;
export type Network = keyof typeof NETWORKS;

export interface SenderAccount {
  sender: Sender;
  network: Network;
  url: string;
}

export function isSender(value: unknown): value is Sender {
  return typeof value === "string" && Object.hasOwn(SENDERS, value);
}

export function isNetwork(value: unknown): value is Network {
  return typeof value === "string" && Object.hasOwn(NETWORKS, value);
}

/** The network a message goes through, or null for WhatsApp and email. */
export function channelNetwork(channel: Channel): Network | null {
  const network = channel.split("_")[0];
  return isNetwork(network) ? network : null;
}

/** A clean https profile link on the right site, or null. */
export function profileUrl(network: Network, value: string): string | null {
  const text = value.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    const host = url.hostname.toLowerCase();
    const known = NETWORKS[network].hosts.some((h) => host === h || host.endsWith(`.${h}`));
    if (!known || url.username || url.password || url.port || (url.pathname === "/" && !url.search)) return null;
    url.protocol = "https:";
    url.hash = "";
    return url.href.length <= 500 ? url.href : null;
  } catch {
    return null;
  }
}

const MAX_ACCOUNTS = Object.keys(SENDERS).length * Object.keys(NETWORKS).length;

/** Reads what the form sends: links to save and links to remove. */
export function readAccounts(value: unknown): { save: SenderAccount[]; remove: Omit<SenderAccount, "url">[] } | { error: string } {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_ACCOUNTS) return { error: "invalid accounts" };
  const save: SenderAccount[] = [];
  const remove: Omit<SenderAccount, "url">[] = [];
  const seen = new Set<string>();
  for (const row of value as Record<string, unknown>[]) {
    if (!row || !isSender(row.sender) || !isNetwork(row.network) || typeof row.url !== "string") return { error: "invalid accounts" };
    const { sender, network } = row;
    if (seen.has(`${sender}:${network}`)) return { error: "repeated account" };
    seen.add(`${sender}:${network}`);
    if (!row.url.trim()) {
      remove.push({ sender, network });
      continue;
    }
    const url = profileUrl(network, row.url);
    if (!url) return { error: `${NETWORKS[network].label} (${SENDERS[sender]}): link` };
    save.push({ sender, network, url });
  }
  return { save, remove };
}

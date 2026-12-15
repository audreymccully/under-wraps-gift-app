// Gift data and privacy rules. Pure functions so the hiding rules can be tested.

export const PARTNERS = ["Alex", "Riley"] as const;
export type Partner = (typeof PARTNERS)[number];
export const CHILDREN = ["Sam", "Mia"] as const;
export const FAMILY = [...PARTNERS, ...CHILDREN] as const;

/** Status filter choices. "bought" includes wrapped gifts. */
export const STATUS_FILTERS = [
  ["all", "All"],
  ["not-bought", "Not bought"],
  ["bought", "Bought"],
  ["wrapped", "Wrapped"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number][0];

export type Gift = {
  id: string;
  /** "wishlist" = an idea on Alex/Riley/kids' list; "purchase" = a gift being bought. */
  kind: "wishlist" | "purchase";
  name: string;
  recipient: string;
  from: string;
  /** Purchases only. Wrapped is only ever true when bought is true. */
  bought: boolean;
  wrapped: boolean;
  /** Independent delivery milestones; absent on older saved gifts. */
  shipped?: boolean;
  delivered?: boolean;
  /** Optional details such as color or size. */
  notes?: string;
  /** Custom packing/occasion labels, for purchases only. */
  labels?: string[];
  storage: string;
  link?: string;
  price?: number;
  /** For purchases made from a wishlist idea. Kept as a plain reference only. */
  sourceIdeaId?: string;
  /** Wishlist only: one outside person this idea is suggested to, e.g. "Mom". */
  suggestTo?: string;
};

/** Everything the viewer may see. Every list, search, filter and count must start from this. */
export function visibleGifts(all: Gift[], viewer: Partner): Gift[] {
  return all.filter((g) => !(g.kind === "purchase" && g.recipient === viewer));
}

/** Copy a wishlist idea into a separate purchase. The idea itself is not changed. */
export function buyFromWishlist(all: Gift[], ideaId: string, buyer: Partner, newId: string): Gift[] {
  const idea = all.find((g) => g.id === ideaId && g.kind === "wishlist");
  if (!idea) return all;
  const purchase: Gift = {
    id: newId,
    kind: "purchase",
    name: idea.name,
    recipient: idea.recipient,
    from: buyer,
    bought: false,
    wrapped: false,
    storage: "",
    sourceIdeaId: idea.id,
    ...(idea.link ? { link: idea.link } : {}),
    ...(idea.price !== undefined ? { price: idea.price } : {}),
    ...(idea.notes ? { notes: idea.notes } : {}),
  };
  return [...all, purchase];
}

/** Remove a wishlist claim while leaving the original idea untouched. */
export function makeWishlistAvailable(all: Gift[], ideaId: string): Gift[] {
  return all.filter((g) => !(g.kind === "purchase" && g.sourceIdeaId === ideaId));
}

export function updateGift(all: Gift[], gift: Gift): Gift[] {
  return all.map((g) => (g.id === gift.id ? gift : g));
}

export function deleteGift(all: Gift[], id: string): Gift[] {
  return all.filter((g) => g.id !== id);
}

export function matchesSearch(g: Gift, q: string): boolean {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  return [g.name, g.recipient, g.from, g.storage, g.suggestTo ?? "", g.notes ?? "", ...(g.kind === "purchase" ? g.labels ?? [] : [])].some((v) => v.toLowerCase().includes(t));
}

/** Trim and deduplicate custom labels while retaining the first spelling. */
export function normalizeLabels(labels: string[]): string[] {
  const seen = new Set<string>();
  return labels.map((label) => label.trim()).filter((label) => {
    const key = label.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function matchesLabel(g: Gift, label: string): boolean {
  return !label || (g.kind === "purchase" && (g.labels ?? []).some((value) => value.toLowerCase() === label.toLowerCase()));
}

export function matchesLabels(g: Gift, labels: string[]): boolean {
  return labels.length === 0 || labels.some((label) => matchesLabel(g, label));
}

export function matchesRecipients(g: Gift, recipients: string[]): boolean {
  return recipients.length === 0 || recipients.includes(g.recipient);
}

/** Call only with visible purchases, never the unfiltered store. */
export function purchaseLabels(purchases: Gift[]): string[] {
  return normalizeLabels(purchases.filter((g) => g.kind === "purchase").flatMap((g) => g.labels ?? []))
    .sort((a, b) => a.localeCompare(b));
}

/** Filter wishlist ideas by one or multiple recipients and suggested-to values ("none" = not assigned yet). */
export function filterIdeas(ideas: Gift[], f: { recipient: string | string[]; suggestTo: string | string[] }): Gift[] {
  return ideas.filter((g) => {
    const okRecipient = Array.isArray(f.recipient)
      ? f.recipient.length === 0 || f.recipient.includes(g.recipient)
      : f.recipient === "all" || g.recipient === f.recipient;
    const okSuggest = Array.isArray(f.suggestTo)
      ? f.suggestTo.length === 0 || f.suggestTo.some((s) => (s === "none" ? !g.suggestTo : g.suggestTo === s))
      : f.suggestTo === "all" || (f.suggestTo === "none" ? !g.suggestTo : g.suggestTo === f.suggestTo);
    return okRecipient && okSuggest;
  });
}

/** Turning Bought off also turns Wrapped off. */
export function setBought(g: Gift, on: boolean): Gift {
  return { ...g, bought: on, wrapped: on ? g.wrapped : false };
}

/** Wrapped can only be turned on when the gift is bought. */
export function setWrapped(g: Gift, on: boolean): Gift {
  if (on && !g.bought) return g;
  return { ...g, wrapped: on };
}

/** Delivery milestones are independent of each other and purchase/packing status. */
export function setShipped(g: Gift, on: boolean): Gift {
  return { ...g, shipped: on };
}

export function setDelivered(g: Gift, on: boolean): Gift {
  return { ...g, delivered: on };
}

export function matchesStatus(g: Gift, f: StatusFilter): boolean {
  if (f === "all") return true;
  if (f === "not-bought") return !g.bought;
  if (f === "bought") return g.bought;
  if (f === "shipped") return g.shipped === true;
  if (f === "delivered") return g.delivered === true;
  return g.wrapped;
}

export function matchesStatuses(g: Gift, statuses: StatusFilter[]): boolean {
  return statuses.length === 0 || statuses.some((s) => matchesStatus(g, s));
}

export function countStatuses(gifts: Gift[]): Record<StatusFilter, number> {
  return {
    all: gifts.length,
    "not-bought": gifts.filter((g) => !g.bought).length,
    bought: gifts.filter((g) => g.bought).length,
    wrapped: gifts.filter((g) => g.wrapped).length,
    shipped: gifts.filter((g) => g.shipped === true).length,
    delivered: gifts.filter((g) => g.delivered === true).length,
  };
}

/** Bring older saved gifts (single "status") up to date. */
export function migrateGift(raw: Gift & { status?: string; sentTo?: string }): Gift {
  const { status, sentTo, labels, ...rest } = raw;
  if (sentTo && !rest.suggestTo) rest.suggestTo = sentTo;
  const bought = typeof raw.bought === "boolean" ? raw.bought : status === "bought" || status === "wrapped";
  const wrapped = bought && (typeof raw.wrapped === "boolean" ? raw.wrapped : status === "wrapped");
  return { ...rest, bought, wrapped, shipped: raw.shipped === true, delivered: raw.delivered === true, ...(raw.kind === "purchase" && Array.isArray(labels) ? { labels: normalizeLabels(labels.filter((label): label is string => typeof label === "string")) } : {}) };
}

export const SAMPLE_GIFTS: Gift[] = [
  { id: "w1", kind: "wishlist", name: "Linen apron", recipient: "Alex", from: "Alex", bought: false, wrapped: false, storage: "", link: "https://example.com/apron", price: 38, suggestTo: "Mother-in-law" },
  { id: "w2", kind: "wishlist", name: "Hardcover atlas", recipient: "Alex", from: "Riley", bought: false, wrapped: false, storage: "", price: 45 },
  { id: "w3", kind: "wishlist", name: "Wool walking socks", recipient: "Riley", from: "Riley", bought: false, wrapped: false, storage: "", notes: "Size M, dark green", link: "https://example.com/socks", price: 22, suggestTo: "Mom" },
  { id: "w4", kind: "wishlist", name: "Film camera", recipient: "Riley", from: "Alex", bought: false, wrapped: false, storage: "", price: 120 },
  { id: "w5", kind: "wishlist", name: "Wooden train set", recipient: "Sam", from: "Alex", bought: false, wrapped: false, storage: "", price: 55, suggestTo: "Mom" },
  { id: "w6", kind: "wishlist", name: "Watercolor paints", recipient: "Mia", from: "Riley", bought: false, wrapped: false, storage: "", link: "https://example.com/paints", price: 18, suggestTo: "Cousin" },
  { id: "p1", kind: "purchase", name: "Hardcover atlas", recipient: "Alex", from: "Riley", bought: true, wrapped: true, storage: "Hall closet, top shelf", price: 45, sourceIdeaId: "w2" },
  { id: "p2", kind: "purchase", name: "Film camera", recipient: "Riley", from: "Alex", bought: true, wrapped: false, storage: "Garage, blue bin", price: 120, sourceIdeaId: "w4" },
  { id: "p3", kind: "purchase", name: "Scented candle set", recipient: "Grandma June", from: "Alex", bought: true, wrapped: true, storage: "Hall closet", price: 30, labels: ["pack for NJ trip", "fragile"] },
  { id: "p4", kind: "purchase", name: "Puzzle, 1000 pieces", recipient: "Uncle Theo", from: "Riley", bought: false, wrapped: false, storage: "", labels: ["pack for NJ trip"] },
  { id: "p5", kind: "purchase", name: "Wooden train set", recipient: "Sam", from: "Alex", bought: true, wrapped: false, storage: "Under the bed", price: 55, sourceIdeaId: "w5" },
];

/** Ideas on one "Suggest to" person's list, from the gifts the viewer may see. */
export function suggestList(seen: Gift[], person: string): Gift[] {
  return seen.filter((g) => g.kind === "wishlist" && g.suggestTo === person);
}

/** Copyable text: only gift name, link, optional "for" heading and optional notes. */
export function buildShareText(ideas: Gift[], opts: { groupByFor: boolean; includeNotes: boolean }): string {
  const line = (g: Gift) =>
    `- ${g.name}${g.link ? ` — ${g.link}` : ""}${opts.includeNotes && g.notes ? ` (notes: ${g.notes})` : ""}`;
  if (!opts.groupByFor) return ideas.map(line).join("\n");
  const groups = new Map<string, Gift[]>();
  for (const g of ideas) groups.set(g.recipient, [...(groups.get(g.recipient) ?? []), g]);
  return Array.from(groups, ([who, list]) => `Ideas for ${who}\n${list.map(line).join("\n")}`).join("\n\n");
}

/** Changes when any shared field of a person's list changes, so we can say "Changed since sent". */
export function listFingerprint(ideas: Gift[]): string {
  return JSON.stringify(ideas.map((g) => [g.id, g.name, g.link ?? "", g.recipient, g.notes ?? ""]).sort());
}

export type SentLists = Record<string, { sentAt: string; fingerprint: string }>;

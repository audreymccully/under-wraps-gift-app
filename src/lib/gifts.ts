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
  /** Optional details such as color or size. */
  notes?: string;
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
    bought: true,
    wrapped: false,
    storage: "",
    sourceIdeaId: idea.id,
    ...(idea.link ? { link: idea.link } : {}),
    ...(idea.price !== undefined ? { price: idea.price } : {}),
    ...(idea.notes ? { notes: idea.notes } : {}),
  };
  return [...all, purchase];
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
  return [g.name, g.recipient, g.from, g.storage, g.suggestTo ?? "", g.notes ?? ""].some((v) => v.toLowerCase().includes(t));
}

/** Filter wishlist ideas. suggestTo: "all", "none" (not assigned yet) or a person's name. */
export function filterIdeas(ideas: Gift[], f: { recipient: string; suggestTo: string }): Gift[] {
  return ideas.filter(
    (g) =>
      (f.recipient === "all" || g.recipient === f.recipient) &&
      (f.suggestTo === "all" || (f.suggestTo === "none" ? !g.suggestTo : g.suggestTo === f.suggestTo)),
  );
}

export type SuggestList = { name: string | null; count: number; target?: number; below: boolean };

/** One entry per "Suggest to" person (plus null = not assigned yet), with counts and shared targets. */
export function suggestLists(ideas: Gift[], targets: Record<string, number>): SuggestList[] {
  const names = Array.from(new Set([...ideas.flatMap((g) => (g.suggestTo ? [g.suggestTo] : [])), ...Object.keys(targets)])).sort();
  const lists: SuggestList[] = names.map((name) => {
    const count = ideas.filter((g) => g.suggestTo === name).length;
    const target = targets[name];
    return { name, count, ...(target ? { target } : {}), below: target !== undefined && target > 0 && count < target };
  });
  lists.push({ name: null, count: ideas.filter((g) => !g.suggestTo).length, below: false });
  return lists;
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

export function matchesStatus(g: Gift, f: StatusFilter): boolean {
  if (f === "all") return true;
  if (f === "not-bought") return !g.bought;
  if (f === "bought") return g.bought;
  return g.wrapped;
}

export function countStatuses(gifts: Gift[]): Record<StatusFilter, number> {
  return {
    all: gifts.length,
    "not-bought": gifts.filter((g) => !g.bought).length,
    bought: gifts.filter((g) => g.bought).length,
    wrapped: gifts.filter((g) => g.wrapped).length,
  };
}

/** Bring older saved gifts (single "status") up to date. */
export function migrateGift(raw: Gift & { status?: string; sentTo?: string }): Gift {
  const { status, sentTo, ...rest } = raw;
  if (sentTo && !rest.suggestTo) rest.suggestTo = sentTo;
  const bought = typeof raw.bought === "boolean" ? raw.bought : status === "bought" || status === "wrapped";
  const wrapped = bought && (typeof raw.wrapped === "boolean" ? raw.wrapped : status === "wrapped");
  return { ...rest, bought, wrapped };
}

/** Made-up shared target for one sample list. */
export const SAMPLE_TARGETS: Record<string, number> = { "Mother-in-law": 3 };

export const SAMPLE_GIFTS: Gift[] = [
  { id: "w1", kind: "wishlist", name: "Linen apron", recipient: "Alex", from: "Alex", bought: false, wrapped: false, storage: "", link: "https://example.com/apron", price: 38, suggestTo: "Mother-in-law" },
  { id: "w2", kind: "wishlist", name: "Hardcover atlas", recipient: "Alex", from: "Riley", bought: false, wrapped: false, storage: "", price: 45 },
  { id: "w3", kind: "wishlist", name: "Wool walking socks", recipient: "Riley", from: "Riley", bought: false, wrapped: false, storage: "", notes: "Size M, dark green", link: "https://example.com/socks", price: 22, suggestTo: "Mom" },
  { id: "w4", kind: "wishlist", name: "Film camera", recipient: "Riley", from: "Alex", bought: false, wrapped: false, storage: "", price: 120 },
  { id: "w5", kind: "wishlist", name: "Wooden train set", recipient: "Sam", from: "Alex", bought: false, wrapped: false, storage: "", price: 55, suggestTo: "Mom" },
  { id: "w6", kind: "wishlist", name: "Watercolor paints", recipient: "Mia", from: "Riley", bought: false, wrapped: false, storage: "", link: "https://example.com/paints", price: 18, suggestTo: "Cousin" },
  { id: "p1", kind: "purchase", name: "Hardcover atlas", recipient: "Alex", from: "Riley", bought: true, wrapped: true, storage: "Hall closet, top shelf", price: 45, sourceIdeaId: "w2" },
  { id: "p2", kind: "purchase", name: "Film camera", recipient: "Riley", from: "Alex", bought: true, wrapped: false, storage: "Garage, blue bin", price: 120, sourceIdeaId: "w4" },
  { id: "p3", kind: "purchase", name: "Scented candle set", recipient: "Grandma June", from: "Alex", bought: true, wrapped: true, storage: "Hall closet", price: 30 },
  { id: "p4", kind: "purchase", name: "Puzzle, 1000 pieces", recipient: "Uncle Theo", from: "Riley", bought: false, wrapped: false, storage: "" },
  { id: "p5", kind: "purchase", name: "Wooden train set", recipient: "Sam", from: "Alex", bought: true, wrapped: false, storage: "Under the bed", price: 55, sourceIdeaId: "w5" },
];

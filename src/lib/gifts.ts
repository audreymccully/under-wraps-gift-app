// Gift data and privacy rules. Pure functions so the hiding rules can be tested.

export const PARTNERS = ["Alex", "Riley"] as const;
export type Partner = (typeof PARTNERS)[number];
export const CHILDREN = ["Sam", "Mia"] as const;
export const FAMILY = [...PARTNERS, ...CHILDREN] as const;

export const STATUSES = ["idea", "bought", "wrapped"] as const;
export type Status = (typeof STATUSES)[number];

export type Gift = {
  id: string;
  /** "wishlist" = an idea on Alex/Riley/kids' list; "purchase" = a gift being bought. */
  kind: "wishlist" | "purchase";
  name: string;
  recipient: string;
  from: string;
  status: Status;
  storage: string;
  link?: string;
  price?: number;
  /** For purchases made from a wishlist idea. Kept as a plain reference only. */
  sourceIdeaId?: string;
  /** Wishlist only: one outside person this idea was sent to, e.g. "Alex's mom". */
  sentTo?: string;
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
    status: "bought",
    storage: "",
    sourceIdeaId: idea.id,
    ...(idea.link ? { link: idea.link } : {}),
    ...(idea.price !== undefined ? { price: idea.price } : {}),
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
  return [g.name, g.recipient, g.from, g.storage, g.sentTo ?? ""].some((v) => v.toLowerCase().includes(t));
}

/** Filter wishlist ideas. sentTo: "all", "none" (not sent yet) or a person's name. */
export function filterIdeas(ideas: Gift[], f: { recipient: string; sentTo: string }): Gift[] {
  return ideas.filter(
    (g) =>
      (f.recipient === "all" || g.recipient === f.recipient) &&
      (f.sentTo === "all" || (f.sentTo === "none" ? !g.sentTo : g.sentTo === f.sentTo)),
  );
}

export function countByStatus(gifts: Gift[]): Record<Status, number> {
  const c: Record<Status, number> = { idea: 0, bought: 0, wrapped: 0 };
  for (const g of gifts) c[g.status] += 1;
  return c;
}

export const SAMPLE_GIFTS: Gift[] = [
  { id: "w1", kind: "wishlist", name: "Linen apron", recipient: "Alex", from: "Alex", status: "idea", storage: "", link: "https://example.com/apron", price: 38 },
  { id: "w2", kind: "wishlist", name: "Hardcover atlas", recipient: "Alex", from: "Riley", status: "idea", storage: "", price: 45 },
  { id: "w3", kind: "wishlist", name: "Wool walking socks", recipient: "Riley", from: "Riley", status: "idea", storage: "", link: "https://example.com/socks", price: 22, sentTo: "Alex's mom" },
  { id: "w4", kind: "wishlist", name: "Film camera", recipient: "Riley", from: "Alex", status: "idea", storage: "", price: 120 },
  { id: "w5", kind: "wishlist", name: "Wooden train set", recipient: "Sam", from: "Alex", status: "idea", storage: "", price: 55 },
  { id: "w6", kind: "wishlist", name: "Watercolor paints", recipient: "Mia", from: "Riley", status: "idea", storage: "", link: "https://example.com/paints", price: 18, sentTo: "Aunt Kate" },
  { id: "p1", kind: "purchase", name: "Hardcover atlas", recipient: "Alex", from: "Riley", status: "wrapped", storage: "Hall closet, top shelf", price: 45, sourceIdeaId: "w2" },
  { id: "p2", kind: "purchase", name: "Film camera", recipient: "Riley", from: "Alex", status: "bought", storage: "Garage, blue bin", price: 120, sourceIdeaId: "w4" },
  { id: "p3", kind: "purchase", name: "Scented candle set", recipient: "Grandma June", from: "Alex", status: "wrapped", storage: "Hall closet", price: 30 },
  { id: "p4", kind: "purchase", name: "Puzzle, 1000 pieces", recipient: "Uncle Theo", from: "Riley", status: "idea", storage: "" },
  { id: "p5", kind: "purchase", name: "Wooden train set", recipient: "Sam", from: "Alex", status: "bought", storage: "Under the bed", price: 55, sourceIdeaId: "w5" },
];

import { describe, expect, it } from "vitest";
import { SAMPLE_GIFTS, STATUS_FILTERS, buyFromWishlist, countStatuses, makeWishlistAvailable, matchesStatus, matchesStatuses, matchesSearch, matchesLabel, matchesLabels, matchesRecipients, normalizeLabels, purchaseLabels, buildShareText, listFingerprint, suggestList, migrateGift, setBought, setWrapped, setShipped, setDelivered, deleteGift, filterIdeas, updateGift, visibleGifts, type Gift } from "@/lib/gifts";

describe("delivery milestones", () => {
  const base = SAMPLE_GIFTS.find((g) => g.id === "p4") as Gift;
  it("keeps Shipped and Delivered independent, including when Bought is off", () => {
    const shipped = setShipped(base, true);
    const both = setDelivered(shipped, true);
    expect(both).toMatchObject({ bought: false, shipped: true, delivered: true });
    expect(setShipped(both, false)).toMatchObject({ shipped: false, delivered: true });
    expect(setDelivered(both, false)).toMatchObject({ shipped: true, delivered: false });
    expect(setBought(both, false)).toMatchObject({ shipped: true, delivered: true });
  });
  it("filters and counts both milestones using only visible gifts", () => {
    const shipped = setShipped({ ...base, id: "shipped" }, true);
    const delivered = setDelivered({ ...base, id: "delivered" }, true);
    const hidden = { ...setDelivered(shipped, true), id: "hidden", recipient: "Alex" };
    const seen = visibleGifts([base, shipped, delivered, hidden], "Alex");
    expect(seen.filter((g) => matchesStatus(g, "shipped")).map((g) => g.id)).toEqual(["shipped"]);
    expect(seen.filter((g) => matchesStatus(g, "delivered")).map((g) => g.id)).toEqual(["delivered"]);
    expect(seen.filter((g) => matchesStatuses(g, ["shipped", "delivered"]))).toHaveLength(2);
    expect(countStatuses(seen)).toMatchObject({ all: 3, shipped: 1, delivered: 1 });
  });
  it("loads older saved gifts unchecked without losing notes or storage", () => {
    const old = { ...base, notes: "Keep this detail", storage: "Closet" };
    expect(migrateGift(old)).toMatchObject({ shipped: false, delivered: false, notes: "Keep this detail", storage: "Closet" });
    expect(migrateGift(setDelivered(setShipped(old, true), true))).toMatchObject({ shipped: true, delivered: true });
  });
});

describe("custom purchase labels", () => {
  const gift: Gift = { id: "labels", kind: "purchase", name: "Travel gift", recipient: "Sam", from: "Alex", bought: true, wrapped: false, storage: "", labels: ["pack for NJ trip", "fragile"] };
  it("supports multiple labels and removes blanks and duplicate spelling", () => {
    expect(normalizeLabels([" pack for NJ trip ", "fragile", "", "FRAGILE"])).toEqual(["pack for NJ trip", "fragile"]);
  });
  it("filters a custom label independently of Bought and Wrapped", () => {
    expect([gift, { ...gift, id: "not-bought", bought: false }, { ...gift, id: "other", labels: ["stocking stuffer"] }].filter((g) => matchesLabel(g, "pack for NJ trip") && matchesStatus(g, "bought")).map((g) => g.id)).toEqual(["labels"]);
    expect(matchesLabel(gift, "fragile")).toBe(true);
    expect(matchesLabel(gift, "bought")).toBe(false);
  });
  it("searches purchase labels, but not wishlist labels", () => {
    expect(matchesSearch(gift, "NJ TRIP")).toBe(true);
    expect(matchesSearch({ ...gift, kind: "wishlist" }, "NJ TRIP")).toBe(false);
    expect(matchesLabel({ ...gift, kind: "wishlist" }, "fragile")).toBe(false);
  });
  it("keeps hidden purchase labels out of filter options and counts", () => {
    const hidden = { ...gift, id: "hidden", recipient: "Alex", labels: ["secret surprise"] };
    const seen = visibleGifts([gift, hidden], "Alex");
    expect(purchaseLabels(seen)).toEqual(["fragile", "pack for NJ trip"]);
    expect(seen.filter((g) => matchesLabel(g, "secret surprise"))).toHaveLength(0);
  });
  it("carries saved labels forward and supports older gifts with none", () => {
    expect(migrateGift(gift).labels).toEqual(["pack for NJ trip", "fragile"]);
    const { labels: _labels, ...old } = gift;
    expect(purchaseLabels([migrateGift(old)])).toEqual([]);
    expect(matchesLabel(old, "")).toBe(true);
  });
  it("never includes custom labels in shared text", () => {
    expect(buildShareText([gift], { groupByFor: true, includeNotes: true })).toBe("Ideas for Sam\n- Travel gift");
  });
});

describe("hiding gifts from their recipient", () => {
  it("hides purchases meant for the viewer from lists and counts", () => {
    const seen = visibleGifts(SAMPLE_GIFTS, "Riley");
    expect(seen.some((g) => g.kind === "purchase" && g.recipient === "Riley")).toBe(false);
    const withoutCamera = SAMPLE_GIFTS.filter((g) => g.id !== "p2");
    expect(countStatuses(seen.filter((g) => g.kind === "purchase"))).toEqual(
      countStatuses(withoutCamera.filter((g) => g.kind === "purchase" && g.recipient !== "Riley")),
    );
  });

  it("shows the partner's surprise to the buyer", () => {
    expect(visibleGifts(SAMPLE_GIFTS, "Alex").some((g) => g.id === "p2")).toBe(true);
  });

  it("claiming a partner's idea stays hidden from them and visible only to the buyer", () => {
    const before = visibleGifts(SAMPLE_GIFTS, "Riley");
    const after = buyFromWishlist(SAMPLE_GIFTS, "w3", "Alex", "new1");
    expect(visibleGifts(after, "Riley")).toEqual(before);
    expect(visibleGifts(after, "Alex").some((g) => g.id === "new1")).toBe(true);
    expect(after.find((g) => g.id === "new1")).toMatchObject({ kind: "purchase", recipient: "Riley", from: "Alex", sourceIdeaId: "w3", bought: false, wrapped: false });
  });

  it("claiming a child's idea adds a not-bought gift for both partners", () => {
    const after = buyFromWishlist(SAMPLE_GIFTS, "w6", "Alex", "new-mia");
    for (const viewer of ["Alex", "Riley"] as const) {
      expect(visibleGifts(after, viewer).find((g) => g.id === "new-mia")).toMatchObject({
        kind: "purchase",
        recipient: "Mia",
        from: "Alex",
        sourceIdeaId: "w6",
        bought: false,
        wrapped: false,
      });
    }
  });

  it("making an idea available removes only its purchase and keeps the idea", () => {
    const claimed = buyFromWishlist(SAMPLE_GIFTS, "w6", "Alex", "new-mia");
    expect(makeWishlistAvailable(claimed, "w6")).toEqual(SAMPLE_GIFTS);
  });

  it("editing or deleting the idea keeps the purchase", () => {
    let all = buyFromWishlist(SAMPLE_GIFTS, "w3", "Alex", "new1");
    const idea = all.find((g) => g.id === "w3") as Gift;
    all = updateGift(all, { ...idea, name: "Renamed" });
    all = deleteGift(all, "w3");
    expect(all.find((g) => g.id === "new1")?.name).toBe("Wool walking socks");
  });
});

describe("filtering gift ideas", () => {
  const ideas = SAMPLE_GIFTS.filter((g) => g.kind === "wishlist");
  it("filters by who the idea is for", () => {
    expect(filterIdeas(ideas, { recipient: "Riley", suggestTo: "all" }).map((g) => g.id)).toEqual(["w3", "w4"]);
  });
  it("filters by who it was sent to, or not sent yet", () => {
    expect(filterIdeas(ideas, { recipient: "all", suggestTo: "Mom" }).map((g) => g.id)).toEqual(["w3", "w5"]);
    expect(filterIdeas(ideas, { recipient: "all", suggestTo: "none" }).some((g) => g.suggestTo)).toBe(false);
  });
  it("combines multiple checkbox selections (e.g. everyone except Alex)", () => {
    expect(filterIdeas(ideas, { recipient: ["Riley", "Sam", "Mia"], suggestTo: [] }).map((g) => g.id)).toEqual(["w3", "w4", "w5", "w6"]);
    expect(filterIdeas(ideas, { recipient: [], suggestTo: ["Mom", "none"] }).map((g) => g.id)).toEqual(["w2", "w3", "w4", "w5"]);
  });
});

describe("multi-select purchase filters", () => {
  const purchases = visibleGifts(SAMPLE_GIFTS, "Alex").filter((g) => g.kind === "purchase");
  it("matches any checked status, recipient, or label and shows all when empty", () => {
    expect(purchases.filter((g) => matchesStatuses(g, [])).length).toBe(purchases.length);
    expect(purchases.filter((g) => matchesStatuses(g, ["not-bought", "wrapped"])).map((g) => g.id)).toEqual(["p3", "p4"]);
    expect(purchases.filter((g) => matchesRecipients(g, ["Grandma June", "Sam"])).map((g) => g.id)).toEqual(["p3", "p5"]);
    expect(purchases.filter((g) => matchesLabels(g, ["fragile", "pack for NJ trip"])).map((g) => g.id)).toEqual(["p3", "p4"]);
  });
});

describe("bought and wrapped badges", () => {
  const base = SAMPLE_GIFTS.find((g) => g.id === "p4") as Gift; // not bought
  it("can't be wrapped unless bought", () => {
    expect(setWrapped(base, true).wrapped).toBe(false);
    expect(setWrapped(setBought(base, true), true)).toMatchObject({ bought: true, wrapped: true });
  });
  it("turning bought off turns wrapped off", () => {
    const wrapped = setWrapped(setBought(base, true), true);
    expect(setBought(wrapped, false)).toMatchObject({ bought: false, wrapped: false });
  });
  it("status filter: bought includes wrapped gifts", () => {
    const wrapped = setWrapped(setBought(base, true), true);
    expect(matchesStatus(wrapped, "bought")).toBe(true);
    expect(matchesStatus(wrapped, "wrapped")).toBe(true);
    expect(matchesStatus(base, "not-bought")).toBe(true);
    expect(matchesStatus(base, "bought")).toBe(false);
  });
  it("older saved gifts keep their status", () => {
    const { bought: _b, wrapped: _w, ...legacy } = base;
    const old = (status: string) => migrateGift({ ...legacy, status } as unknown as Gift & { status: string });
    expect(old("wrapped")).toMatchObject({ bought: true, wrapped: true });
    expect(old("bought")).toMatchObject({ bought: true, wrapped: false });
    expect(old("idea")).toMatchObject({ bought: false, wrapped: false });
    expect("status" in old("idea")).toBe(false);
  });
});

describe("suggested-to names and the table total", () => {
  const ideas = SAMPLE_GIFTS.filter((g) => g.kind === "wishlist");
  it("carries older 'sent to' names over to 'suggest to'", () => {
    expect(migrateGift({ ...(ideas[0] as Gift), suggestTo: undefined as never, sentTo: "Aunt Kate" } as never).suggestTo).toBe("Aunt Kate");
  });
  it("counts only the gifts the viewer may see", () => {
    const total = visibleGifts(SAMPLE_GIFTS, "Riley").filter((g) => g.kind === "purchase").length;
    expect(total).toBe(SAMPLE_GIFTS.filter((g) => g.kind === "purchase" && g.recipient !== "Riley").length);
    expect(total).toBeLessThan(SAMPLE_GIFTS.filter((g) => g.kind === "purchase").length);
  });
});

describe("sharing a suggest-to list", () => {
  const a: Gift = { id: "s1", kind: "wishlist", name: "Apron", recipient: "Riley", from: "Alex", bought: true, wrapped: true, storage: "Closet", price: 40, link: "https://x.test/a", notes: "green", suggestTo: "Mom" };
  const { link: _l, notes: _n, ...bare } = a;
  const b: Gift = { ...bare, id: "s2", name: "Train", recipient: "Sam" };
  it("never includes price, storage, status or other details", () => {
    const t = buildShareText([a, b], { groupByFor: true, includeNotes: true });
    for (const bad of ["40", "Closet", "Bought", "Wrapped", "Alex", "Mom"]) expect(t).not.toContain(bad);
  });
  it("groups by who it's for, with notes only when asked", () => {
    expect(buildShareText([a, b], { groupByFor: true, includeNotes: false })).toBe("Ideas for Riley\n- Apron — https://x.test/a\n\nIdeas for Sam\n- Train");
    expect(buildShareText([a], { groupByFor: false, includeNotes: true })).toBe("- Apron — https://x.test/a (notes: green)");
  });
  it("only takes ideas on that person's list", () => {
    expect(suggestList([a, { ...b, suggestTo: "Cousin" }], "Mom").map((g) => g.id)).toEqual(["s1"]);
  });
  it("fingerprint changes when a shared field changes", () => {
    expect(listFingerprint([a])).not.toBe(listFingerprint([{ ...a, name: "Apron 2" }]));
    expect(listFingerprint([a])).toBe(listFingerprint([{ ...a, price: 99, bought: false }]));
  });
});

describe("status order", () => {
  it("offers statuses as bought, shipped, delivered, wrapped", () => {
    expect(STATUS_FILTERS.map(([, label]) => label)).toEqual(["All", "Not bought", "Bought", "Shipped", "Delivered", "Wrapped"]);
  });
});

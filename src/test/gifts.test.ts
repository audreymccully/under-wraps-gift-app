import { describe, expect, it } from "vitest";
import { SAMPLE_GIFTS, buyFromWishlist, countStatuses, matchesStatus, migrateGift, setBought, setWrapped, deleteGift, filterIdeas, updateGift, visibleGifts, type Gift } from "@/lib/gifts";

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

  it("buying from a wishlist leaves the recipient's view unchanged", () => {
    const before = visibleGifts(SAMPLE_GIFTS, "Riley");
    const after = buyFromWishlist(SAMPLE_GIFTS, "w3", "Alex", "new1");
    expect(visibleGifts(after, "Riley")).toEqual(before);
    expect(after.find((g) => g.id === "new1")).toMatchObject({ kind: "purchase", recipient: "Riley", from: "Alex", sourceIdeaId: "w3" });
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
    expect(filterIdeas(ideas, { recipient: "Riley", sentTo: "all" }).map((g) => g.id)).toEqual(["w3", "w4"]);
  });
  it("filters by who it was sent to, or not sent yet", () => {
    expect(filterIdeas(ideas, { recipient: "all", sentTo: "Alex's mom" }).map((g) => g.id)).toEqual(["w3"]);
    expect(filterIdeas(ideas, { recipient: "all", sentTo: "none" }).some((g) => g.sentTo)).toBe(false);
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

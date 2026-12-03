import { describe, expect, it } from "vitest";
import { SAMPLE_GIFTS, buyFromWishlist, countByStatus, deleteGift, filterIdeas, updateGift, visibleGifts, type Gift } from "@/lib/gifts";

describe("hiding gifts from their recipient", () => {
  it("hides purchases meant for the viewer from lists and counts", () => {
    const seen = visibleGifts(SAMPLE_GIFTS, "Riley");
    expect(seen.some((g) => g.kind === "purchase" && g.recipient === "Riley")).toBe(false);
    const withoutCamera = SAMPLE_GIFTS.filter((g) => g.id !== "p2");
    expect(countByStatus(seen.filter((g) => g.kind === "purchase"))).toEqual(
      countByStatus(withoutCamera.filter((g) => g.kind === "purchase" && g.recipient !== "Riley")),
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

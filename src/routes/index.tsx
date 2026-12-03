import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Gift as GiftIcon, Info, Pencil, Trash2, ExternalLink, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGiftStore } from "@/hooks/use-gift-store";
import {
  FAMILY,
  PARTNERS,
  STATUSES,
  buyFromWishlist,
  countByStatus,
  deleteGift,
  filterIdeas,
  matchesSearch,
  updateGift,
  visibleGifts,
  type Gift,
  type Partner,
  type Status,
} from "@/lib/gifts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Keepsake — Gift tracker" },
      { name: "description", content: "Track wishlists and gifts for two partners, with surprises kept hidden." },
      { property: "og:title", content: "Keepsake — Gift tracker" },
      { property: "og:description", content: "Track wishlists and gifts for two partners, with surprises kept hidden." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Tab = "wishlist" | "purchase";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-4 text-sm font-medium tracking-wide";
const btnPrimary = `${btn} bg-primary text-primary-foreground hover:bg-secondary`;
const btnOutline = `${btn} border border-primary text-primary hover:bg-card`;
const iconBtn = "inline-flex size-12 shrink-0 items-center justify-center rounded-sm p-0 text-foreground hover:bg-background";
const field = "min-h-11 w-full rounded-sm border border-border bg-background px-3 text-base text-foreground";

function Index() {
  const { gifts, setGifts, viewer, setViewer, ready } = useGiftStore();
  const [tab, setTab] = useState<Tab>("wishlist");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [recipient, setRecipient] = useState("all");
  const [ideaFor, setIdeaFor] = useState("all");
  const [sentTo, setSentTo] = useState("all");
  const [editing, setEditing] = useState<Gift | null>(null);

  // Privacy: everything below reads only from `seen`.
  const seen = useMemo(() => visibleGifts(gifts, viewer), [gifts, viewer]);
  const allIdeas = seen.filter((g) => g.kind === "wishlist");
  const sentNames = Array.from(new Set(allIdeas.flatMap((g) => (g.sentTo ? [g.sentTo] : [])))).sort();
  const ideas = filterIdeas(allIdeas.filter((g) => matchesSearch(g, query)), { recipient: ideaFor, sentTo });
  const purchases = seen.filter((g) => g.kind === "purchase");
  const recipients = Array.from(new Set(purchases.map((g) => g.recipient))).sort();
  const searched = purchases.filter(
    (g) => matchesSearch(g, query) && (recipient === "all" || g.recipient === recipient),
  );
  const counts = countByStatus(searched);
  const shown = searched.filter((g) => status === "all" || g.status === status);

  function save(g: Gift) {
    setGifts((all) => (all.some((x) => x.id === g.id) ? updateGift(all, g) : [...all, g]));
    setEditing(null);
  }
  function remove(id: string) {
    if (confirm("Delete this gift?")) setGifts((all) => deleteGift(all, id));
  }
  function newGift(): Gift {
    return { id: crypto.randomUUID(), kind: tab, name: "", recipient: "", from: viewer, status: "idea", storage: "" };
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-16 sm:px-8">
      <header className="flex flex-col gap-4 border-b border-border py-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl text-primary">Keepsake</h1>
          <p className="font-script text-2xl text-secondary">for the two of us</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-widest">View as</span>
          <div className="flex rounded-sm border border-border" role="group" aria-label="View as">
            {PARTNERS.map((p) => (
              <Button variant="unstyled"
                key={p}
                type="button"
                aria-pressed={viewer === p}
                onClick={() => setViewer(p)}
                className={`min-h-11 min-w-16 px-4 text-sm ${viewer === p ? "bg-primary text-primary-foreground" : "text-foreground"}`}
              >
                {p}
              </Button>
            ))}
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="unstyled" className={iconBtn} aria-label="About the view as switch">
                <Info className="size-5 text-gold" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="rounded-sm border-border text-sm shadow-none">
              This switch only demonstrates the experience. It is not real security: anyone using this
              browser can switch views, and all data is made up and saved only in this browser.
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <nav className="mt-6 grid grid-cols-2 border-b border-border" aria-label="Views">
        {([["wishlist", "Gift ideas for us"], ["purchase", "Gifts we're buying"]] as const).map(([t, label]) => (
          <Button variant="unstyled"
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => { setTab(t); setEditing(null); }}
            className={`min-h-11 border-b-2 px-2 text-sm font-medium ${tab === t ? "border-primary text-primary" : "border-transparent text-foreground"}`}
          >
            {label}
          </Button>
        ))}
      </nav>

      <div className="mt-6 flex flex-col gap-3">
        <label className="sr-only" htmlFor="search">Search</label>
        <input id="search" className={field} placeholder="Search gifts" value={query} onChange={(e) => setQuery(e.target.value)} />
        {tab === "wishlist" && (
          <div className="grid grid-cols-2 gap-3">
            <select className={field} value={ideaFor} onChange={(e) => setIdeaFor(e.target.value)} aria-label="For">
              <option value="all">For: everyone</option>
              {FAMILY.map((p) => <option key={p} value={p}>For: {p}</option>)}
            </select>
            <select className={field} value={sentTo} onChange={(e) => setSentTo(e.target.value)} aria-label="Sent to">
              <option value="all">Sent to: anyone</option>
              <option value="none">Not sent yet</option>
              {sentNames.map((n) => <option key={n} value={n}>Sent to: {n}</option>)}
            </select>
          </div>
        )}
        {tab === "purchase" && (
          <>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
              {(["all", ...STATUSES] as const).map((s) => (
                <Button variant="unstyled"
                  key={s}
                  type="button"
                  aria-pressed={status === s}
                  onClick={() => setStatus(s)}
                  className={`min-h-11 rounded-sm border px-3 text-sm capitalize ${status === s ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                >
                  {s} ({s === "all" ? searched.length : counts[s]})
                </Button>
              ))}
            </div>
            <label className="text-sm">
              <span className="sr-only">Recipient</span>
              <select className={field} value={recipient} onChange={(e) => setRecipient(e.target.value)} aria-label="Recipient">
                <option value="all">All recipients</option>
                {recipients.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
          </>
        )}
        {!editing && (
          <Button variant="unstyled" type="button" className={btnPrimary} onClick={() => setEditing(newGift())}>
            <Plus className="size-4" /> {tab === "wishlist" ? "Add an idea" : "Add a gift"}
          </Button>
        )}
      </div>

      {editing && <GiftForm gift={editing} sentNames={sentNames} onSave={save} onCancel={() => setEditing(null)} />}

      <main className="mt-8">
        {!ready ? null : tab === "wishlist" ? (
          FAMILY.filter((p) => ideaFor === "all" || p === ideaFor).map((person) => {
            const list = ideas.filter((g) => g.recipient === person);
            return (
              <section key={person} className="mb-8">
                <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-primary">
                  {person === viewer ? `${person} (you)` : person}
                </h2>
                {list.length === 0 ? (
                  <p className="text-sm">No ideas yet.</p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {list.map((g) => {
                      const buyer = purchases.find((p) => p.sourceIdeaId === g.id)?.from;
                      return (
                        <Card key={g.id} gift={g} onEdit={() => setEditing(g)} onDelete={() => remove(g.id)}>
                          {g.sentTo && <p className="text-sm">Sent to {g.sentTo}</p>}
                          {person !== viewer && (
                            buyer ? (
                              <p className="text-sm text-secondary">{buyer === viewer ? "You're getting this" : `${buyer} is getting this`}</p>
                            ) : (
                              <Button variant="unstyled" type="button" className={btnOutline} onClick={() => setGifts((all) => buyFromWishlist(all, g.id, viewer, crypto.randomUUID()))}>
                                Buy this
                              </Button>
                            )
                          )}
                        </Card>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })
        ) : shown.length === 0 ? (
          <p className="text-sm">No gifts match.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((g) => (
              <Card key={g.id} gift={g} onEdit={() => setEditing(g)} onDelete={() => remove(g.id)}>
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
                  <dt>For</dt><dd>{g.recipient}</dd>
                  <dt>Status</dt><dd className="capitalize">{g.status}</dd>
                  <dt>Stored</dt><dd>{g.storage || "—"}</dd>
                </dl>
                {(PARTNERS as readonly string[]).includes(g.recipient) && (
                  <p className="flex items-center gap-2 text-sm">
                    <GiftIcon className="size-4 text-gold" /> Surprise — hidden from {g.recipient}
                  </p>
                )}
              </Card>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function Card({ gift, onEdit, onDelete, children }: { gift: Gift; onEdit: () => void; onDelete: () => void; children?: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-sm border border-border bg-card p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <p className="font-medium">{gift.name}</p>
          <p className="text-sm">
            {gift.price !== undefined && `$${gift.price}`}
            {gift.link && (
              <a href={gift.link} target="_blank" rel="noreferrer" className="ml-2 inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1 text-primary underline">
                Link <ExternalLink className="size-3" />
              </a>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="unstyled" type="button" className={iconBtn} aria-label={`Edit ${gift.name}`} onClick={onEdit}><Pencil className="size-4" /></Button>
          <Button variant="unstyled" type="button" className={iconBtn} aria-label={`Delete ${gift.name}`} onClick={onDelete}><Trash2 className="size-4 text-destructive" /></Button>
        </div>
      </div>
      {children}
    </li>
  );
}

function GiftForm({ gift, sentNames, onSave, onCancel }: { gift: Gift; sentNames: string[]; onSave: (g: Gift) => void; onCancel: () => void }) {
  const [g, setG] = useState(gift);
  const [price, setPrice] = useState(gift.price?.toString() ?? "");
  const isIdea = g.kind === "wishlist";

  function submit(e: FormEvent) {
    e.preventDefault();
    const { price: _p, link: _l, sentTo: _s, ...rest } = g;
    const n = Number(price);
    onSave({
      ...rest,
      name: g.name.trim(),
      recipient: g.recipient.trim(),
      ...(g.link?.trim() ? { link: g.link.trim() } : {}),
      ...(isIdea && g.sentTo?.trim() ? { sentTo: g.sentTo.trim() } : {}),
      ...(price.trim() && Number.isFinite(n) ? { price: n } : {}),
    });
  }

  const row = (label: string, input: ReactNode) => (
    <label className="flex flex-col gap-1 text-sm font-medium">{label}{input}</label>
  );

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-sm border border-border bg-card p-6" aria-label="Gift form">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">{gift.name ? "Edit gift" : isIdea ? "New idea" : "New gift"}</h2>
        <Button variant="unstyled" type="button" className={iconBtn} aria-label="Close form" onClick={onCancel}><X className="size-5" /></Button>
      </div>
      {row("Item name", <input required className={field} value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} />)}
      {row("Recipient", isIdea ? (
        <select required className={field} value={g.recipient} onChange={(e) => setG({ ...g, recipient: e.target.value })}>
          <option value="" disabled>Choose…</option>
          {FAMILY.map((p) => <option key={p}>{p}</option>)}
        </select>
      ) : (
        <><input required list="people" className={field} value={g.recipient} onChange={(e) => setG({ ...g, recipient: e.target.value })} />
        <datalist id="people">{FAMILY.map((p) => <option key={p} value={p} />)}</datalist></>
      ))}
      {isIdea && row("Added by", (
        <select className={field} value={g.from} onChange={(e) => setG({ ...g, from: e.target.value as Partner })}>
          {PARTNERS.map((p) => <option key={p}>{p}</option>)}
          <option>Both</option>
        </select>
      ))}
      {!isIdea && row("Status", (
        <select className={field} value={g.status} onChange={(e) => setG({ ...g, status: e.target.value as Status })}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ))}
      {!isIdea && row("Storage spot", <input className={field} value={g.storage} onChange={(e) => setG({ ...g, storage: e.target.value })} />)}
      {isIdea && row("Send to (optional)", (
        <><input list="sent-names" className={field} placeholder="e.g. Alex's mom" value={g.sentTo ?? ""} onChange={(e) => setG({ ...g, sentTo: e.target.value })} />
        <datalist id="sent-names">{sentNames.map((n) => <option key={n} value={n} />)}</datalist></>
      ))}
      {row("Link (optional)", <input type="url" className={field} value={g.link ?? ""} onChange={(e) => setG({ ...g, link: e.target.value })} />)}
      {row("Price (optional)", <input inputMode="decimal" className={field} value={price} onChange={(e) => setPrice(e.target.value)} />)}
      <div className="flex gap-3">
        <Button variant="unstyled" type="submit" className={btnPrimary}>Save</Button>
        <Button variant="unstyled" type="button" className={btnOutline} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

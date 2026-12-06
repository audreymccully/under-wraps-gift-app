import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Gift as GiftIcon, Info, Pencil, Trash2, ExternalLink, Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGiftStore } from "@/hooks/use-gift-store";
import {
  FAMILY,
  PARTNERS,
  STATUS_FILTERS,
  buyFromWishlist,
  countStatuses,
  matchesStatus,
  setBought,
  setWrapped,
  deleteGift,
  filterIdeas,
  matchesSearch,
  updateGift,
  visibleGifts,
  type Gift,
  type Partner,
  type StatusFilter,
  suggestLists,
  type SuggestList,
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
const th = "px-4 py-3 text-left text-xs font-medium uppercase tracking-widest text-primary";
const td = "px-4 py-4 align-top text-sm";

function SuggestCards({ lists, selected, onSelect, onTarget }: {
  lists: SuggestList[];
  selected: string;
  onSelect: (v: string) => void;
  onTarget: (name: string, n: number) => void;
}) {
  const [editingTarget, setEditingTarget] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  return (
    <section aria-label="Suggest to lists" className="mt-6">
      <h2 className="text-xs font-medium uppercase tracking-widest text-primary">Suggest to lists</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {lists.map((l) => {
          const value = l.name ?? "none";
          const label = l.name ?? "Not assigned yet";
          const active = selected === value;
          return (
            <li key={value} className={`rounded-sm bg-card p-4 ${active ? "ring-1 ring-primary" : ""}`}>
              <Button
                variant="unstyled"
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(active ? "all" : value)}
                className="flex min-h-11 w-full flex-col items-start justify-center p-0 text-left"
              >
                <span className="font-medium text-foreground">{label}</span>
                <span className="text-sm text-foreground">
                  {l.count} {l.count === 1 ? "idea" : "ideas"}{l.target ? ` of ${l.target}` : ""}
                </span>
              </Button>
              {l.below && l.target && (
                <p className="mt-2 border-l border-secondary pl-3 text-sm text-secondary">
                  {l.target - l.count} more to go
                </p>
              )}
              {l.name && (editingTarget === l.name ? (
                <form
                  className="mt-3 flex items-end gap-2"
                  onSubmit={(e) => { e.preventDefault(); onTarget(l.name as string, Number(draft) || 0); setEditingTarget(null); }}
                >
                  <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                    Target
                    <input inputMode="numeric" className={field} value={draft} onChange={(e) => setDraft(e.target.value)} />
                  </label>
                  <Button variant="unstyled" type="submit" className={btnPrimary}>Save</Button>
                </form>
              ) : (
                <Button
                  variant="unstyled"
                  type="button"
                  className="mt-1 min-h-11 p-0 text-sm text-secondary underline underline-offset-4"
                  onClick={() => { setEditingTarget(l.name); setDraft(l.target?.toString() ?? ""); }}
                >
                  {l.target ? "Change target" : "Set target"}
                </Button>
              ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Index() {
  const { gifts, setGifts, viewer, setViewer, ready, targets, setTarget } = useGiftStore();
  const [tab, setTab] = useState<Tab>("wishlist");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [recipient, setRecipient] = useState("all");
  const [ideaFor, setIdeaFor] = useState("all");
  const [suggestTo, setSuggestTo] = useState("all");
  const [editing, setEditing] = useState<Gift | null>(null);

  // Privacy: everything below reads only from `seen`.
  const seen = useMemo(() => visibleGifts(gifts, viewer), [gifts, viewer]);
  const allIdeas = seen.filter((g) => g.kind === "wishlist");
  const suggestNames = Array.from(new Set(allIdeas.flatMap((g) => (g.suggestTo ? [g.suggestTo] : [])))).sort();
  const ideas = filterIdeas(allIdeas.filter((g) => matchesSearch(g, query)), { recipient: ideaFor, suggestTo })
    .sort((a, b) => FAMILY.indexOf(a.recipient as (typeof FAMILY)[number]) - FAMILY.indexOf(b.recipient as (typeof FAMILY)[number]));
  const purchases = seen.filter((g) => g.kind === "purchase");
  const recipients = Array.from(new Set(purchases.map((g) => g.recipient))).sort();
  const searched = purchases.filter(
    (g) => matchesSearch(g, query) && (recipient === "all" || g.recipient === recipient),
  );
  const counts = countStatuses(searched);
  const shown = searched.filter((g) => matchesStatus(g, status));

  function save(g: Gift) {
    setGifts((all) => (all.some((x) => x.id === g.id) ? updateGift(all, g) : [...all, g]));
    setEditing(null);
  }
  function change(g: Gift) {
    setGifts((all) => updateGift(all, g));
  }
  function remove(id: string) {
    if (confirm("Delete this gift?")) setGifts((all) => deleteGift(all, id));
  }
  function newGift(): Gift {
    return { id: crypto.randomUUID(), kind: tab, name: "", recipient: "", from: viewer, bought: false, wrapped: false, storage: "" };
  }

  const rows: Row[] = tab === "wishlist"
    ? ideas.map((g) => {
        const buyer = purchases.find((p) => p.sourceIdeaId === g.id)?.from;
        const forViewer = g.recipient === viewer;
        return {
          gift: g,
          forLabel: forViewer ? `${g.recipient} (you)` : g.recipient,
          badges: (
            <div className="flex flex-col items-start gap-2">
              {g.suggestTo && <Badge>Suggest to {g.suggestTo}</Badge>}
              {!forViewer && buyer && <Badge on>{buyer === viewer ? "You're getting this" : `${buyer} is getting this`}</Badge>}
            </div>
          ),
          details: (
            <>
              <Detail label="Added by" value={g.from} />
              <Detail label="Suggest to" value={g.suggestTo ?? "Not assigned yet"} />
            </>
          ),
          action: !forViewer && !buyer ? (
            <Button variant="unstyled" type="button" className={btnOutline} onClick={() => setGifts((all) => buyFromWishlist(all, g.id, viewer, crypto.randomUUID()))}>
              Buy this
            </Button>
          ) : null,
        };
      })
    : shown.map((g) => ({
        gift: g,
        forLabel: g.recipient,
        badges: <StatusBadges gift={g} />,
        details: (
          <>
            <Detail label="Stored" value={g.storage || "—"} />
            {(PARTNERS as readonly string[]).includes(g.recipient) && (
              <p className="flex items-center gap-2 text-sm sm:col-span-2">
                <GiftIcon className="size-4 text-gold" /> Surprise — hidden from {g.recipient}
              </p>
            )}
          </>
        ),
        action: <StatusToggles gift={g} onChange={change} />,
      }));

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 pb-16 sm:px-8">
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

      <nav className="mt-6 grid grid-cols-2 border-b border-border sm:max-w-md" aria-label="Views">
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

      {tab === "wishlist" && (
        <SuggestCards
          lists={suggestLists(allIdeas, targets)}
          selected={suggestTo}
          onSelect={setSuggestTo}
          onTarget={setTarget}
        />
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
        <FilterField label="Search">
          <input className={field} placeholder="Search gifts" value={query} onChange={(e) => setQuery(e.target.value)} />
        </FilterField>
        {tab === "wishlist" ? (
          <>
            <FilterField label="For">
              <select className={field} value={ideaFor} onChange={(e) => setIdeaFor(e.target.value)}>
                <option value="all">Everyone</option>
                {FAMILY.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </FilterField>
            <FilterField label="Suggest to">
              <select className={field} value={suggestTo} onChange={(e) => setSuggestTo(e.target.value)}>
                <option value="all">Anyone</option>
                <option value="none">Not assigned yet</option>
                {suggestNames.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </FilterField>
          </>
        ) : (
          <>
            <FilterField label="Status">
              <select className={field} value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
                {STATUS_FILTERS.map(([v, l]) => <option key={v} value={v}>{l} ({counts[v]})</option>)}
              </select>
            </FilterField>
            <FilterField label="Recipient">
              <select className={field} value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                <option value="all">All recipients</option>
                {recipients.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </FilterField>
          </>
        )}
      </div>

      {!editing && (
        <div className="mt-6">
          <Button variant="unstyled" type="button" className={`${btnPrimary} w-full sm:w-auto`} onClick={() => setEditing(newGift())}>
            <Plus className="size-4" /> {tab === "wishlist" ? "Add an idea" : "Add a gift"}
          </Button>
        </div>
      )}

      {editing && <GiftForm gift={editing} suggestNames={suggestNames} onSave={save} onCancel={() => setEditing(null)} />}

      <main className="mt-8">
        {!ready ? null : rows.length === 0 ? (
          <p className="text-sm">{tab === "wishlist" ? "No ideas match." : "No gifts match."}</p>
        ) : (
          <GiftTable rows={rows} statusLabel={tab === "wishlist" ? "Sent / buying" : "Status"} onEdit={setEditing} onDelete={remove} />
        )}
      </main>
    </div>
  );
}

type Row = { gift: Gift; forLabel: string; badges: ReactNode; details: ReactNode; action: ReactNode };

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-widest">
      {label}
      <span className="normal-case tracking-normal">{children}</span>
    </label>
  );
}

function Badge({ on, children }: { on?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-2 py-1 text-xs font-medium ${on ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`}>
      {children}
    </span>
  );
}

function StatusBadges({ gift }: { gift: Gift }) {
  if (!gift.bought) return <Badge>Not bought</Badge>;
  return (
    <div className="flex flex-wrap gap-2">
      <Badge on>Bought</Badge>
      {gift.wrapped && <Badge on>Wrapped</Badge>}
    </div>
  );
}

function CheckRow({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={`flex min-h-11 touch-manipulation items-center gap-3 text-sm ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className="grid size-5 shrink-0 place-content-center rounded-sm border border-primary bg-background text-primary-foreground peer-focus-visible:ring-1 peer-focus-visible:ring-ring peer-checked:bg-primary">
        <Check className={`size-4 ${checked ? "opacity-100" : "opacity-0"}`} />
      </span>
      <span>{label}</span>
    </label>
  );
}

function StatusToggles({ gift, onChange }: { gift: Gift; onChange: (g: Gift) => void }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-1" role="group" aria-label={`Status of ${gift.name}`}>
      <CheckRow label="Bought" checked={gift.bought} onChange={(on) => onChange(setBought(gift, on))} />
      <CheckRow label="Wrapped" checked={gift.wrapped} disabled={!gift.bought} onChange={(on) => onChange(setWrapped(gift, on))} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 text-sm">
      <dt className="text-xs font-medium uppercase tracking-widest text-primary">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}

function PriceLink({ gift }: { gift: Gift }) {
  if (gift.price === undefined && !gift.link) return null;
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      {gift.price !== undefined && `$${gift.price}`}
      {gift.link && (
        <a href={gift.link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1 text-primary underline">
          Link <ExternalLink className="size-3" />
        </a>
      )}
    </span>
  );
}

function RowActions({ gift, onEdit, onDelete }: { gift: Gift; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1">
      <Button variant="unstyled" type="button" className={iconBtn} aria-label={`Edit ${gift.name}`} onClick={onEdit}><Pencil className="size-4" /></Button>
      <Button variant="unstyled" type="button" className={iconBtn} aria-label={`Delete ${gift.name}`} onClick={onDelete}><Trash2 className="size-4 text-destructive" /></Button>
    </div>
  );
}

function GiftTable({ rows, statusLabel, onEdit, onDelete }: { rows: Row[]; statusLabel: string; onEdit: (g: Gift) => void; onDelete: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      {/* Wide screens: table */}
      <table className="hidden w-full rounded-sm bg-card sm:table">
        <thead className="border-b border-border">
          <tr>
            <th className={th}>Gift</th>
            <th className={th}>For</th>
            <th className={th}>{statusLabel}</th>
            <th className={th}>Notes</th>
            <th className={th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.gift.id}>
              <td className={td}>
                <p className="font-medium">{r.gift.name}</p>
                <PriceLink gift={r.gift} />
                {r.gift.kind === "purchase" && r.gift.storage && <p className="text-sm">Stored: {r.gift.storage}</p>}
              </td>
              <td className={td}>{r.forLabel}</td>
              <td className={td}>
                <div className="flex flex-col items-start gap-2">
                  {r.gift.kind === "purchase" ? r.action : <>{r.badges}{r.action}</>}
                </div>
              </td>
              <td className={`${td} max-w-56 break-words`}>{r.gift.notes || "—"}</td>
              <td className={`${td} w-0`}><RowActions gift={r.gift} onEdit={() => onEdit(r.gift)} onDelete={() => onDelete(r.gift.id)} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phones: stacked rows, tap to show details */}
      <ul className="divide-y divide-border rounded-sm bg-card sm:hidden">
        {rows.map((r) => {
          const isOpen = open === r.gift.id;
          return (
            <li key={r.gift.id}>
              <Button variant="unstyled" type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.gift.id)}
                className="flex w-full flex-col items-start gap-2 whitespace-normal px-4 py-4 text-left">
                <span className="flex w-full items-baseline justify-between gap-2">
                  <span className="min-w-0 font-medium">{r.gift.name}</span>
                  <span className="shrink-0 text-sm">{r.forLabel}</span>
                </span>
                {r.badges}
              </Button>
              {isOpen && (
                <div className="flex flex-col gap-4 px-4 pb-4">
                  <dl className="flex flex-col gap-2">
                    <Detail label="Notes" value={r.gift.notes || "—"} />
                    {(r.gift.price !== undefined || r.gift.link) && <Detail label="Price" value={<PriceLink gift={r.gift} />} />}
                    {r.details}
                  </dl>
                  {r.action}
                  <RowActions gift={r.gift} onEdit={() => onEdit(r.gift)} onDelete={() => onDelete(r.gift.id)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function GiftForm({ gift, suggestNames, onSave, onCancel }: { gift: Gift; suggestNames: string[]; onSave: (g: Gift) => void; onCancel: () => void }) {
  const [g, setG] = useState(gift);
  const [price, setPrice] = useState(gift.price?.toString() ?? "");
  const isIdea = g.kind === "wishlist";

  function submit(e: FormEvent) {
    e.preventDefault();
    const { price: _p, link: _l, suggestTo: _s, notes: _n, ...rest } = g;
    const n = Number(price);
    onSave({
      ...rest,
      name: g.name.trim(),
      recipient: g.recipient.trim(),
      ...(g.link?.trim() ? { link: g.link.trim() } : {}),
      ...(g.notes?.trim() ? { notes: g.notes.trim() } : {}),
      ...(isIdea && g.suggestTo?.trim() ? { suggestTo: g.suggestTo.trim() } : {}),
      ...(price.trim() && Number.isFinite(n) ? { price: n } : {}),
    });
  }

  const row = (label: string, input: ReactNode) => (
    <label className="flex flex-col gap-1 text-sm font-medium">{label}{input}</label>
  );

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-sm bg-card p-6" aria-label="Gift form">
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
      {!isIdea && (
        <div className="flex flex-col gap-1 text-sm font-medium">
          Status
          <StatusToggles gift={g} onChange={setG} />
        </div>
      )}
      {!isIdea && row("Storage spot", <input className={field} value={g.storage} onChange={(e) => setG({ ...g, storage: e.target.value })} />)}
      {isIdea && row("Suggest to (optional)", (
        <><input list="sent-names" className={field} placeholder="e.g. Mom, Mother-in-law, Cousin" value={g.suggestTo ?? ""} onChange={(e) => setG({ ...g, suggestTo: e.target.value })} />
        <datalist id="sent-names">{suggestNames.map((n) => <option key={n} value={n} />)}</datalist></>
      ))}
      {row("Notes / details (optional)", <input className={field} placeholder="e.g. size M, dark green" value={g.notes ?? ""} onChange={(e) => setG({ ...g, notes: e.target.value })} />)}
      {row("Link (optional)", <input type="url" className={field} value={g.link ?? ""} onChange={(e) => setG({ ...g, link: e.target.value })} />)}
      {row("Price (optional)", <input inputMode="decimal" className={field} value={price} onChange={(e) => setPrice(e.target.value)} />)}
      <div className="flex gap-3">
        <Button variant="unstyled" type="submit" className={btnPrimary}>Save</Button>
        <Button variant="unstyled" type="button" className={btnOutline} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

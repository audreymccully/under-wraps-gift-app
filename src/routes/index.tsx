import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent, type ReactNode, type SVGProps } from "react";
import { Gift as GiftIcon, Info, Pencil, Trash2, ExternalLink, Plus, X, Check, Tag, Star, Send, ChevronDown, MoreVertical, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGiftStore } from "@/hooks/use-gift-store";
import {
  FAMILY,
  PARTNERS,
  STATUS_FILTERS,
  buyFromWishlist,
  countStatuses,
  matchesStatuses,
  matchesLabel,
  matchesLabels,
  matchesRecipients,
  normalizeLabels,
  purchaseLabels,
  setBought,
  setWrapped,
  deleteGift,
  filterIdeas,
  makeWishlistAvailable,
  matchesSearch,
  updateGift,
  buildShareText,
  listFingerprint,
  suggestList,
  type SentLists,
  visibleGifts,
  type Gift,
  type Partner,
  type StatusFilter,
} from "@/lib/gifts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Under Wraps — gift planning, kept secret" },
      { name: "description", content: "Track wishlists and gifts for two partners, with surprises kept hidden." },
      { property: "og:title", content: "Under Wraps — gift planning, kept secret" },
      { property: "og:description", content: "Track wishlists and gifts for two partners, with surprises kept hidden." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Tab = "wishlist" | "purchase";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium tracking-wide";
const btnPrimary = `${btn} bg-primary text-primary-foreground hover:bg-primary/90`;
const btnOutline = `${btn} border border-primary text-primary hover:bg-card`;
const iconBtn = "inline-flex size-11 shrink-0 items-center justify-center rounded-full p-0 text-foreground hover:bg-accent";
const smallLabel = "text-xs font-medium uppercase tracking-widest text-muted-foreground";
const field = "min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground";
const th = `px-4 py-3 text-left ${smallLabel}`;
const td = "px-4 py-4 align-top text-sm";

function Index() {
  const { gifts, setGifts, viewer, setViewer, ready, sent, setSent } = useGiftStore();
  const [tab, setTab] = useState<Tab>("wishlist");
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<StatusFilter[]>([]);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [ideaFor, setIdeaFor] = useState<string[]>([]);
  const [suggestTo, setSuggestTo] = useState<string[]>([]);
  const [editing, setEditing] = useState<Gift | null>(null);

  // Privacy: everything below reads only from `seen`.
  const seen = useMemo(() => visibleGifts(gifts, viewer), [gifts, viewer]);
  const allIdeas = seen.filter((g) => g.kind === "wishlist");
  const suggestNames = Array.from(new Set(allIdeas.flatMap((g) => (g.suggestTo ? [g.suggestTo] : [])))).sort();
  const activeSuggestTo = suggestTo.filter((s) => s === "none" || suggestNames.includes(s));
  const sharedPerson = activeSuggestTo.length === 1 && activeSuggestTo[0] !== "none" ? activeSuggestTo[0] ?? null : null;
  const ideas = filterIdeas(allIdeas.filter((g) => matchesSearch(g, query)), { recipient: ideaFor, suggestTo: activeSuggestTo })
    .sort((a, b) => FAMILY.indexOf(a.recipient as (typeof FAMILY)[number]) - FAMILY.indexOf(b.recipient as (typeof FAMILY)[number]));
  const purchases = seen.filter((g) => g.kind === "purchase");
  const labelNames = purchaseLabels(purchases);
  const activeLabels = selectedLabels.filter((name) => labelNames.includes(name));
  const recipients = Array.from(new Set(purchases.map((g) => g.recipient))).sort();
  const activeRecipients = selectedRecipients.filter((r) => recipients.includes(r));
  const searched = purchases.filter(
    (g) => matchesSearch(g, query) && matchesRecipients(g, activeRecipients),
  );
  const labeled = searched.filter((g) => matchesLabels(g, activeLabels));
  const counts = countStatuses(labeled);
  const shown = labeled.filter((g) => matchesStatuses(g, statuses));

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

  function emptyMessage(): { icon: LucideIcon; text: string } {
    if (tab === "wishlist") {
      if (allIdeas.length === 0) return { icon: GiftIcon, text: "Add your first gift idea." };
      if (sharedPerson && !query && ideaFor.length === 0) return { icon: GiftIcon, text: "No ideas for this person yet." };
    } else {
      if (purchases.length === 0) return { icon: Tag, text: "Nothing on the list yet." };
      if (statuses.length === 1 && statuses[0] === "wrapped") return { icon: Ribbon, text: "Nothing wrapped yet." };
    }
    return { icon: Star, text: "Nothing matches. Try another filter." };
  }

  const rows: Row[] = tab === "wishlist"
    ? ideas.map((g) => {
        const claimedPurchase = purchases.find((p) => p.sourceIdeaId === g.id);
        const buyer = claimedPurchase?.from;
        const forViewer = g.recipient === viewer;
        return {
          gift: g,
          forLabel: forViewer ? "For you" : `For ${g.recipient}`,
          tag: <GiftTag name={g.suggestTo} />,
          badges: !forViewer && buyer ? <Badge on>{buyer === viewer ? "You're getting this" : `${buyer} is getting this`}</Badge> : null,
          details: <Detail label="Added by" value={g.from} />,
          action: !forViewer ? claimedPurchase ? (
            <Button
              variant="unstyled"
              type="button"
              className={btnOutline}
              onClick={() => {
                if (confirm("Put this idea back for someone else? Its gift will be removed from Gifts we're buying.")) {
                  setGifts((all) => makeWishlistAvailable(all, g.id));
                }
              }}
            >
              Put it back
            </Button>
          ) : (
            <Button variant="unstyled" type="button" className={btnOutline} onClick={() => setGifts((all) => buyFromWishlist(all, g.id, viewer, crypto.randomUUID()))}>
              <Star className="size-4" strokeWidth={1.5} /> I'm getting this
            </Button>
          ) : null,
        };
      })
    : shown.map((g) => ({
        gift: g,
        forLabel: `For ${g.recipient}`,
        tag: null,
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
      <header className="flex flex-col gap-4 py-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-5xl font-bold text-brand sm:text-6xl">Under Wraps</h1>
          <p className="mt-1 text-base text-muted-foreground">gift planning, kept secret</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={smallLabel}>View as</span>
          <div className="flex overflow-hidden rounded-full border border-border" role="group" aria-label="View as">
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
                <Info className="size-5 text-primary" strokeWidth={1.5} />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="rounded-sm border-border text-sm shadow-none">
              This switch only demonstrates the experience. It is not real security: anyone using this
              browser can switch views, and all data is made up and saved only in this browser.
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <nav className="mt-6 border-b border-border" aria-label="Views">
        <div className="grid grid-cols-2 sm:max-w-md">
        {([["wishlist", "Gift ideas for us", GiftIcon], ["purchase", "Gifts we're buying", Tag]] as const).map(([t, label, Icon]) => (
          <Button variant="unstyled"
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => { setTab(t); setEditing(null); }}
            className={`min-h-11 rounded-none border-b-2 px-2 text-sm font-medium ${tab === t ? "border-primary text-primary" : "border-transparent text-foreground"}`}
          >
            <span className="inline-flex items-center gap-2"><Icon className="size-4" strokeWidth={1.5} />{label}</span>
          </Button>
        ))}
        </div>
      </nav>

      <div className={`mt-6 grid gap-4 sm:items-end ${tab === "wishlist" ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]" : "sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]"}`}>
        <FilterField label="Search">
          <input className={field} placeholder="Search gifts" value={query} onChange={(e) => setQuery(e.target.value)} />
        </FilterField>
        {tab === "wishlist" ? (
          <>
            <CheckboxFilter
              label="For"
              allLabel="Everyone"
              options={FAMILY.map((p) => ({ value: p, label: p === viewer ? `${p} (you)` : p }))}
              selected={ideaFor}
              onChange={setIdeaFor}
            />
            <CheckboxFilter
              label="Suggest to"
              allLabel="Anyone"
              options={[{ value: "none", label: "Not assigned yet" }, ...suggestNames.map((n) => ({ value: n, label: n }))]}
              selected={activeSuggestTo}
              onChange={setSuggestTo}
            />
          </>
        ) : (
          <>
            <CheckboxFilter
              label="Status"
              allLabel={`All (${counts.all})`}
              options={STATUS_FILTERS.filter(([v]) => v !== "all").map(([v, l]) => ({ value: v, label: l, count: counts[v] }))}
              selected={statuses}
              onChange={(next) => setStatuses(next as StatusFilter[])}
            />
            <CheckboxFilter
              label="Recipient"
              allLabel="All recipients"
              options={recipients.map((r) => ({ value: r, label: r }))}
              selected={activeRecipients}
              onChange={setSelectedRecipients}
            />
            <CheckboxFilter
              label="Label"
              allLabel="All labels"
              options={labelNames.map((name) => ({
                value: name,
                label: name,
                count: searched.filter((g) => matchesStatuses(g, statuses) && matchesLabel(g, name)).length,
              }))}
              selected={activeLabels}
              onChange={setSelectedLabels}
            />
          </>
        )}
      </div>

      {tab === "wishlist" && sharedPerson && (
        <ListHeader key={sharedPerson} person={sharedPerson} ideas={suggestList(seen, sharedPerson)} sent={sent} setSent={setSent} />
      )}

      {!editing && (
        <div className="mt-6">
          <Button variant="unstyled" type="button" className={`${btnPrimary} w-full shadow-offset sm:w-auto`} onClick={() => setEditing(newGift())}>
            <Plus className="size-4" /> {tab === "wishlist" ? "Add a gift idea" : "Add a gift"}
          </Button>
        </div>
      )}

      {editing && <GiftForm gift={editing} suggestNames={suggestNames} onSave={save} onCancel={() => setEditing(null)} />}

      <main className="mt-8">
        {!ready ? null : rows.length === 0 ? (
          <EmptyState {...emptyMessage()} />
        ) : (
          <GiftTable
            rows={rows}
            kind={tab}
            totalLabel={`Total: ${rows.length} ${tab === "wishlist" ? "idea" : "gift"}${rows.length === 1 ? "" : "s"}`}
            onEdit={setEditing}
            onDelete={remove}
          />
        )}
      </main>
    </div>
  );
}

function ListHeader({ person, ideas, sent, setSent }: { person: string; ideas: Gift[]; sent: SentLists; setSent: (fn: (s: SentLists) => SentLists) => void }) {
  const [sharing, setSharing] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(ideas.map((g) => g.id)));
  const [groupByFor, setGroupByFor] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const record = sent[person];
  const changed = record && record.fingerprint !== listFingerprint(ideas);
  const text = buildShareText(ideas.filter((g) => picked.has(g.id)), { groupByFor, includeNotes });
  const n = ideas.length;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }
  function markSent() {
    setSent((s) => ({ ...s, [person]: { sentAt: new Date().toISOString(), fingerprint: listFingerprint(ideas) } }));
    setSharing(false);
    setCopied("");
  }
  function clearSent() {
    setSent((s) => {
      const { [person]: _drop, ...rest } = s;
      return rest;
    });
  }

  return (
    <section className="mt-6 flex flex-col gap-4 rounded-lg border border-foreground bg-secondary p-4 shadow-offset sm:p-6" aria-label={`${person}'s list`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold text-foreground">{person}'s list</h2>
          <p className="text-sm">{n} idea{n === 1 ? "" : "s"}</p>
        </div>
        {!sharing && (
          <Button variant="unstyled" type="button" className={btnOutline} disabled={n === 0} onClick={() => setSharing(true)}>
            <Send className="size-4" strokeWidth={1.5} /> Share list
          </Button>
        )}
      </div>
      {record && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-2">
            <Check className="size-4 text-primary" strokeWidth={1.5} />
            Sent to {person} on {new Date(record.sentAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
          </span>
          {changed && <span className="rounded-full bg-tag px-3 py-1 text-xs font-medium text-foreground">Changed since sent</span>}
          <Button variant="unstyled" type="button" className="inline-flex min-h-11 items-center px-2 text-sm text-primary underline" onClick={clearSent}>Clear</Button>
        </div>
      )}
      {sharing && (
        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <fieldset className="flex flex-col">
            <legend className={`mb-1 ${smallLabel}`}>Include</legend>
            {ideas.map((g) => (
              <CheckRow key={g.id} label={`${g.name} (for ${g.recipient})`} checked={picked.has(g.id)}
                onChange={(on) => { setCopied(""); setPicked((p) => { const s = new Set(p); if (on) s.add(g.id); else s.delete(g.id); return s; }); }} />
            ))}
          </fieldset>
          <div className="flex flex-col">
            <CheckRow label='Show "Gift for" headings' checked={groupByFor} onChange={(on) => { setCopied(""); setGroupByFor(on); }} />
            <CheckRow label="Include notes (like color or size)" checked={includeNotes} onChange={(on) => { setCopied(""); setIncludeNotes(on); }} />
          </div>
          <div className="flex flex-col gap-1">
            <span className={smallLabel}>Preview</span>
            <pre aria-label="Preview of shared list" className="whitespace-pre-wrap break-words rounded-sm border border-border bg-background p-4 font-sans text-base">{text || "Pick at least one idea."}</pre>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="unstyled" type="button" className={btnPrimary} disabled={!text} onClick={copy}>Copy list</Button>
            {copied === "ok" && (
              <Button variant="unstyled" type="button" className={btnOutline} onClick={markSent}>Mark as sent</Button>
            )}
            <Button variant="unstyled" type="button" className={btnOutline} onClick={() => { setSharing(false); setCopied(""); }}>Never mind</Button>
          </div>
          {copied === "ok" && <p className="text-sm" role="status">Copied. Paste it into a message or email.</p>}
          {copied === "fail" && <p className="text-sm" role="status">Couldn't copy. You can select the preview text instead.</p>}
        </div>
      )}
    </section>
  );
}

// Bow icon (🎀) drawn in lucide's line style; lucide has no bow.
function Bow({ className, strokeWidth = 1.5, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M10.5 10.5 4 6.5c-1.2-.7-2.5.2-2.5 1.5v5c0 1.3 1.3 2.2 2.5 1.5l6.5-4" />
      <path d="M13.5 10.5 20 6.5c1.2-.7 2.5.2 2.5 1.5v5c0 1.3-1.3 2.2-2.5 1.5l-6.5-4" />
      <rect x="10.5" y="9" width="3" height="4" rx="1" />
      <path d="M11 13l-2.5 7M13 13l2.5 7" />
    </svg>
  );
}
const Ribbon = Bow as unknown as LucideIcon;

function EmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card px-6 py-12 text-center shadow-offset">
      <Icon aria-hidden className="size-8 text-gold" strokeWidth={1.25} />
      <p className="text-base">{text}</p>
    </div>
  );
}

type Row = { gift: Gift; forLabel: string; tag: ReactNode; badges: ReactNode; details: ReactNode; action: ReactNode };

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={`flex flex-col gap-1 ${smallLabel}`}>
      {label}
      <span className="normal-case tracking-normal text-foreground">{children}</span>
    </label>
  );
}

type FilterOption = { value: string; label: string; count?: number };

function CheckboxFilter({ label, allLabel, options, selected, onChange }: { label: string; allLabel: string; options: FilterOption[]; selected: string[]; onChange: (next: string[]) => void }) {
  const picked = options.filter((o) => selected.includes(o.value));
  const summary = picked.length === 0 ? allLabel : picked.length <= 2 ? picked.map((o) => o.label).join(", ") : `${picked.length} selected`;
  return (
    <div className="flex flex-col gap-1">
      <span className={smallLabel}>{label}</span>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="unstyled" type="button" aria-label={`${label}: ${summary}`} className={`${field} flex items-center justify-between gap-2 text-left font-normal`}>
            <span className="truncate">{summary}</span>
            <ChevronDown className="size-4 shrink-0 text-primary" strokeWidth={1.5} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 rounded-lg border-border bg-background p-3 shadow-none">
          {options.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">No options yet.</p>
          ) : (
            <div className="flex max-h-64 flex-col overflow-y-auto">
              {options.map((o) => (
                <CheckRow
                  key={o.value}
                  label={o.count !== undefined ? `${o.label} (${o.count})` : o.label}
                  checked={selected.includes(o.value)}
                  onChange={(on) => onChange(on ? [...selected, o.value] : selected.filter((v) => v !== o.value))}
                />
              ))}
            </div>
          )}
          {selected.length > 0 && (
            <div className="mt-2 border-t border-border pt-2">
              <Button variant="unstyled" type="button" className="min-h-11 w-full justify-start px-1 text-sm text-primary underline" onClick={() => onChange([])}>
                Show all
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

function Badge({ on, children }: { on?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${on ? "bg-primary text-primary-foreground" : "bg-card text-foreground"}`}>
      {children}
    </span>
  );
}

// Gift-tag chip: Candy Stripe fill, thin Frosted Sage edge, one notched corner and a small hole.
function GiftTag({ name }: { name?: string | undefined }) {
  return (
    <span className={`tag-notch inline-flex max-w-full bg-border p-px ${name ? "" : "opacity-60"}`}>
      <span className={`tag-notch inline-flex min-w-0 items-center gap-2 py-1 pl-3 pr-3 font-display text-base font-bold leading-snug text-foreground ${name ? "bg-tag" : "bg-background"}`}>
        <span aria-hidden className="size-2.5 shrink-0 rounded-full border border-foreground/40 bg-background" />
        <span className="min-w-0 break-words">{name ? `To: ${name}` : "Unassigned"}</span>
      </span>
    </span>
  );
}

function StatusBadges({ gift }: { gift: Gift }) {
  if (!gift.bought) return <Badge>Not bought yet</Badge>;
  return (
    <div className="flex flex-wrap gap-2">
      <Badge on><Check className="size-3" strokeWidth={1.5} /> Bought</Badge>
      {gift.wrapped && <Badge on><Ribbon className="size-3" strokeWidth={1.5} /> Wrapped</Badge>}
    </div>
  );
}

function LabelBadges({ gift }: { gift: Gift }) {
  if (gift.kind !== "purchase" || !gift.labels?.length) return null;
  return (
    <span className="flex max-w-full flex-wrap gap-2">
      {gift.labels.map((label) => <span key={label} className="max-w-full break-words rounded-full border border-border px-3 py-1 text-xs text-foreground">{label}</span>)}
    </span>
  );
}

function CheckRow({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={`flex min-h-11 touch-manipulation items-center gap-3 text-sm ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className="grid size-5 shrink-0 place-content-center rounded-[4px] border border-primary bg-background text-primary-foreground peer-focus-visible:ring-1 peer-focus-visible:ring-ring peer-checked:bg-primary">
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
      <dt className={smallLabel}>{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}

// Secondary line under the gift name: "For you · $38 · Link".
function MetaLine({ row, withLink }: { row: Row; withLink: boolean }) {
  const g = row.gift;
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
      <span>{row.forLabel}</span>
      {g.price !== undefined && <><span aria-hidden>·</span><span>${g.price}</span></>}
      {withLink && g.link && (
        <>
          <span aria-hidden>·</span>
          <a href={g.link} target="_blank" rel="noreferrer" className="-my-3 inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1 text-primary underline">
            Link <ExternalLink className="size-3" strokeWidth={1.5} />
          </a>
        </>
      )}
    </span>
  );
}

const deleteHover = "hover:bg-tag hover:text-destructive focus-visible:text-destructive";

// Desktop: shown when the row is pointed at or focused; always shown on touch screens.
function RowActions({ gift, onEdit, onDelete }: { gift: Gift; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:hover)]:opacity-0">
      <Button variant="unstyled" type="button" className={iconBtn} aria-label={`Edit ${gift.name}`} onClick={onEdit}><Pencil className="size-4" strokeWidth={1.5} /></Button>
      <Button variant="unstyled" type="button" className={`${iconBtn} ${deleteHover}`} aria-label={`Delete ${gift.name}`} onClick={onDelete}><Trash2 className="size-4" strokeWidth={1.5} /></Button>
    </div>
  );
}

// Phones: edit and delete live in a small menu on each row.
function RowMenu({ gift, onEdit, onDelete }: { gift: Gift; onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "flex min-h-11 w-full items-center justify-start gap-3 rounded-md px-3 text-sm text-foreground hover:bg-accent";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="unstyled" type="button" className={`${iconBtn} mr-2 mt-2`} aria-label={`More for ${gift.name}`}>
          <MoreVertical className="size-5" strokeWidth={1.5} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-44 rounded-lg border-border bg-background p-2 shadow-none">
        <Button variant="unstyled" type="button" className={item} onClick={() => { setOpen(false); onEdit(); }}>
          <Pencil className="size-4" strokeWidth={1.5} /> Edit
        </Button>
        <Button variant="unstyled" type="button" className={`${item} ${deleteHover}`} onClick={() => { setOpen(false); onDelete(); }}>
          <Trash2 className="size-4" strokeWidth={1.5} /> Delete
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function GiftTable({ rows, kind, totalLabel, onEdit, onDelete }: { rows: Row[]; kind: Tab; totalLabel: string; onEdit: (g: Gift) => void; onDelete: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const isIdeas = kind === "wishlist";
  const showNotes = rows.some((r) => r.gift.notes);
  const columns = (isIdeas ? 3 : 4) + (showNotes ? 1 : 0);
  return (
    <>
      {/* Wide screens: table */}
      <table className="hidden w-full overflow-hidden rounded-lg bg-background sm:table">
        <thead className="border-b border-border">
          <tr>
            <th className={th}>Gift</th>
            <th className={th}>{isIdeas ? "Suggest to" : "Status"}</th>
            {!isIdeas && <th className={th}>Labels</th>}
            {showNotes && <th className={th}>Notes</th>}
            <th className={th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.gift.id} className="group">
              <td className={td}>
                <p className="text-base font-medium">{r.gift.name}</p>
                <MetaLine row={r} withLink />
                {!isIdeas && r.gift.storage && <p className="text-sm text-muted-foreground">Stored: {r.gift.storage}</p>}
                {isIdeas && r.badges && <div className="mt-2">{r.badges}</div>}
              </td>
              <td className={`${td} max-w-56`}>{isIdeas ? r.tag : r.action}</td>
              {!isIdeas && <td className={`${td} max-w-48 break-words`}><LabelBadges gift={r.gift} /></td>}
              {showNotes && <td className={`${td} max-w-56 break-words`}>{r.gift.notes}</td>}
              <td className={`${td} w-0`}>
                <div className="flex items-center justify-end gap-2">
                  {isIdeas && r.action}
                  <RowActions gift={r.gift} onEdit={() => onEdit(r.gift)} onDelete={() => onDelete(r.gift.id)} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-border">
            <td className="px-4 py-4 text-sm text-muted-foreground" colSpan={columns}>{totalLabel}</td>
          </tr>
        </tfoot>
      </table>

      {/* Phones: stacked rows, tap to show details */}
      <ul className="divide-y divide-border overflow-hidden rounded-t-lg bg-background sm:hidden">
        {rows.map((r) => {
          const isOpen = open === r.gift.id;
          return (
            <li key={r.gift.id}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start">
                <Button variant="unstyled" type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.gift.id)}
                  className="flex w-full min-w-0 flex-col items-start gap-2 whitespace-normal rounded-none py-4 pl-4 pr-2 text-left">
                  <span className="flex flex-col">
                    <span className="text-base font-medium">{r.gift.name}</span>
                    <MetaLine row={r} withLink={false} />
                  </span>
                  {r.tag}
                  {r.badges}
                  <LabelBadges gift={r.gift} />
                </Button>
                <RowMenu gift={r.gift} onEdit={() => onEdit(r.gift)} onDelete={() => onDelete(r.gift.id)} />
              </div>
              {isOpen && (
                <div className="flex flex-col gap-4 px-4 pb-4">
                  <dl className="flex flex-col gap-2">
                    {r.gift.notes && <Detail label="Notes" value={r.gift.notes} />}
                    {r.gift.link && (
                      <Detail label="Link" value={
                        <a href={r.gift.link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1 text-primary underline">
                          Open link <ExternalLink className="size-3" strokeWidth={1.5} />
                        </a>
                      } />
                    )}
                    {r.details}
                  </dl>
                  {r.action}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="rounded-b-lg border-t border-border bg-background px-4 py-3 text-sm text-muted-foreground sm:hidden">{totalLabel}</p>
    </>
  );
}

function GiftForm({ gift, suggestNames, onSave, onCancel }: { gift: Gift; suggestNames: string[]; onSave: (g: Gift) => void; onCancel: () => void }) {
  const [g, setG] = useState(gift);
  const [price, setPrice] = useState(gift.price?.toString() ?? "");
  const [labels, setLabels] = useState((gift.labels ?? []).join(", "));
  const isIdea = g.kind === "wishlist";

  function submit(e: FormEvent) {
    e.preventDefault();
    const { price: _p, link: _l, suggestTo: _s, notes: _n, labels: _labels, ...rest } = g;
    const n = Number(price);
    onSave({
      ...rest,
      name: g.name.trim(),
      recipient: g.recipient.trim(),
      ...(g.link?.trim() ? { link: g.link.trim() } : {}),
      ...(g.notes?.trim() ? { notes: g.notes.trim() } : {}),
      ...(!isIdea ? { labels: normalizeLabels(labels.split(",")) } : {}),
      ...(isIdea && g.suggestTo?.trim() ? { suggestTo: g.suggestTo.trim() } : {}),
      ...(price.trim() && Number.isFinite(n) ? { price: n } : {}),
    });
  }

  const row = (label: string, input: ReactNode) => (
    <label className="flex flex-col gap-1 text-sm font-medium">{label}{input}</label>
  );

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-lg border border-foreground bg-card p-6 shadow-offset" aria-label="Gift form">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">{gift.name ? "Edit gift" : isIdea ? "New idea" : "New gift"}</h2>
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
      {!isIdea && row("Labels (optional, separated by commas)", <input className={field} placeholder="e.g. pack for NJ trip, fragile" value={labels} onChange={(e) => setLabels(e.target.value)} />)}
      {isIdea && row("Suggest to (optional)", (
        <><input list="sent-names" className={field} placeholder="e.g. Mom, Mother-in-law, Cousin" value={g.suggestTo ?? ""} onChange={(e) => setG({ ...g, suggestTo: e.target.value })} />
        <datalist id="sent-names">{suggestNames.map((n) => <option key={n} value={n} />)}</datalist></>
      ))}
      {row("Notes / details (optional)", <input className={field} placeholder="e.g. size M, dark green" value={g.notes ?? ""} onChange={(e) => setG({ ...g, notes: e.target.value })} />)}
      {row("Link (optional)", <input type="url" className={field} value={g.link ?? ""} onChange={(e) => setG({ ...g, link: e.target.value })} />)}
      {row("Price (optional)", <input inputMode="decimal" className={field} value={price} onChange={(e) => setPrice(e.target.value)} />)}
      <div className="flex gap-3">
        <Button variant="unstyled" type="submit" className={btnPrimary}>Save</Button>
        <Button variant="unstyled" type="button" className={btnOutline} onClick={onCancel}>Never mind</Button>
      </div>
    </form>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Search, Upload, MapPin, Phone, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { listLostFound, reportLostFound } from "@/api/lostfound";
import { listStations } from "@/api/stationsense";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import type { LFItem, Station } from "@/types/stationsense";

const LostFoundMap = lazy(() => import("@/components/lost-found-map"));

export const Route = createFileRoute("/lost-found")({
  head: () => ({
    meta: [
      { title: "Lost & Found — StationSense" },
      { name: "description", content: "Report and find lost items at Indian railway stations." },
    ],
  }),
  loader: async () => {
    const [items, stations] = await Promise.all([listLostFound(), listStations()]);
    return { ...items, ...stations };
  },
  component: LostFoundPage,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-destructive">{error.message}</div>
  ),
});

const ITEM_TYPES = [
  "Bag",
  "Phone",
  "Wallet",
  "Keys",
  "Documents",
  "Electronics",
  "Clothing",
  "Jewellery",
  "Other",
];

const STATUS_TONE: Record<LFItem["status"], string> = {
  Lost: "bg-red-100 text-red-800 ring-red-200",
  Found: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Claimed: "bg-blue-100 text-blue-800 ring-blue-200",
  "Under Verification": "bg-amber-100 text-amber-800 ring-amber-200",
};

function LostFoundPage() {
  const { t } = useTranslation();
  const { items, stations } = Route.useLoaderData();

  const [allItems, setAllItems] = useState<LFItem[]>(items as LFItem[]);
  const [tab, setTab] = useState<"lost" | "found" | "report">("lost");
  const [q, setQ] = useState("");
  const [stationFilter, setStationFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return allItems
      .filter((i) => i.kind === tab || tab === "report")
      .filter((i) =>
        q
          ? `${i.item_name} ${i.description} ${i.item_type}`.toLowerCase().includes(q.toLowerCase())
          : true,
      )
      .filter((i) => (stationFilter === "all" ? true : i.station_id === stationFilter))
      .filter((i) => (typeFilter === "all" ? true : i.item_type === typeFilter));
  }, [allItems, tab, q, stationFilter, typeFilter]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("lostFound.title")}</h1>
          <p className="mt-2 text-muted-foreground">{t("lostFound.subtitle")}</p>
        </div>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as typeof tab)}
          className="animate-fade-up [animation-delay:.1s]"
        >
          <TabsList className="grid w-full grid-cols-3 sm:w-auto">
            <TabsTrigger value="lost" className="transition-all">
              {t("lostFound.tabs.lost")}
            </TabsTrigger>
            <TabsTrigger value="found" className="transition-all">
              {t("lostFound.tabs.found")}
            </TabsTrigger>
            <TabsTrigger value="report" className="transition-all">
              {t("lostFound.tabs.report")}
            </TabsTrigger>
          </TabsList>

          {/* Lost / Found tabs share a list view */}
          {(["lost", "found"] as const).map((k) => (
            <TabsContent key={k} value={k} className="mt-6 space-y-6">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
                  <Search className="ml-2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t("lostFound.search")}
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0"
                  />
                </div>
                <Select value={stationFilter} onValueChange={setStationFilter}>
                  <SelectTrigger className="rounded-2xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("lostFound.filterStation")}</SelectItem>
                    {(stations as Station[]).map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="rounded-2xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("lostFound.filterType")}</SelectItem>
                    {ITEM_TYPES.map((tt) => (
                      <SelectItem key={tt} value={tt}>
                        {t(`lostFound.types.${tt}`, tt)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="map-shell h-[300px] sm:h-[360px] border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                <ClientOnly
                  fallback={
                    <div className="grid h-full place-items-center text-muted-foreground">
                      {t("common.loading")}
                    </div>
                  }
                >
                  <Suspense
                    fallback={
                      <div className="grid h-full place-items-center text-muted-foreground">
                        {t("common.loading")}
                      </div>
                    }
                  >
                    <LostFoundMap items={filtered} />
                  </Suspense>
                </ClientOnly>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground animate-fade-in">
                  {t("lostFound.noResults")}
                </div>
              ) : (
                <ul className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((i) => (
                    <ItemCard key={i.id} item={i} />
                  ))}
                </ul>
              )}
            </TabsContent>
          ))}

          <TabsContent value="report" className="mt-6">
            <ReportForm
              stations={stations as Station[]}
              onCreated={(item, matches) => {
                setAllItems((prev) => [item, ...prev]);
                if (matches.length > 0) {
                  toast.success(t("lostFound.possibleMatches", { count: matches.length }));
                  setTab(item.kind === "lost" ? "found" : "lost");
                  setQ(item.item_name);
                } else {
                  toast.success(t("lostFound.submitted"));
                  setTab(item.kind);
                }
              }}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function ItemCard({ item }: { item: LFItem }) {
  const { t } = useTranslation();
  return (
    <li className="card-hover rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <div
          className={cn(
            "h-16 w-16 flex-none overflow-hidden rounded-xl ring-1 ring-border",
            item.kind === "lost" ? "bg-red-50" : "bg-emerald-50",
          )}
        >
          {item.image_url ? (
            <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl">
              {item.kind === "lost" ? "❓" : "✅"}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-semibold">{item.item_name}</div>
              <div className="text-xs text-muted-foreground">
                {t(`lostFound.types.${item.item_type}`, item.item_type)}
              </div>
            </div>
            <span
              className={cn(
                "inline-flex flex-none items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1",
                STATUS_TONE[item.status],
              )}
            >
              {t(`lostFound.status.${item.status}`, item.status)}
            </span>
          </div>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
          )}
          <div className="mt-2 space-y-0.5 text-xs">
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {item.station_name ?? "—"}
              {item.platform ? ` · P${item.platform}` : ""}
              {item.coach ? ` · ${item.coach}` : ""}
            </div>
            <div className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {item.contact_info}
            </div>
            <div className="text-muted-foreground">
              {new Date(item.occurred_at).toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const formSchema = z.object({
  kind: z.enum(["lost", "found"]),
  item_name: z.string().trim().min(1, "Required").max(120),
  item_type: z.string().trim().min(1, "Required").max(60),
  description: z.string().trim().max(1000).default(""),
  station_id: z.string().uuid().optional().nullable(),
  platform: z.string().trim().max(20).optional().nullable(),
  coach: z.string().trim().max(20).optional().nullable(),
  location_note: z.string().trim().max(200).optional().nullable(),
  contact_info: z.string().trim().min(3, "Required").max(200),
});

function ReportForm({
  stations,
  onCreated,
}: {
  stations: Station[];
  onCreated: (item: LFItem, matches: LFItem[]) => void;
}) {
  const { t } = useTranslation();
  const { session } = useSession();
  const [kind, setKind] = useState<"lost" | "found">("lost");
  const [form, setForm] = useState({
    item_name: "",
    item_type: "",
    description: "",
    station_id: "",
    platform: "",
    coach: "",
    location_note: "",
    contact_info: session?.phone ?? "",
    occurred_at: new Date().toISOString().slice(0, 16),
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<LFItem[]>([]);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function uploadImage(): Promise<string | null> {
    if (!file) return null;
    if (!file.type.startsWith("image/")) {
      throw new Error("Please choose an image file");
    }
    if (file.size > 1_500_000) {
      throw new Error("Image must be smaller than 1.5 MB for offline storage");
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.readAsDataURL(file);
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = formSchema.safeParse({
      kind,
      ...form,
      station_id: form.station_id || null,
      platform: form.platform || null,
      coach: form.coach || null,
      location_note: form.location_note || null,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setLoading(true);
    setMatches([]);
    try {
      const image_url = await uploadImage();
      const result = await reportLostFound({
        ...parsed.data,
        image_url,
        occurred_at: new Date(form.occurred_at).toISOString(),
      });
      setMatches(result.matches);
      onCreated(result.item, result.matches);
      // reset
      setForm((f) => ({ ...f, item_name: "", description: "", location_note: "" }));
      setFile(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {matches.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" /> {t("lostFound.possibleMatch")}
          </div>
          <p className="mt-1 text-sm">
            {t("lostFound.possibleMatches", { count: matches.length })}
          </p>
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm"
      >
        <div className="flex gap-2">
          {(["lost", "found"] as const).map((k) => (
            <button
              type="button"
              key={k}
              onClick={() => setKind(k)}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                kind === k
                  ? k === "lost"
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-border bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              {k === "lost" ? t("lostFound.reportLost") : t("lostFound.reportFound")}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("lostFound.fields.itemName")}>
            <Input
              value={form.item_name}
              onChange={(e) => set("item_name", e.target.value)}
              maxLength={120}
            />
          </Field>
          <Field label={t("lostFound.fields.itemType")}>
            <Select value={form.item_type} onValueChange={(v) => set("item_type", v)}>
              <SelectTrigger>
                <SelectValue placeholder={t("lostFound.selectType")} />
              </SelectTrigger>
              <SelectContent>
                {ITEM_TYPES.map((tt) => (
                  <SelectItem key={tt} value={tt}>
                    {t(`lostFound.types.${tt}`, tt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("lostFound.fields.station")}>
            <Select value={form.station_id} onValueChange={(v) => set("station_id", v)}>
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {stations.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("lostFound.fields.datetime")}>
            <Input
              type="datetime-local"
              value={form.occurred_at}
              onChange={(e) => set("occurred_at", e.target.value)}
            />
          </Field>
          <Field label={t("lostFound.fields.platform")}>
            <Input
              value={form.platform}
              onChange={(e) => set("platform", e.target.value)}
              maxLength={20}
              placeholder="e.g. 5"
            />
          </Field>
          <Field label={t("lostFound.fields.coach")}>
            <Input
              value={form.coach}
              onChange={(e) => set("coach", e.target.value)}
              maxLength={20}
              placeholder="e.g. S4"
            />
          </Field>
          <Field label={t("lostFound.fields.contact")} className="sm:col-span-2">
            <Input
              value={form.contact_info}
              onChange={(e) => set("contact_info", e.target.value)}
              maxLength={200}
              placeholder="+91 …"
            />
          </Field>
          {kind === "found" && (
            <Field label={t("lostFound.fields.locationNote")} className="sm:col-span-2">
              <Input
                value={form.location_note}
                onChange={(e) => set("location_note", e.target.value)}
                maxLength={200}
              />
            </Field>
          )}
          <Field label={t("lostFound.fields.description")} className="sm:col-span-2">
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={1000}
            />
          </Field>
          <Field label={t("lostFound.fields.image")} className="sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-background p-3 text-sm text-muted-foreground hover:bg-muted">
              <Upload className="h-4 w-4" />
              <span>{file ? file.name : "Choose image…"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </Field>
        </div>

        <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
          {loading ? t("lostFound.submitting") : t("common.submit")}
        </Button>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <AlertCircle className="h-3 w-3" /> {t("safety.alert")}
        </p>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

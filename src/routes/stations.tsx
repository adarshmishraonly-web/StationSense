import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Input } from "@/components/ui/input";
import { listStations } from "@/api/stationsense";
import type { Station } from "@/types/stationsense";

export const Route = createFileRoute("/stations")({
  head: () => ({
    meta: [
      { title: "Stations — StationSense" },
      {
        name: "description",
        content: "Browse Indian railway stations and check live facility availability.",
      },
    ],
  }),
  loader: listStations,
  component: StationsPage,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-destructive">{error.message}</div>
  ),
});

function StationsPage() {
  const { stations } = Route.useLoaderData();
  const { t } = useTranslation();
  const [q, setQ] = useState("");
  const filtered = (stations as Station[]).filter((s) =>
    `${s.name} ${s.code} ${s.city}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("stations.title")}</h1>
          <p className="mt-2 text-muted-foreground">{t("stations.subtitle")}</p>
        </div>

        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm transition-all focus-within:shadow-md focus-within:border-primary/40 animate-fade-up [animation-delay:.05s]">
          <Search className="ml-2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("stations.searchPlaceholder")}
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        <ul className="stagger grid gap-3 sm:grid-cols-2">
          {filtered.map((s: Station) => (
            <li key={s.id}>
              <Link
                to="/station/$id"
                params={{ id: s.id }}
                className="group card-hover flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div>
                  <div className="text-lg font-semibold">{s.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {s.code} · {s.city}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="col-span-full rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              {t("stations.noMatch", { q })}
            </li>
          )}
        </ul>
      </main>
    </div>
  );
}

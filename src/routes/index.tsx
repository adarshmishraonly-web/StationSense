import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Gauge, IndianRupee, ShieldCheck, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type Variants } from "framer-motion";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listStations } from "@/api/stationsense";
import type { Station } from "@/types/stationsense";
import heroImg from "@/assets/hero-railway.jpg";
import logoUrl from "@/assets/logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StationSense — Know your station before you wait" },
      {
        name: "description",
        content:
          "Find lounges, lockers, washrooms and seating at Indian railway stations with live availability and an interactive map.",
      },
    ],
  }),
  loader: listStations,
  component: Index,
});

function Index() {
  const { stations } = Route.useLoaderData();
  const { t } = useTranslation();
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Parallax on the hero image
  const yBg = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 140]);
  const scaleBg = useTransform(scrollY, [0, 600], [1, reduce ? 1 : 1.12]);
  const opacityBg = useTransform(scrollY, [0, 500], [1, 0.35]);

  const filtered = q
    ? (stations as Station[]).filter((s) =>
        `${s.name} ${s.code} ${s.city}`.toLowerCase().includes(q.toLowerCase()),
      )
    : (stations as Station[]).slice(0, 4);

  // Smooth scroll
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = prev;
    };
  }, []);

  const containerVar: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
  };
  const itemVar: Variants = {
    hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Cinematic Hero */}
        <section className="relative isolate overflow-hidden">
          {/* Parallax background image */}
          <motion.div
            aria-hidden
            style={{
              y: yBg,
              scale: scaleBg,
              opacity: opacityBg,
              backgroundImage: `url(${heroImg})`,
            }}
            className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center will-change-transform"
          />
          {/* Cinematic gradient overlays */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/55 via-background/70 to-background"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,transparent_0%,var(--background)_85%)]"
          />
          {/* Aurora glows */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div
              className="absolute -top-32 -right-24 h-[420px] w-[420px] rounded-full opacity-50 blur-3xl animate-aurora"
              style={{
                background: "radial-gradient(closest-side, var(--lounge), transparent 70%)",
              }}
            />
            <div
              className="absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full opacity-40 blur-3xl animate-aurora"
              style={{
                background: "radial-gradient(closest-side, var(--seating), transparent 70%)",
                animationDelay: "-9s",
              }}
            />
          </div>

          <motion.div
            variants={containerVar}
            initial="hidden"
            animate="show"
            className="mx-auto max-w-6xl px-4 py-24 sm:py-36 lg:py-44"
          >
            <div className="mx-auto max-w-3xl text-center sm:text-left">
              <motion.span
                variants={itemVar}
                className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-foreground/90 ring-1 ring-border/60 shadow-sm"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />{" "}
                {t("home.badge")}
              </motion.span>

              <motion.h1
                variants={itemVar}
                className="mt-6 bg-gradient-to-br from-foreground via-foreground to-foreground/70 bg-clip-text text-4xl font-bold tracking-tight text-transparent drop-shadow-sm sm:text-6xl lg:text-7xl"
              >
                {t("home.title")}
              </motion.h1>

              <motion.p
                variants={itemVar}
                className="mt-5 max-w-xl text-lg text-muted-foreground sm:mx-0 mx-auto"
              >
                {t("home.subtitle")}
              </motion.p>

              <motion.form
                variants={itemVar}
                className="glass mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border/60 p-2 shadow-lg transition-all focus-within:shadow-xl focus-within:border-primary/50 sm:mx-0 mx-auto"
                onSubmit={(e) => e.preventDefault()}
              >
                <Search className="ml-2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("home.searchPlaceholder")}
                  className="border-0 bg-transparent shadow-none focus-visible:ring-0"
                />
                <Button asChild className="btn-glow">
                  <Link to="/stations">{t("common.browseAll")}</Link>
                </Button>
              </motion.form>

              {filtered.length > 0 && (
                <motion.div
                  variants={itemVar}
                  className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start"
                >
                  {filtered.map((s: Station) => (
                    <Link
                      key={s.id}
                      to="/station/$id"
                      params={{ id: s.id }}
                      className="glass rounded-full border border-border/60 px-3 py-1.5 text-sm shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                    >
                      {s.name} <span className="text-muted-foreground">· {s.code}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Soft fade into next section */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background"
          />
        </section>

        {/* Feature cards */}
        <section className="mx-auto max-w-6xl px-4 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-10 text-center sm:text-left"
          >
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("home.title")}</h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={containerVar}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              {
                icon: <MapPin className="h-5 w-5" />,
                tone: "var(--lounge)",
                title: t("home.features.map.title"),
                desc: t("home.features.map.desc"),
              },
              {
                icon: <Gauge className="h-5 w-5" />,
                tone: "var(--seating)",
                title: t("home.features.live.title"),
                desc: t("home.features.live.desc"),
              },
              {
                icon: <IndianRupee className="h-5 w-5" />,
                tone: "var(--locker)",
                title: t("home.features.price.title"),
                desc: t("home.features.price.desc"),
              },
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                tone: "var(--washroom)",
                title: t("home.features.safety.title"),
                desc: t("home.features.safety.desc"),
              },
            ].map((f) => (
              <motion.div key={f.title} variants={itemVar}>
                <FeatureCard {...f} />
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-10 flex justify-center">
            <Button asChild size="lg" className="group gap-2 btn-glow">
              <Link to="/stations">
                {t("common.exploreStations")}{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </section>

        <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4">
            <img src={logoUrl} alt="" className="h-6 w-6 opacity-80" />
            <span>StationSense · {t("common.tagline")}</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  tone: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="group card-hover glass relative overflow-hidden rounded-2xl border border-border/70 p-5 shadow-sm"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px -z-10 rounded-2xl opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60"
        style={{ background: `radial-gradient(circle at 30% 0%, ${tone}, transparent 60%)` }}
      />
      <div
        className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md transition-transform group-hover:scale-110 group-hover:rotate-3"
        style={{ backgroundColor: tone }}
      >
        {icon}
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </motion.div>
  );
}

import { Link } from "@tanstack/react-router";
import { MapPin, LogOut, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSession } from "@/hooks/use-session";
import { clearSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import logoUrl from "@/assets/logo.png";

export function SiteHeader() {
  const { session, hydrated } = useSession();
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-background/70 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="group flex items-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition-all group-hover:ring-primary/40 group-hover:shadow-md">
            <img
              src={logoUrl}
              alt="StationSense logo"
              className="h-10 w-10 object-contain transition-transform group-hover:scale-110"
            />
          </span>
          <div className="leading-tight">
            <div className="text-base font-semibold">StationSense</div>
            <div className="hidden text-[11px] text-muted-foreground sm:block">
              {t("common.tagline")}
            </div>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/stations"
            className="rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:px-3"
            activeProps={{
              className:
                "rounded-lg px-2.5 sm:px-3 py-2 text-sm font-medium text-foreground bg-muted",
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">{t("nav.stations")}</span>
            </span>
          </Link>
          <Link
            to="/lost-found"
            className="rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:px-3"
            activeProps={{
              className:
                "rounded-lg px-2.5 sm:px-3 py-2 text-sm font-medium text-foreground bg-muted",
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">{t("nav.lostFound")}</span>
            </span>
          </Link>
          <Link
            to="/safety"
            className="rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:px-3"
            activeProps={{
              className:
                "rounded-lg px-2.5 sm:px-3 py-2 text-sm font-medium text-foreground bg-muted",
            }}
          >
            {t("nav.safety")}
          </Link>
          <LanguageSwitcher />
          {hydrated && session ? (
            <div className="ml-1 flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <div className="text-xs font-semibold leading-tight">{session.name}</div>
                <div className="text-[11px] text-muted-foreground leading-tight">
                  {session.email}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={clearSession}
                aria-label={t("nav.signOut")}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : hydrated ? (
            <Link to="/login" className="ml-1">
              <Button size="sm">{t("nav.signIn")}</Button>
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}

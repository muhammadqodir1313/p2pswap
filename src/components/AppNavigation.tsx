import { useTranslation } from "@/lib/i18n";
import { ActivityBadge } from "./ActivityCount";
import { useActivityBadge } from "./useActivityCounts";
import { playMotion, workspaceMotion } from "./workspace/motion-runtime";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { createLink, Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Home,
  BookOpen,
  Search,
  MessagesSquare,
  CalendarDays,
  Bell,
  UserRound,
  LogOut,
  Ellipsis,
  UsersRound,
} from "lucide-react";
import {
  appNavigation,
  navigationGroups,
  mobilePrimary,
  mobileMore,
  navigationSearch,
  resolveAppNavigation,
  type AppNavigationItem,
  type AppNavigationId,
} from "@/lib/app-navigation";
import { learningPreviewEnabled } from "@/features/learning/preview";
import { classroomEnabled } from "@/features/classroom/api";
import { useAuth } from "@/lib/auth";
import { BrandMark } from "./BrandMark";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const icons = {
  home: Home,
  discover: Search,
  chats: MessagesSquare,
  learn: BookOpen,
  groups: UsersRound,
  calendar: CalendarDays,
  notifications: Bell,
  profile: UserRound,
};
const BrandLink = createLink(function BrandAnchor({
  "aria-current": _current,
  ...props
}: ComponentProps<"a">) {
  return <a {...props} />;
});
export function AppBrand({ focused = false }: { focused?: boolean }) {
  const { t } = useTranslation();
  return (
    <BrandLink to={focused ? "/" : "/dashboard"} className="peer-app-brand">
      <span className="peer-brand-symbol">
        <BrandMark size={26} />
      </span>
      <span>
        PeerSwap<small>{t("redesign.tagline")}</small>
      </span>
    </BrandLink>
  );
}
let previousIndicatorY: number | undefined;
export function AppNavigation({ chatAvailable, dark }: { chatAvailable: boolean; dark: boolean }) {
  const noticeBadge = useActivityBadge("unreadNotifications");
  const { t, interfaceLanguage } = useTranslation();
  const sidebar = useRef<HTMLElement>(null);
  const dock = useRef<HTMLElement>(null);
  const location = useLocation(),
    navigate = useNavigate();
  const { signOut, loading } = useAuth();
  const [open, setOpen] = useState(false),
    [signingOut, setSigningOut] = useState(false),
    [error, setError] = useState("");
  const openRef = useRef(open);
  openRef.current = open;
  const active = resolveAppNavigation(location.pathname, location.search);

  const moreActive = active === "calendar" || mobileMore.some((id) => id === active);
  useLayoutEffect(() => {
    const bar = dock.current;
    const shell = bar?.closest<HTMLElement>(".peer-app");
    if (!bar || !shell) return;
    const mobile = window.matchMedia("(max-width: 1023px)");
    const viewport = window.visualViewport;
    const clear = () => {
      shell.style.removeProperty("--mobile-dock-base-height");
      shell.style.removeProperty("--mobile-viewport-height");
      shell.style.removeProperty("--mobile-viewport-top");
      shell.style.removeProperty("--mobile-viewport-bottom");
    };
    const update = () => {
      if (!mobile.matches) {
        clear();
        return;
      }
      // Pinch zoom changes the visible bounds too. Only follow the unzoomed viewport.
      const visible = viewport && Math.abs(viewport.scale - 1) < 0.01 ? viewport : undefined;
      const top = Math.max(0, visible?.offsetTop ?? 0);
      const bottom = visible
        ? Math.max(0, document.documentElement.clientHeight - visible.height - top)
        : 0;
      shell.style.setProperty("--mobile-viewport-top", `${top}px`);
      shell.style.setProperty("--mobile-viewport-bottom", `${bottom}px`);
      if (visible) shell.style.setProperty("--mobile-viewport-height", `${visible.height}px`);
      else shell.style.removeProperty("--mobile-viewport-height");
      const { paddingTop, paddingBottom } = getComputedStyle(bar);
      // CSS adds the safe-area inset directly so the dock and its space resize together.
      const baseHeight =
        bar.getBoundingClientRect().height + parseFloat(paddingTop) - parseFloat(paddingBottom);
      shell.style.setProperty("--mobile-dock-base-height", `${baseHeight}px`);
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(bar);
    mobile.addEventListener("change", update);
    window.addEventListener("resize", update);
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      resize.disconnect();
      mobile.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      clear();
    };
  }, []);
  useLayoutEffect(() => {
    const root = sidebar.current;
    const indicator = root?.querySelector<HTMLElement>(".workspace-nav-indicator");
    if (!root || !indicator) return;
    let animation: Animation | undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const position = () => {
      const current = root.querySelector<HTMLElement>("nav [aria-current='page']");
      if (!current || !root.offsetWidth) return;
      const y =
        current.getBoundingClientRect().top -
        root.getBoundingClientRect().top +
        root.scrollTop -
        root.clientTop;
      const painted =
        animation?.playState === "running"
          ? new DOMMatrixReadOnly(getComputedStyle(indicator).transform).m42
          : previousIndicatorY;
      animation?.cancel();
      indicator.style.height = current.offsetHeight + "px";
      indicator.style.transform = `translateY(${y}px)`;
      if (painted !== undefined && Math.abs(painted - y) > 1 && !media.matches)
        animation = playMotion(
          indicator,
          [{ transform: `translateY(${painted}px)` }, { transform: `translateY(${y}px)` }],
          { duration: workspaceMotion.indicator, easing: workspaceMotion.settle },
        );
      previousIndicatorY = y;
    };
    position();
    const resize = new ResizeObserver(position);
    resize.observe(root);
    const current = root.querySelector<HTMLElement>("nav [aria-current='page']");
    if (current) resize.observe(current);
    const stop = () => {
      if (media.matches) animation?.cancel();
    };
    media.addEventListener("change", stop);
    window.addEventListener("resize", position);
    return () => {
      if (animation?.playState === "running")
        previousIndicatorY = new DOMMatrixReadOnly(getComputedStyle(indicator).transform).m42;
      animation?.cancel();
      resize.disconnect();
      media.removeEventListener("change", stop);
      window.removeEventListener("resize", position);
    };
  }, [active, interfaceLanguage]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const close = () => {
      if (media.matches && openRef.current) {
        setOpen(false);
        requestAnimationFrame(() =>
          document.querySelector<HTMLElement>(".peer-sidebar nav [aria-current='page']")?.focus(),
        );
      }
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.searchStr]);
  async function logout() {
    setError("");
    setSigningOut(true);
    try {
      await signOut();
      setOpen(false);
      await navigate({ to: "/" });
    } catch {
      setError(t("redesign.logoutError"));
    } finally {
      setSigningOut(false);
    }
  }
  const destination = (item: AppNavigationItem, compact = false) => (
    <Destination
      key={item.id}
      item={item}
      compact={compact}
      active={active}
      chatAvailable={chatAvailable}
      onNavigate={() => setOpen(false)}
    />
  );
  const logoutButton = (
    <button
      type="button"
      className="peer-nav-link peer-nav-logout"
      disabled={loading || signingOut}
      onClick={() => void logout()}
    >
      <LogOut size={20} aria-hidden="true" />
      <span>{t(signingOut ? "redesign.loggingOut" : "redesign.logout")}</span>
    </button>
  );
  return (
    <>
      <aside ref={sidebar} className="peer-sidebar" aria-label={t("redesign.sidebarLabel")}>
        <span className="workspace-nav-indicator" aria-hidden />
        <AppBrand />
        <nav aria-label={t("redesign.navLabel")}>
          {navigationGroups.map((group) => (
            <section key={group.id} aria-label={t(`redesign.${group.id}`)}>
              <h2>{t(`redesign.${group.id}`)}</h2>
              {appNavigation
                .filter(
                  (item) =>
                    item.group === group.id &&
                    (item.id !== "learn" || learningPreviewEnabled) &&
                    (item.id !== "groups" || classroomEnabled),
                )
                .map((item) => destination(item))}
              {group.id === "account" && logoutButton}
            </section>
          ))}
        </nav>
        {error && (
          <p role="alert" className="peer-nav-error">
            {error}
          </p>
        )}
      </aside>
      <nav className="peer-mobile-header" aria-label={t("redesign.navLabel")}>
        <AppBrand />
        <Link
          to="/chats"
          search={{ tab: "notifications" }}
          activeOptions={{ exact: true, includeSearch: true, explicitUndefined: true }}
          aria-current={active === "notifications" ? "page" : undefined}
          className="peer-mobile-notifications"
          aria-label={
            noticeBadge
              ? `${t("redesign.nav.notifications")} — ${noticeBadge.label}`
              : t("redesign.nav.notifications")
          }
        >
          <Bell size={20} aria-hidden />
          {noticeBadge && <ActivityBadge text={noticeBadge.text} />}
        </Link>
      </nav>
      <nav ref={dock} className="peer-bottom-nav" aria-label={t("redesign.mobileNav")}>
        {mobilePrimary.map((id) =>
          destination(
            appNavigation.find((i) => i.id === id)!,
            true,
          ),
        )}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="peer-nav-link peer-nav-link--compact peer-more-trigger"
              data-active={moreActive || undefined}
            >
              <span className="peer-nav-glyph" aria-hidden="true">
                <Ellipsis size={21} />
              </span>
              <span>{t("redesign.more")}</span>
              <span className="sr-only"> — {t("redesign.moreNav")}</span>
            </button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="peer-more-sheet"
            closeLabel={t("exchangeHome.closeMenu")}
            data-peer-theme={dark ? "app-dark" : "app-light"}
          >
            <span className="peer-sheet-handle" aria-hidden="true" />
            <SheetTitle>{t("redesign.more")}</SheetTitle>
            <SheetDescription>{t("redesign.moreDescription")}</SheetDescription>
            <nav aria-label={t("redesign.moreNav")}>
              {mobileMore
                .filter((id) => id !== "learn" || learningPreviewEnabled)
                .filter((id) => id !== "groups" || classroomEnabled)
                .map((id) => destination(appNavigation.find((i) => i.id === id)!))}
            </nav>
            <div className="peer-sheet-utilities">
              {destination(appNavigation.find((item) => item.id === "calendar")!)}
            </div>
            <div className="peer-sheet-account">
              {logoutButton}
              {error && (
                <p role="alert" className="peer-nav-error">
                  {error}
                </p>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </>
  );
}
function Destination({
  item,
  compact,
  active,
  chatAvailable,
  onNavigate,
}: {
  item: AppNavigationItem;
  compact: boolean;
  active: AppNavigationId | undefined;
  chatAvailable: boolean;
  onNavigate: () => void;
}) {
  const { t } = useTranslation();
  const label = t(`redesign.nav.${item.id}`);
  const badge = useActivityBadge(
    item.id === "chats"
      ? "unreadConversations"
      : item.id === "notifications"
        ? "unreadNotifications"
        : undefined,
  );
  const Icon = icons[item.id];
  const note =
    item.id === "calendar"
      ? t("redesign.sample")
      : item.id === "chats" && !chatAvailable
        ? t("redesign.closed")
        : undefined;
  return (
    <Link
      to={item.to}
      search={navigationSearch(item.id)}
      activeOptions={{ exact: true, includeSearch: true, explicitUndefined: true }}
      activeProps={{}}
      inactiveProps={{}}
      aria-current={active === item.id ? "page" : undefined}
      aria-label={
        badge
          ? `${label} — ${badge.label}`
          : compact && note
            ? `${label} — ${note.toLowerCase()}`
            : undefined
      }
      className={"peer-nav-link" + (compact ? " peer-nav-link--compact" : "")}
      onClick={onNavigate}
    >
      {compact ? (
        <span className="peer-nav-glyph" aria-hidden="true">
          <Icon size={20} strokeWidth={1.8} />
          {badge && <ActivityBadge text={badge.text} />}
        </span>
      ) : (
        <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
      )}
      <span>{label}</span>
      {!compact && badge && <ActivityBadge text={badge.text} />}
      {note && <small className="peer-nav-note">{note}</small>}
    </Link>
  );
}

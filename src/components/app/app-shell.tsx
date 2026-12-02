import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, Download, LogOut, Menu, Moon, RotateCcw, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { NAV, MOBILE_NAV } from "./nav";
import { MemberAvatar } from "./ui-bits";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

interface InstallEvent extends Event { prompt: () => Promise<void> }

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useMess();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const groups = [
    ["main", null],
    ["manage", t("manage")],
    ["community", t("community")],
  ] as const;
  return (
    <nav className="flex flex-col gap-5">
      {groups.map(([g, label]) => (
        <div key={g} className="flex flex-col gap-0.5">
          {label && <div className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>}
          {NAV.filter((n) => n.group === g).map((n) => {
            const active = n.to === "/" ? path === "/" : path.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/80 hover:bg-muted hover:text-sidebar-foreground",
                )}
              >
                <n.icon className="size-4 shrink-0" />
                {t(n.key)}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, me, setSettings, reset, t } = useMess();
  const [moreOpen, setMoreOpen] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const unread = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-14 items-center px-5"><Logo /></div>
        <div className="flex-1 overflow-y-auto px-3 py-3"><NavLinks /></div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="lg:hidden"><Logo compact /></div>
          <Select value={state.settings.messName} onValueChange={(v) => { setSettings({ messName: v }); toast.success(`Switched to ${v}`); }}>
            <SelectTrigger className="h-9 w-auto max-w-[11rem] border-none bg-transparent px-2 text-sm font-medium shadow-none sm:max-w-none" aria-label="Current mess">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {state.settings.messes.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="ml-auto flex items-center gap-1">
            {install && (
              <Button variant="ghost" size="sm" onClick={async () => { await install.prompt(); setInstall(null); }}>
                <Download className="size-4" /> <span className="hidden sm:inline">Install app</span>
              </Button>
            )}
            <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => setSettings({ theme: state.settings.theme === "dark" ? "light" : "dark" })}>
              {state.settings.theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Button variant="ghost" size="icon" asChild aria-label="Notifications">
              <Link to="/notifications" className="relative">
                <Bell className="size-4" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">{unread}</span>}
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className="ml-1 rounded-full" aria-label="Profile menu">
                {me && <MemberAvatar name={me.name} className="size-8" />}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-sm">{me?.name}</div>
                  <div className="text-xs font-normal capitalize text-muted-foreground">{me?.role}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/settings"><UserRound className="size-4" /> Profile & settings</Link></DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger><LogOut className="size-4" /> View as member</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {state.members.map((m) => (
                      <DropdownMenuItem key={m.id} onClick={() => { setSettings({ currentUserId: m.id }); toast(`Now viewing as ${m.name}`); }}>
                        {m.name} <span className="ml-auto text-xs capitalize text-muted-foreground">{m.role}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { reset(); toast.success("Demo data restored"); }}>
                  <RotateCcw className="size-4" /> Reset demo data
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:pb-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background lg:hidden">
        {MOBILE_NAV.map((to) => {
          const n = NAV.find((x) => x.to === to)!;
          const active = to === "/" ? path === "/" : path.startsWith(to);
          return (
            <Link key={to} to={to} className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active ? "text-primary" : "text-muted-foreground")}>
              <n.icon className="size-5" />
              <span className="max-w-full truncate px-1">{t(n.key).split(" ")[0]}</span>
            </Link>
          );
        })}
        <button onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground">
          <Menu className="size-5" /> {t("more")}
        </button>
      </nav>
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto bg-sidebar">
          <SheetHeader><SheetTitle className="text-left"><Logo /></SheetTitle></SheetHeader>
          <div className="px-2"><NavLinks onNavigate={() => setMoreOpen(false)} /></div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

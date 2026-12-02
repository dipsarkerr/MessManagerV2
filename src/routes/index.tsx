import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarPlus, Megaphone, ShoppingBasket, UserPlus, UtensilsCrossed, Vote, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { summarize, mealCount, inMonth } from "@/lib/calc";
import { formatShortDate, monthLabel, shiftMonth } from "@/lib/format";
import { DEMO_TODAY } from "@/lib/mock-data";
import { MonthPicker, PageHeader, Panel, Stat, MemberAvatar, Pill, EmptyState } from "@/components/app/ui-bits";
import { AnnouncementDialog, DepositDialog, ExpenseDialog, MealDialog, MemberDialog, PollDialog } from "@/components/app/forms/entity-forms";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — MessMate" },
      { name: "description", content: "Your mess at a glance: meal rate, bazar, deposits and balances." },
      { property: "og:title", content: "Dashboard — MessMate" },
      { property: "og:description", content: "Your mess at a glance: meal rate, bazar, deposits and balances." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

type Quick = "meal" | "expense" | "deposit" | "member" | "announce" | "poll" | null;

const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 };

function Dashboard() {
  const { state, me, t, money, memberName, setSettings, update, isManager } = useMess();
  const month = state.settings.month;
  const [quick, setQuick] = useState<Quick>(null);
  const sum = useMemo(() => summarize(state, month), [state, month]);
  const mine = sum.accounts.find((a) => a.memberId === me?.id);

  const trend = useMemo(() => [-3, -2, -1, 0].map((d) => {
    const m = shiftMonth(month, d);
    const s = summarize(state, m);
    return { month: monthLabel(m).slice(0, 3), Bazar: Math.round(s.bazar), Other: Math.round(s.other) };
  }), [state, month]);

  const daily = useMemo(() => {
    const map = new Map<string, number>();
    state.meals.filter((m) => inMonth(m.date, month)).forEach((m) => map.set(m.date, (map.get(m.date) ?? 0) + mealCount(m)));
    return [...map.entries()].sort().map(([date, meals]) => ({ day: date.slice(8), meals }));
  }, [state.meals, month]);

  const recent = [
    ...state.expenses.map((e) => ({ id: e.id, date: e.date, label: `${e.category} · ${e.description || "—"}`, who: e.paidBy, amount: -e.amount })),
    ...state.deposits.filter((d) => d.status === "approved").map((d) => ({ id: d.id, date: d.date, label: `Deposit · ${d.method}`, who: d.memberId, amount: d.amount })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  const upcoming = state.schedule.filter((s) => s.status === "upcoming" && s.date >= DEMO_TODAY).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const pending = state.deposits.filter((d) => d.status === "pending");

  const actions = [
    { k: "meal", label: "Add meal", icon: UtensilsCrossed },
    { k: "expense", label: "Add bazar expense", icon: ShoppingBasket },
    { k: "deposit", label: "Add deposit", icon: Wallet },
    { k: "member", label: "Invite member", icon: UserPlus },
    { k: "announce", label: "Announcement", icon: Megaphone },
    { k: "poll", label: "Weekend poll", icon: Vote },
  ] as const;

  return (
    <>
      <PageHeader
        title={`${t("welcome")}, ${me?.name.split(" ")[0] ?? ""}`}
        description={`${state.settings.messName} · ${monthLabel(month)}`}
        actions={<MonthPicker month={month} onChange={(m) => setSettings({ month: m })} />}
      />

      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {actions.map((a) => (
          <button key={a.k} onClick={() => setQuick(a.k)} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent/40">
            <a.icon className="size-4 shrink-0 text-primary" /> <span className="truncate">{a.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("mealRate")} value={money(sum.mealRate)} hint="per meal" />
        <Stat label={t("totalMeals")} value={sum.totalMeals.toLocaleString("en-IN")} hint={`${state.members.length} ${t("totalMembers").toLowerCase()}`} />
        <Stat label={t("totalBazar")} value={money(sum.bazar)} hint="bazar + grocery" />
        <Stat label={t("totalDeposits")} value={money(sum.deposits)} hint="approved" />
        <Stat label={t("otherExpenses")} value={money(sum.other)} hint="utilities, maintenance" />
        <Stat label={t("totalMembers")} value={String(state.members.length)} hint={`${state.members.filter((m) => m.mealOn).length} with meals on`} />
        <div className="col-span-2">
          <div className="flex h-full items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3.5">
            <div>
              <div className="text-xs text-muted-foreground">{t("yourBalance")}</div>
              <div className={`mt-1 text-xl font-semibold tabular-nums ${(mine?.balance ?? 0) >= 0 ? "text-primary" : "text-destructive"}`}>{money(mine?.balance ?? 0)}</div>
              <div className="text-xs text-muted-foreground">{(mine?.balance ?? 0) >= 0 ? "Advance" : "Due"} · {mine?.meals ?? 0} meals this month</div>
            </div>
            <Button asChild variant="outline" size="sm"><Link to="/deposits">Statement</Link></Button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Monthly expenses">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={trend}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} stroke="var(--muted-foreground)" tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => money(v)} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="Bazar" stackId="a" fill="var(--chart-1)" />
                <Bar dataKey="Other" stackId="a" fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Daily meal consumption">
          <div className="h-56">
            {daily.length ? (
              <ResponsiveContainer>
                <LineChart data={daily}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} width={32} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="meals" stroke="var(--chart-1)" strokeWidth={2} dot={daily.length < 10} />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyState title="No meals recorded this month" />}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Recent transactions" className="lg:col-span-2" action={<Link to="/expenses" className="text-xs text-primary hover:underline">View all</Link>}>
          <ul className="divide-y">
            {recent.map((r) => (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm">{r.label}</div>
                  <div className="text-xs text-muted-foreground">{memberName(r.who)} · {formatShortDate(r.date)}</div>
                </div>
                <div className={`text-sm font-medium tabular-nums ${r.amount > 0 ? "text-primary" : ""}`}>{r.amount > 0 ? "+" : ""}{money(r.amount)}</div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Pending approvals">
          {pending.length === 0 ? <p className="text-sm text-muted-foreground">Nothing waiting. All caught up.</p> : (
            <ul className="flex flex-col gap-3">
              {pending.map((d) => (
                <li key={d.id} className="flex flex-col gap-2">
                  <div className="text-sm"><span className="font-medium">{memberName(d.memberId)}</span> · {money(d.amount)} via {d.method}</div>
                  {isManager ? (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => { update("deposits", d.id, { status: "approved" }); toast.success("Deposit approved"); }}>Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => { update("deposits", d.id, { status: "rejected" }); toast("Deposit rejected"); }}>Reject</Button>
                    </div>
                  ) : <Pill tone="amber">Waiting for manager</Pill>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Upcoming bazar" action={<Link to="/schedule" className="text-xs text-primary hover:underline">Schedule</Link>}>
          {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming assignments.</p> : (
            <ul className="flex flex-col gap-3">
              {upcoming.map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <MemberAvatar name={memberName(s.memberId)} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{memberName(s.memberId)}</div>
                    <div className="text-xs text-muted-foreground">{formatShortDate(s.date)}{s.note ? ` · ${s.note}` : ""}</div>
                  </div>
                  {s.date === DEMO_TODAY && <Pill tone="green">Today</Pill>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Announcements" className="lg:col-span-2" action={<Button variant="ghost" size="sm" onClick={() => setQuick("announce")}><CalendarPlus className="size-4" /> New</Button>}>
          <ul className="flex flex-col gap-3">
            {state.announcements.slice(0, 3).map((a) => (
              <li key={a.id} className="border-l-2 border-primary/50 pl-3">
                <div className="text-sm font-medium">{a.title}</div>
                <p className="text-sm text-muted-foreground">{a.body}</p>
                <div className="mt-0.5 text-xs text-muted-foreground">{memberName(a.by)} · {formatShortDate(a.date)}</div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <MealDialog open={quick === "meal"} onOpenChange={(o) => !o && setQuick(null)} />
      <ExpenseDialog open={quick === "expense"} onOpenChange={(o) => !o && setQuick(null)} />
      <DepositDialog open={quick === "deposit"} onOpenChange={(o) => !o && setQuick(null)} />
      <MemberDialog open={quick === "member"} onOpenChange={(o) => !o && setQuick(null)} />
      <AnnouncementDialog open={quick === "announce"} onOpenChange={(o) => !o && setQuick(null)} />
      <PollDialog open={quick === "poll"} onOpenChange={(o) => !o && setQuick(null)} />
    </>
  );
}

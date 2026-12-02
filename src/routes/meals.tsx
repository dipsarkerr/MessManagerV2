import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { inMonth, mealCount, summarize } from "@/lib/calc";
import { formatDate } from "@/lib/format";
import type { MealEntry } from "@/lib/types";
import { ConfirmDelete, EmptyState, MemberAvatar, MonthPicker, PageHeader, Panel, Pill, Stat } from "@/components/app/ui-bits";
import { MealDialog } from "@/components/app/forms/entity-forms";
import { MemberSelect } from "@/components/app/forms/member-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/meals")({
  head: pageHead("Meals", "Daily meal records, on/off and monthly meal summaries."),
  component: MealsPage,
});

const show = (n: number) => (n === 0 ? "–" : n === 0.5 ? "½" : String(n));
const PAGE = 15;

function MealsPage() {
  const { state, money, memberName, remove, update, setSettings, t } = useMess();
  const month = state.settings.month;
  const [dialog, setDialog] = useState<{ open: boolean; item: MealEntry | null }>({ open: false, item: null });
  const [member, setMember] = useState("all");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const sum = useMemo(() => summarize(state, month), [state, month]);

  const rows = useMemo(() => state.meals
    .filter((m) => inMonth(m.date, month))
    .filter((m) => member === "all" || m.memberId === member)
    .filter((m) => !date || m.date === date)
    .sort((a, b) => b.date.localeCompare(a.date) || a.memberId.localeCompare(b.memberId)), [state.meals, month, member, date]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const visible = rows.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE);

  const byDay = useMemo(() => {
    const map = new Map<string, number>();
    state.meals.filter((m) => inMonth(m.date, month)).forEach((m) => map.set(m.date, (map.get(m.date) ?? 0) + mealCount(m)));
    return map;
  }, [state.meals, month]);
  const [y, mo] = month.split("-").map(Number);
  const daysInMonth = new Date(y ?? 2026, mo ?? 1, 0).getDate();
  const firstDow = new Date(y ?? 2026, (mo ?? 1) - 1, 1).getDay();

  const today = date ? state.meals.filter((m) => m.date === date) : [];

  return (
    <>
      <PageHeader title={t("meals")} description="Record breakfast, lunch and dinner for each member."
        actions={<>
          <MonthPicker month={month} onChange={(m) => { setSettings({ month: m }); setPage(1); setDate(""); }} />
          <Button onClick={() => setDialog({ open: true, item: null })}><Plus className="size-4" /> Add meal</Button>
        </>} />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total meals" value={sum.totalMeals.toLocaleString("en-IN")} />
        <Stat label="Meal rate" value={money(sum.mealRate)} />
        <Stat label="Guest meals" value={String(state.meals.filter((m) => inMonth(m.date, month)).reduce((s, m) => s + m.guest, 0))} />
        <Stat label="Meals on" value={`${state.members.filter((m) => m.mealOn).length} / ${state.members.length}`} />
      </div>

      <Tabs defaultValue="records">
        <TabsList>
          <TabsTrigger value="records">Records</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="members">Member summary</TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="mt-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <MemberSelect allowAll value={member} onChange={(v) => { setMember(v); setPage(1); }} className="w-48" />
            <Input type="date" aria-label="Filter by date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} className="w-44" />
            {(member !== "all" || date) && <Button variant="ghost" size="sm" onClick={() => { setMember("all"); setDate(""); }}><X className="size-4" /> Clear</Button>}
            <span className="ml-auto text-xs text-muted-foreground">{rows.length} entries</span>
          </div>
          {date && today.length > 0 && (
            <div className="mb-3 rounded-md border bg-accent/40 px-3 py-2 text-sm">
              Daily summary for {formatDate(date)}: <b>{today.reduce((s, m) => s + mealCount(m), 0)}</b> meals · breakfast {today.reduce((s, m) => s + m.breakfast, 0)}, lunch {today.reduce((s, m) => s + m.lunch, 0)}, dinner {today.reduce((s, m) => s + m.dinner, 0)}
            </div>
          )}
          {rows.length === 0 ? <EmptyState title="No meal entries" text="Try another month or clear filters." /> : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Date</TableHead><TableHead>Member</TableHead>
                  <TableHead className="text-center">B</TableHead><TableHead className="text-center">L</TableHead><TableHead className="text-center">D</TableHead>
                  <TableHead className="text-center">Guest</TableHead><TableHead className="text-right">Total</TableHead><TableHead className="w-20" />
                </TableRow></TableHeader>
                <TableBody>
                  {visible.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="whitespace-nowrap">{formatDate(m.date)}</TableCell>
                      <TableCell className="whitespace-nowrap">{memberName(m.memberId)}</TableCell>
                      <TableCell className="text-center">{show(m.breakfast)}</TableCell>
                      <TableCell className="text-center">{show(m.lunch)}</TableCell>
                      <TableCell className="text-center">{show(m.dinner)}</TableCell>
                      <TableCell className="text-center">{show(m.guest)}</TableCell>
                      <TableCell className="text-right font-medium">{mealCount(m)}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button variant="ghost" size="icon" className="size-8" aria-label="Edit" onClick={() => setDialog({ open: true, item: m })}><Pencil className="size-3.5" /></Button>
                          <ConfirmDelete title="Delete this meal entry?" onConfirm={() => { remove("meals", m.id); toast.success("Entry deleted"); }}
                            trigger={<Button variant="ghost" size="icon" className="size-8" aria-label="Delete"><Trash2 className="size-3.5" /></Button>} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between border-t px-4 py-2 text-sm">
                <span className="text-muted-foreground">Page {Math.min(page, pages)} of {pages}</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="calendar" className="mt-4">
          <Panel title="Meal calendar" action={<span className="text-xs text-muted-foreground">Click a day to see its records</span>}>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1">{d}</div>)}
              {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const d = `${month}-${String(i + 1).padStart(2, "0")}`;
                const v = byDay.get(d);
                return (
                  <button key={d} onClick={() => { setDate(d); toast(`Showing ${formatDate(d)} in Records`); }}
                    className={cn("flex aspect-square flex-col items-center justify-center rounded-md border text-foreground transition-colors hover:border-primary/50 sm:aspect-[4/3]", v ? "bg-accent/40" : "bg-card", date === d && "border-primary")}>
                    <span className="text-xs">{i + 1}</span>
                    <span className="text-sm font-semibold">{v ?? ""}</span>
                  </button>
                );
              })}
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.members.map((mem) => {
              const list = state.meals.filter((m) => m.memberId === mem.id && inMonth(m.date, month));
              const total = list.reduce((s, m) => s + mealCount(m), 0);
              return (
                <div key={mem.id} className="rounded-lg border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <MemberAvatar name={mem.name} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{mem.name}</div>
                      <div className="text-xs text-muted-foreground">{total} meals · {money(total * sum.mealRate)}</div>
                    </div>
                    <label className="flex items-center gap-2 text-xs">
                      {mem.mealOn ? <Pill tone="green">On</Pill> : <Pill>Off</Pill>}
                      <Switch aria-label={`Meal on for ${mem.name}`} checked={mem.mealOn} onCheckedChange={(v) => { update("members", mem.id, { mealOn: v }); toast.success(`Meals turned ${v ? "on" : "off"} for ${mem.name}`); }} />
                    </label>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                    {([["Breakfast", "breakfast"], ["Lunch", "lunch"], ["Dinner", "dinner"], ["Guest", "guest"]] as const).map(([l, k]) => (
                      <div key={k} className="rounded bg-muted py-1.5"><div className="text-muted-foreground">{l}</div><div className="font-semibold">{list.reduce((s, m) => s + m[k], 0)}</div></div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
      <MealDialog open={dialog.open} initial={dialog.item} onOpenChange={(o) => setDialog({ open: o, item: o ? dialog.item : null })} />
    </>
  );
}

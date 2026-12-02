import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpDown, Paperclip, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { inMonth } from "@/lib/calc";
import { formatDate } from "@/lib/format";
import { resolveImage } from "@/lib/images";
import { EXPENSE_CATEGORIES, MEAL_CATEGORIES, type Expense } from "@/lib/types";
import { ConfirmDelete, EmptyState, MonthPicker, PageHeader, Panel, Pill, Stat } from "@/components/app/ui-bits";
import { ExpenseDialog } from "@/components/app/forms/entity-forms";
import { MemberSelect, SimpleSelect } from "@/components/app/forms/member-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/expenses")({
  head: pageHead("Bazar & Expenses", "Track bazar, utilities, rent and other shared expenses."),
  component: ExpensesPage,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function ExpensesPage() {
  const { state, money, memberName, remove, setSettings, t } = useMess();
  const month = state.settings.month;
  const [dialog, setDialog] = useState<{ open: boolean; item: Expense | null }>({ open: false, item: null });
  const [kind, setKind] = useState<"all" | "bazar" | "shared">("all");
  const [cat, setCat] = useState("all");
  const [member, setMember] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ by: "date" | "amount"; dir: 1 | -1 }>({ by: "date", dir: -1 });
  const [receipt, setReceipt] = useState<string | null>(null);

  const monthly = state.expenses.filter((e) => inMonth(e.date, month));
  const rows = useMemo(() => monthly
    .filter((e) => kind === "all" || (kind === "bazar") === MEAL_CATEGORIES.includes(e.category))
    .filter((e) => cat === "all" || e.category === cat)
    .filter((e) => member === "all" || e.paidBy === member)
    .filter((e) => !q || `${e.description} ${e.category} ${memberName(e.paidBy)}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort.dir * (sort.by === "date" ? a.date.localeCompare(b.date) : a.amount - b.amount)),
  [monthly, kind, cat, member, q, sort, memberName]);

  const bazar = monthly.filter((e) => MEAL_CATEGORIES.includes(e.category)).reduce((s, e) => s + e.amount, 0);
  const shared = monthly.filter((e) => !MEAL_CATEGORIES.includes(e.category)).reduce((s, e) => s + e.amount, 0);
  const byCat = EXPENSE_CATEGORIES.map((c) => ({ name: c, value: monthly.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((x) => x.value > 0);
  const toggleSort = (by: "date" | "amount") => setSort((s) => ({ by, dir: s.by === by ? (s.dir === 1 ? -1 : 1) : -1 }));

  return (
    <>
      <PageHeader title={t("expenses")} description="Bazar counts toward the meal rate. Other expenses are split between members."
        actions={<>
          <MonthPicker month={month} onChange={(m) => setSettings({ month: m })} />
          <Button onClick={() => setDialog({ open: true, item: null })}><Plus className="size-4" /> Add expense</Button>
        </>} />
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-2">
          <Stat label="Bazar & grocery (meal cost)" value={money(bazar)} hint={`${monthly.filter((e) => MEAL_CATEGORIES.includes(e.category)).length} entries`} />
          <Stat label="Shared expenses" value={money(shared)} hint="utilities, rent, maintenance" />
          <Stat label="Total this month" value={money(bazar + shared)} />
          <Stat label="Largest category" value={[...byCat].sort((a, b) => b.value - a.value)[0]?.name ?? "—"} />
        </div>
        <Panel title="By category">
          {byCat.length ? (
            <div className="flex items-center gap-3">
              <div className="h-36 w-36 shrink-0">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={byCat} dataKey="value" innerRadius={38} outerRadius={64} strokeWidth={1} stroke="var(--card)">
                      {byCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => money(v)} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="min-w-0 flex-1 space-y-1 text-xs">
                {byCat.map((c, i) => (
                  <li key={c.name} className="flex items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="truncate">{c.name}</span>
                    <span className="ml-auto tabular-nums text-muted-foreground">{money(c.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="text-sm text-muted-foreground">No expenses this month.</p>}
        </Panel>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Tabs value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="bazar">Bazar</TabsTrigger><TabsTrigger value="shared">Shared</TabsTrigger></TabsList>
        </Tabs>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search expenses" aria-label="Search expenses" value={q} onChange={(e) => setQ(e.target.value)} className="w-56 pl-8" />
        </div>
        <SimpleSelect label="Category filter" value={cat} onChange={setCat} options={["all", ...EXPENSE_CATEGORIES].map((c) => ({ value: c, label: c === "all" ? "All categories" : c }))} className="w-40" />
        <MemberSelect allowAll value={member} onChange={setMember} className="w-44" />
      </div>

      {rows.length === 0 ? <EmptyState title="No expenses found" text="Change the filters or add a new expense." /> : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader><TableRow>
              <TableHead><button className="inline-flex items-center gap-1" onClick={() => toggleSort("date")}>Date <ArrowUpDown className="size-3" /></button></TableHead>
              <TableHead>Category</TableHead><TableHead>Description</TableHead><TableHead>Paid by</TableHead>
              <TableHead className="text-right"><button className="inline-flex items-center gap-1" onClick={() => toggleSort("amount")}>Amount <ArrowUpDown className="size-3" /></button></TableHead>
              <TableHead className="w-28" />
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap">{formatDate(e.date)}</TableCell>
                  <TableCell><Pill tone={MEAL_CATEGORIES.includes(e.category) ? "green" : "amber"}>{e.category}</Pill></TableCell>
                  <TableCell className="max-w-64 truncate">{e.description || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{memberName(e.paidBy)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{money(e.amount)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      {e.receipt && <Button variant="ghost" size="icon" className="size-8" aria-label="View receipt" onClick={() => setReceipt(resolveImage(e.receipt))}><Paperclip className="size-3.5" /></Button>}
                      <Button variant="ghost" size="icon" className="size-8" aria-label="Edit" onClick={() => setDialog({ open: true, item: e })}><Pencil className="size-3.5" /></Button>
                      <ConfirmDelete title="Delete this expense?" onConfirm={() => { remove("expenses", e.id); toast.success("Expense deleted"); }}
                        trigger={<Button variant="ghost" size="icon" className="size-8" aria-label="Delete"><Trash2 className="size-3.5" /></Button>} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <ExpenseDialog open={dialog.open} initial={dialog.item} onOpenChange={(o) => setDialog({ open: o, item: o ? dialog.item : null })} />
      <Dialog open={!!receipt} onOpenChange={(o) => !o && setReceipt(null)}>
        <DialogContent><DialogHeader><DialogTitle>Receipt</DialogTitle></DialogHeader>{receipt && <img src={receipt} alt="Receipt" className="max-h-[70vh] w-full rounded-md object-contain" />}</DialogContent>
      </Dialog>
    </>
  );
}

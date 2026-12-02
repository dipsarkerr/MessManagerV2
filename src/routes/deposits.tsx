import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { inMonth, summarize } from "@/lib/calc";
import { formatDate } from "@/lib/format";
import type { Deposit } from "@/lib/types";
import { ConfirmDelete, EmptyState, MonthPicker, PageHeader, Panel, Pill, Stat } from "@/components/app/ui-bits";
import { DepositDialog } from "@/components/app/forms/entity-forms";
import { MemberSelect } from "@/components/app/forms/member-select";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/deposits")({
  head: pageHead("Deposits", "Member deposits, approvals and account statements."),
  component: DepositsPage,
});

const tone = { approved: "green", pending: "amber", rejected: "red" } as const;

function DepositsPage() {
  const { state, money, memberName, update, remove, setSettings, isManager, me, t } = useMess();
  const month = state.settings.month;
  const [dialog, setDialog] = useState<{ open: boolean; item: Deposit | null }>({ open: false, item: null });
  const [member, setMember] = useState("all");
  const [stmt, setStmt] = useState(me?.id ?? "m1");
  const sum = useMemo(() => summarize(state, month), [state, month]);
  const pending = state.deposits.filter((d) => d.status === "pending");
  const history = state.deposits.filter((d) => d.status !== "pending" && inMonth(d.date, month) && (member === "all" || d.memberId === member)).sort((a, b) => b.date.localeCompare(a.date));
  const acc = sum.accounts.find((a) => a.memberId === stmt);
  const setStatus = (d: Deposit, status: Deposit["status"]) => { update("deposits", d.id, { status }); toast.success(status === "approved" ? `Approved ${money(d.amount)} from ${memberName(d.memberId)}` : "Request rejected"); };

  return (
    <>
      <PageHeader title={t("deposits")} description="Approved deposits count toward each member's balance."
        actions={<>
          <MonthPicker month={month} onChange={(m) => setSettings({ month: m })} />
          <Button onClick={() => setDialog({ open: true, item: null })}><Plus className="size-4" /> {isManager ? "Add deposit" : "Request deposit"}</Button>
        </>} />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total deposits" value={money(sum.deposits)} />
        <Stat label="Pending requests" value={String(pending.length)} hint={money(pending.reduce((s, d) => s + d.amount, 0))} />
        <Stat label="Members in advance" value={String(sum.accounts.filter((a) => a.balance >= 0).length)} tone="good" />
        <Stat label="Members with dues" value={String(sum.accounts.filter((a) => a.balance < 0).length)} tone="bad" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Panel title={`Pending requests (${pending.length})`}>
            {pending.length === 0 ? <p className="text-sm text-muted-foreground">No pending requests.</p> : (
              <ul className="divide-y">
                {pending.map((d) => (
                  <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{memberName(d.memberId)} · {money(d.amount)}</div>
                      <div className="truncate text-xs text-muted-foreground">{d.method} · {d.reference || "no reference"} · {formatDate(d.date)}</div>
                    </div>
                    {isManager ? (
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => setStatus(d, "approved")}><Check className="size-4" /> Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => setStatus(d, "rejected")}><X className="size-4" /> Reject</Button>
                      </div>
                    ) : <Pill tone="amber">Pending</Pill>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Deposit history" action={<MemberSelect allowAll value={member} onChange={setMember} className="h-8 w-44" />}>
            {history.length === 0 ? <EmptyState title="No deposits this month" /> : (
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Member</TableHead><TableHead>Method</TableHead><TableHead>Reference</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Amount</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {history.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="whitespace-nowrap">{formatDate(d.date)}</TableCell>
                      <TableCell className="whitespace-nowrap">{memberName(d.memberId)}</TableCell>
                      <TableCell>{d.method}</TableCell>
                      <TableCell className="font-mono text-xs">{d.reference || "—"}</TableCell>
                      <TableCell><Pill tone={tone[d.status]}>{d.status}</Pill></TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{money(d.amount)}</TableCell>
                      <TableCell>
                        {isManager && <div className="flex justify-end">
                          <Button variant="ghost" size="icon" className="size-8" aria-label="Edit" onClick={() => setDialog({ open: true, item: d })}><Pencil className="size-3.5" /></Button>
                          <ConfirmDelete title="Delete this deposit?" onConfirm={() => { remove("deposits", d.id); toast.success("Deposit deleted"); }} trigger={<Button variant="ghost" size="icon" className="size-8" aria-label="Delete"><Trash2 className="size-3.5" /></Button>} />
                        </div>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="Account statement" action={<MemberSelect value={stmt} onChange={setStmt} className="h-8 w-40" />}>
            {acc && (
              <dl className="flex flex-col gap-2 text-sm">
                <Row l="Total deposits" v={money(acc.deposits)} />
                <Row l={`Meal cost (${acc.meals} × ${money(sum.mealRate)})`} v={`− ${money(acc.mealCost)}`} />
                <Row l="Shared expenses (equal split)" v={`− ${money(acc.sharedCost)}`} />
                <Row l="Room rent share" v={`− ${money(acc.rent)}`} />
                <div className="mt-1 flex justify-between border-t pt-3 font-semibold">
                  <dt>{acc.balance >= 0 ? "Remaining balance" : "Amount due"}</dt>
                  <dd className={acc.balance >= 0 ? "text-primary" : "text-destructive"}>{money(Math.abs(acc.balance))}</dd>
                </div>
              </dl>
            )}
          </Panel>
          <Panel title="All balances">
            <ul className="flex flex-col gap-2 text-sm">
              {sum.accounts.map((a) => (
                <li key={a.memberId}>
                  <button className="flex w-full justify-between rounded px-1 py-0.5 text-left hover:bg-muted" onClick={() => setStmt(a.memberId)}>
                    <span className="truncate">{memberName(a.memberId)}</span>
                    <span className={`tabular-nums ${a.balance >= 0 ? "text-primary" : "text-destructive"}`}>{money(a.balance)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
      <DepositDialog open={dialog.open} initial={dialog.item} onOpenChange={(o) => setDialog({ open: o, item: o ? dialog.item : null })} />
    </>
  );
}

function Row({ l, v }: { l: string; v: string }) {
  return <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{l}</dt><dd className="tabular-nums">{v}</dd></div>;
}

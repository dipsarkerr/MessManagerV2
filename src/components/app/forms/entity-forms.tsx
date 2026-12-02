// Reusable add/edit dialogs used by both the module pages and the dashboard quick actions.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { useMess } from "@/lib/store";
import { uid } from "@/lib/format";
import { DEMO_TODAY } from "@/lib/mock-data";
import { EXPENSE_CATEGORIES, type Announcement, type Deposit, type Expense, type MealEntry, type Member, type Poll } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormDialog } from "./form-dialog";
import { MemberSelect, SimpleSelect } from "./member-select";
import { Field, ImageField } from "../ui-bits";

interface DialogProps<T> { open: boolean; onOpenChange: (o: boolean) => void; initial?: T | null }

const portion = [{ value: "0", label: "Off" }, { value: "0.5", label: "Half" }, { value: "1", label: "Full" }];

export function MealDialog({ open, onOpenChange, initial }: DialogProps<MealEntry>) {
  const { add, update, state } = useMess();
  const blank = (): MealEntry => ({ id: uid("meal"), date: DEMO_TODAY, memberId: state.settings.currentUserId, breakfast: 1, lunch: 1, dinner: 1, guest: 0 });
  const [f, setF] = useState<MealEntry>(blank);
  useEffect(() => { if (open) setF(initial ?? blank()); }, [open, initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    if (initial) update("meals", f.id, f);
    else {
      const dup = state.meals.find((m) => m.date === f.date && m.memberId === f.memberId);
      if (dup) { update("meals", dup.id, { ...f, id: dup.id }); toast.success("Updated existing entry for that day"); onOpenChange(false); return; }
      add("meals", f);
    }
    toast.success(initial ? "Meal entry updated" : "Meal entry added");
    onOpenChange(false);
  };
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={initial ? "Edit meal entry" : "Add meal entry"} onSubmit={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date"><Input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Member"><MemberSelect value={f.memberId} onChange={(v) => setF({ ...f, memberId: v })} /></Field>
        {(["breakfast", "lunch", "dinner"] as const).map((k) => (
          <Field key={k} label={k[0]!.toUpperCase() + k.slice(1)}>
            <SimpleSelect label={k} value={String(f[k])} options={portion} onChange={(v) => setF({ ...f, [k]: Number(v) })} />
          </Field>
        ))}
        <Field label="Guest meals"><Input type="number" min={0} max={10} value={f.guest} onChange={(e) => setF({ ...f, guest: Math.max(0, Number(e.target.value)) })} /></Field>
      </div>
    </FormDialog>
  );
}

export function ExpenseDialog({ open, onOpenChange, initial }: DialogProps<Expense>) {
  const { add, update, state } = useMess();
  const blank = (): Expense => ({ id: uid("exp"), date: DEMO_TODAY, category: "Bazar", amount: 0, paidBy: state.settings.currentUserId, description: "", receipt: null });
  const [f, setF] = useState<Expense>(blank);
  useEffect(() => { if (open) setF(initial ?? blank()); }, [open, initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    if (f.amount <= 0) { toast.error("Enter an amount above zero"); return; }
    if (initial) update("expenses", f.id, f); else add("expenses", f);
    toast.success(initial ? "Expense updated" : "Expense added");
    onOpenChange(false);
  };
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={initial ? "Edit expense" : "Add expense"} onSubmit={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date"><Input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Category"><SimpleSelect label="Category" value={f.category} options={EXPENSE_CATEGORIES} onChange={(v) => setF({ ...f, category: v })} /></Field>
        <Field label="Amount (BDT)"><Input type="number" min={1} required value={f.amount || ""} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></Field>
        <Field label="Paid by"><MemberSelect value={f.paidBy} onChange={(v) => setF({ ...f, paidBy: v })} /></Field>
      </div>
      <Field label="Description"><Textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="e.g. Rice 10kg, chicken 2kg" /></Field>
      <ImageField label="Receipt" value={f.receipt} onChange={(v) => setF({ ...f, receipt: v })} />
    </FormDialog>
  );
}

export function DepositDialog({ open, onOpenChange, initial }: DialogProps<Deposit>) {
  const { add, update, state, isManager } = useMess();
  const blank = (): Deposit => ({ id: uid("dep"), date: DEMO_TODAY, memberId: state.settings.currentUserId, amount: 0, method: "bKash", reference: "", status: isManager ? "approved" : "pending" });
  const [f, setF] = useState<Deposit>(blank);
  useEffect(() => { if (open) setF(initial ?? blank()); }, [open, initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    if (f.amount <= 0) { toast.error("Enter an amount above zero"); return; }
    if (initial) update("deposits", f.id, f); else add("deposits", f);
    toast.success(initial ? "Deposit updated" : f.status === "pending" ? "Deposit request sent for approval" : "Deposit added");
    onOpenChange(false);
  };
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={initial ? "Edit deposit" : "Add deposit"} onSubmit={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Member"><MemberSelect value={f.memberId} onChange={(v) => setF({ ...f, memberId: v })} /></Field>
        <Field label="Date"><Input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Amount (BDT)"><Input type="number" min={1} required value={f.amount || ""} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></Field>
        <Field label="Payment method"><SimpleSelect label="Payment method" value={f.method} options={["Cash", "bKash", "Nagad", "Rocket", "Bank"] as const} onChange={(v) => setF({ ...f, method: v })} /></Field>
      </div>
      <Field label="Transaction reference"><Input value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} placeholder="e.g. TXN8472193" /></Field>
      {isManager && <Field label="Status"><SimpleSelect label="Status" value={f.status} options={[{ value: "approved", label: "Approved" }, { value: "pending", label: "Pending" }, { value: "rejected", label: "Rejected" }]} onChange={(v) => setF({ ...f, status: v })} /></Field>}
    </FormDialog>
  );
}

export function MemberDialog({ open, onOpenChange, initial }: DialogProps<Member>) {
  const { add, update, state } = useMess();
  const blank = (): Member => ({ id: uid("m"), name: "", phone: "", email: "", joinDate: DEMO_TODAY, roomId: null, role: "member", mealOn: state.settings.defaultMealOn });
  const [f, setF] = useState<Member>(blank);
  useEffect(() => { if (open) setF(initial ?? blank()); }, [open, initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    if (!f.name.trim()) { toast.error("Name is required"); return; }
    if (initial) update("members", f.id, f); else add("members", f);
    toast.success(initial ? "Member updated" : `${f.name} invited to the mess`);
    onOpenChange(false);
  };
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={initial ? "Edit member" : "Invite member"} onSubmit={save} submitLabel={initial ? "Save" : "Add member"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" className="sm:col-span-2"><Input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Phone"><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="01XXX-XXXXXX" /></Field>
        <Field label="Email"><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Join date"><Input type="date" value={f.joinDate} onChange={(e) => setF({ ...f, joinDate: e.target.value })} /></Field>
        <Field label="Role"><SimpleSelect label="Role" value={f.role} options={[{ value: "admin", label: "Admin / Owner" }, { value: "manager", label: "Manager" }, { value: "member", label: "Member" }]} onChange={(v) => setF({ ...f, role: v })} /></Field>
        <Field label="Room" className="sm:col-span-2">
          <SimpleSelect label="Room" value={f.roomId ?? "none"} options={[{ value: "none", label: "No room" }, ...state.rooms.map((r) => ({ value: r.id, label: `${r.number} (${r.type})` }))]} onChange={(v) => setF({ ...f, roomId: v === "none" ? null : v })} />
        </Field>
      </div>
    </FormDialog>
  );
}

export function AnnouncementDialog({ open, onOpenChange }: DialogProps<Announcement>) {
  const { add, state } = useMess();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  useEffect(() => { if (open) { setTitle(""); setBody(""); } }, [open]);
  const save = () => {
    if (!title.trim()) { toast.error("Add a title"); return; }
    add("announcements", { id: uid("a"), title, body, date: DEMO_TODAY, by: state.settings.currentUserId });
    add("notifications", { id: uid("n"), type: "announcement", title: "Manager announcement", body: title, date: new Date().toISOString(), read: false, link: "/" });
    toast.success("Announcement posted");
    onOpenChange(false);
  };
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="New announcement" onSubmit={save} submitLabel="Post">
      <Field label="Title"><Input required value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Message"><Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
    </FormDialog>
  );
}

export function PollDialog({ open, onOpenChange, initial, suggestions }: DialogProps<Poll> & { suggestions?: string[] }) {
  const { add, update, state } = useMess();
  const blank = (): Poll => ({
    id: uid("p"), title: "What should we cook this weekend?", description: "", createdBy: state.settings.currentUserId,
    deadline: "2026-12-11T23:00", status: "active",
    options: [{ id: uid("o"), name: "", image: null }, { id: uid("o"), name: "", image: null }], votes: {},
  });
  const [f, setF] = useState<Poll>(blank);
  useEffect(() => {
    if (!open) return;
    if (initial) setF({ ...initial, deadline: initial.deadline.slice(0, 16) });
    else {
      const b = blank();
      if (suggestions?.length) b.options = suggestions.map((name) => ({ id: uid("o"), name, image: null }));
      setF(b);
    }
  }, [open, initial]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    const options = f.options.filter((o) => o.name.trim());
    if (!f.title.trim()) { toast.error("Add a poll title"); return; }
    if (options.length < 2) { toast.error("Add at least two meal options"); return; }
    const poll = { ...f, options, deadline: f.deadline.length === 16 ? f.deadline + ":00" : f.deadline };
    if (initial) update("polls", f.id, poll);
    else {
      add("polls", poll);
      add("notifications", { id: uid("n"), type: "poll", title: "New weekend poll", body: f.title, date: new Date().toISOString(), read: false, link: "/polls" });
    }
    toast.success(initial ? "Poll updated" : "Poll created");
    onOpenChange(false);
  };
  const setOpt = (id: string, patch: Partial<Poll["options"][number]>) => setF({ ...f, options: f.options.map((o) => (o.id === id ? { ...o, ...patch } : o)) });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={initial ? "Edit poll" : "Create weekend poll"} onSubmit={save}>
      <Field label="Poll title"><Input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Description"><Textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label="Voting deadline"><Input type="datetime-local" required value={f.deadline.slice(0, 16)} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Meal options</span>
        {f.options.map((o, i) => (
          <div key={o.id} className="flex flex-col gap-2 rounded-md border p-3">
            <div className="flex gap-2">
              <Input aria-label={`Option ${i + 1}`} placeholder={`Option ${i + 1}, e.g. Beef Tehari`} value={o.name} onChange={(e) => setOpt(o.id, { name: e.target.value })} />
              <Button type="button" variant="ghost" size="icon" aria-label="Remove option" disabled={f.options.length <= 2} onClick={() => setF({ ...f, options: f.options.filter((x) => x.id !== o.id) })}><Trash2 className="size-4" /></Button>
            </div>
            <ImageField label="Photo" value={o.image} onChange={(v) => setOpt(o.id, { image: v })} />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setF({ ...f, options: [...f.options, { id: uid("o"), name: "", image: null }] })}><Plus className="size-4" /> Add option</Button>
      </div>
    </FormDialog>
  );
}

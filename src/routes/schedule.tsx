import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { formatDate, uid } from "@/lib/format";
import { DEMO_TODAY } from "@/lib/mock-data";
import { ConfirmDelete, PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { MemberSelect } from "@/components/app/forms/member-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/schedule")({
  head: pageHead("Bazar Schedule", "Who does the bazar and when."),
  component: SchedulePage,
});

function SchedulePage() {
  const { state, add, update, remove, memberName, t } = useMess();
  const [date, setDate] = useState(DEMO_TODAY);
  const [member, setMember] = useState(state.members[0]?.id ?? "");
  const list = [...state.schedule].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <PageHeader title={t("schedule")} />
      <Panel title="Add assignment" className="mb-4">
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); add("schedule", { id: uid("bz"), date, memberId: member, note: "", status: "upcoming" }); toast.success("Assignment added"); }}>
          <Input type="date" aria-label="Date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
          <MemberSelect value={member} onChange={setMember} className="w-48" />
          <Button type="submit">Add</Button>
        </form>
      </Panel>
      <ul className="divide-y rounded-lg border bg-card">
        {list.map((s) => (
          <li key={s.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className="w-28">{formatDate(s.date)}</span>
            <span className="flex-1 truncate">{memberName(s.memberId)}</span>
            <Pill tone={s.status === "completed" ? "green" : "amber"}>{s.status}</Pill>
            {s.status === "upcoming" && <Button size="icon" variant="ghost" aria-label="Mark completed" onClick={() => update("schedule", s.id, { status: "completed" })}><Check className="size-4" /></Button>}
            <ConfirmDelete title="Remove this assignment?" onConfirm={() => remove("schedule", s.id)} trigger={<Button size="icon" variant="ghost" aria-label="Remove"><Trash2 className="size-4" /></Button>} />
          </li>
        ))}
      </ul>
    </>
  );
}

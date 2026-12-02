import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { EmptyState, PageHeader } from "@/components/app/ui-bits";
import { SimpleSelect } from "@/components/app/forms/member-select";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/notifications")({
  head: pageHead("Notifications", "Reminders, requests and updates from your mess."),
  component: NotificationsPage,
});

const TYPES = ["all", "meal", "deposit", "payment", "bazar", "announcement", "poll", "maintenance"];

function NotificationsPage() {
  const { state, setState, update, remove, t } = useMess();
  const [type, setType] = useState("all");
  const list = state.notifications.filter((n) => type === "all" || n.type === type);
  return (
    <>
      <PageHeader title={t("notifications")} actions={<>
        <SimpleSelect label="Type filter" value={type} onChange={setType} options={TYPES.map((x) => ({ value: x, label: x === "all" ? "All types" : x[0]!.toUpperCase() + x.slice(1) }))} className="w-40" />
        <Button variant="outline" onClick={() => { setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })); toast.success("All marked as read"); }}>Mark all as read</Button>
      </>} />
      {list.length === 0 ? <EmptyState title="No notifications" /> : (
        <ul className="divide-y rounded-lg border bg-card">
          {list.map((n) => (
            <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
              <Link to={n.link} onClick={() => update("notifications", n.id, { read: true })} className="min-w-0">
                <div className={`text-sm ${n.read ? "" : "font-semibold"}`}>{!n.read && <span className="mr-2 inline-block size-2 rounded-full bg-primary" />}{n.title}</div>
                <div className="truncate text-sm text-muted-foreground">{n.body}</div>
                <div className="text-xs text-muted-foreground">{formatDate(n.date)}</div>
              </Link>
              <div className="flex gap-1">
                {!n.read && <Button size="sm" variant="ghost" onClick={() => update("notifications", n.id, { read: true })}>Mark read</Button>}
                <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => { remove("notifications", n.id); toast.success("Deleted"); }}><Trash2 className="size-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

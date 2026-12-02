// Small reusable building blocks used across pages.
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { initials, monthLabel, shiftMonth } from "@/lib/format";
import { readFileAsDataUrl, resolveImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const tones = ["bg-accent text-accent-foreground", "bg-warning-soft text-warning-foreground", "bg-secondary text-secondary-foreground", "bg-danger-soft text-destructive"];
export function MemberAvatar({ name, className }: { name: string; className?: string }) {
  const tone = tones[name.length % tones.length];
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold", tone, className)}>
      {initials(name)}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "bad" }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3.5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-xl font-semibold tabular-nums tracking-tight", tone === "good" && "text-primary", tone === "bad" && "text-destructive")}>{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function MonthPicker({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  return (
    <div className="inline-flex items-center rounded-md border bg-card">
      <Button variant="ghost" size="icon" className="size-9" aria-label="Previous month" onClick={() => onChange(shiftMonth(month, -1))}><ChevronLeft className="size-4" /></Button>
      <span className="min-w-32 text-center text-sm font-medium">{monthLabel(month)}</span>
      <Button variant="ghost" size="icon" className="size-9" aria-label="Next month" onClick={() => onChange(shiftMonth(month, 1))}><ChevronRight className="size-4" /></Button>
    </div>
  );
}

export function ConfirmDelete({ onConfirm, title = "Delete this item?", trigger }: { onConfirm: () => void; title?: string; trigger: ReactNode }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={onConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center">
      <div className="text-sm font-medium">{title}</div>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const badgeTones = {
  green: "bg-success-soft text-primary",
  amber: "bg-warning-soft text-warning-foreground",
  red: "bg-danger-soft text-destructive",
  grey: "bg-muted text-muted-foreground",
};
export function Pill({ tone = "grey", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium", badgeTones[tone])}>{children}</span>;
}

export function ImageField({ value, onChange, label = "Image" }: { value: string | null; onChange: (v: string | null) => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  const src = resolveImage(value);
  return (
    <div className="flex items-center gap-3">
      {src ? (
        <div className="relative">
          <img src={src} alt="" className="size-16 rounded-md border object-cover" />
          <button type="button" onClick={() => onChange(null)} aria-label="Remove image" className="absolute -right-2 -top-2 rounded-full border bg-card p-0.5"><X className="size-3" /></button>
        </div>
      ) : null}
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted">
        <ImagePlus className="size-4" /> {busy ? "Loading…" : src ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}
        <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          onChange(await readFileAsDataUrl(f));
          setBusy(false);
        }} />
      </label>
    </div>
  );
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

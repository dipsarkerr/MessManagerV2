import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMess } from "@/lib/store";

export function MemberSelect({ value, onChange, allowAll = false, className }: { value: string; onChange: (v: string) => void; allowAll?: boolean; className?: string }) {
  const { state } = useMess();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className} aria-label="Member"><SelectValue placeholder="Select member" /></SelectTrigger>
      <SelectContent>
        {allowAll && <SelectItem value="all">All members</SelectItem>}
        {state.members.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function SimpleSelect<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: readonly T[] | { value: T; label: string }[]; label: string; className?: string }) {
  const opts = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger className={className} aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{opts.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

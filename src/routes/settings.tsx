import { createFileRoute } from "@tanstack/react-router";
import { useMess } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { Field, PageHeader, Panel } from "@/components/app/ui-bits";
import { SimpleSelect } from "@/components/app/forms/member-select";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/settings")({
  head: pageHead("Settings", "Profile, mess information, language and theme."),
  component: SettingsPage,
});

function SettingsPage() {
  const { state, setSettings, t } = useMess();
  const s = state.settings;
  return (
    <>
      <PageHeader title={t("settings")} />
      <Panel title="Preferences">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mess name"><Input value={s.messName} onChange={(e) => setSettings({ messName: e.target.value, messes: s.messes.map((m) => (m === s.messName ? e.target.value : m)) })} /></Field>
          <Field label="Address"><Input value={s.address} onChange={(e) => setSettings({ address: e.target.value })} /></Field>
          <Field label="Language"><SimpleSelect label="Language" value={s.language} onChange={(v) => setSettings({ language: v })} options={[{ value: "en", label: "English" }, { value: "bn", label: "বাংলা" }]} /></Field>
          <Field label="Theme"><SimpleSelect label="Theme" value={s.theme} onChange={(v) => setSettings({ theme: v })} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} /></Field>
          <Field label="Currency display"><SimpleSelect label="Currency" value={s.currency} onChange={(v) => setSettings({ currency: v })} options={[{ value: "symbol", label: "৳ 1,000" }, { value: "code", label: "BDT 1,000" }]} /></Field>
        </div>
      </Panel>
    </>
  );
}

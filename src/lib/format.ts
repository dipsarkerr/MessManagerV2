import type { Settings } from "./types";

export function formatMoney(n: number, currency: Settings["currency"] = "symbol") {
  const v = Math.round(n).toLocaleString("en-IN");
  const sign = n < 0 ? "-" : "";
  const abs = v.replace("-", "");
  return currency === "symbol" ? `${sign}৳${abs}` : `${sign}BDT ${abs}`;
}

export function formatDate(d: string) {
  return new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}
export function formatShortDate(d: string) {
  return new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
export function formatTime(d: string) {
  return new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
export function monthLabel(month: string) {
  return new Date(month + "-01T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}
export const initials = (name: string) =>
  name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;

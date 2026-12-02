import {
  LayoutDashboard, UtensilsCrossed, ShoppingBasket, Wallet, Users, BedDouble, FileBarChart,
  CalendarDays, Bell, MessagesSquare, Vote, Wrench, Building2, Tag, Settings, type LucideIcon,
} from "lucide-react";
import type { TKey } from "@/lib/i18n";

export interface NavItem { to: string; key: TKey; icon: LucideIcon; group: "main" | "manage" | "community" }
export const NAV: NavItem[] = [
  { to: "/", key: "dashboard", icon: LayoutDashboard, group: "main" },
  { to: "/meals", key: "meals", icon: UtensilsCrossed, group: "main" },
  { to: "/expenses", key: "expenses", icon: ShoppingBasket, group: "main" },
  { to: "/deposits", key: "deposits", icon: Wallet, group: "main" },
  { to: "/members", key: "members", icon: Users, group: "manage" },
  { to: "/rooms", key: "rooms", icon: BedDouble, group: "manage" },
  { to: "/reports", key: "reports", icon: FileBarChart, group: "manage" },
  { to: "/schedule", key: "schedule", icon: CalendarDays, group: "manage" },
  { to: "/notifications", key: "notifications", icon: Bell, group: "community" },
  { to: "/chat", key: "chat", icon: MessagesSquare, group: "community" },
  { to: "/polls", key: "polls", icon: Vote, group: "community" },
  { to: "/maintenance", key: "maintenance", icon: Wrench, group: "community" },
  { to: "/tolet", key: "tolet", icon: Building2, group: "community" },
  { to: "/marketplace", key: "marketplace", icon: Tag, group: "community" },
  { to: "/settings", key: "settings", icon: Settings, group: "community" },
];
export const MOBILE_NAV = ["/", "/meals", "/expenses", "/deposits"];

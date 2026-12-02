import { describe, expect, it } from "vitest";
import { summarize } from "@/lib/calc";
import type { MessState } from "@/lib/types";

const base: Pick<MessState, "members" | "meals" | "expenses" | "deposits" | "rooms"> = {
  members: [
    { id: "a", name: "A", phone: "", email: "", joinDate: "2026-01-01", roomId: "r1", role: "admin", mealOn: true },
    { id: "b", name: "B", phone: "", email: "", joinDate: "2026-01-01", roomId: "r1", role: "member", mealOn: true },
  ],
  rooms: [{ id: "r1", number: "101", type: "Double", rent: 6000, capacity: 2 }],
  meals: [
    { id: "1", date: "2026-11-01", memberId: "a", breakfast: 1, lunch: 1, dinner: 1, guest: 0 },
    { id: "2", date: "2026-11-01", memberId: "b", breakfast: 0.5, lunch: 0, dinner: 0.5, guest: 0 },
    { id: "3", date: "2026-10-01", memberId: "b", breakfast: 1, lunch: 1, dinner: 1, guest: 0 },
  ],
  expenses: [
    { id: "e1", date: "2026-11-01", category: "Bazar", amount: 300, paidBy: "a", description: "", receipt: null },
    { id: "e2", date: "2026-11-02", category: "Grocery", amount: 100, paidBy: "a", description: "", receipt: null },
    { id: "e3", date: "2026-11-02", category: "Electricity", amount: 1000, paidBy: "a", description: "", receipt: null },
    { id: "e4", date: "2026-11-02", category: "Rent", amount: 6000, paidBy: "a", description: "", receipt: null },
  ],
  deposits: [
    { id: "d1", date: "2026-11-01", memberId: "a", amount: 5000, method: "Cash", reference: "", status: "approved" },
    { id: "d2", date: "2026-11-01", memberId: "b", amount: 9000, method: "Cash", reference: "", status: "pending" },
  ],
};

describe("monthly summary", () => {
  const s = summarize(base, "2026-11");
  it("meal rate is bazar plus grocery divided by meals in that month", () => {
    expect(s.totalMeals).toBe(4);
    expect(s.mealRate).toBe(100);
  });
  it("shared expenses exclude bazar, grocery and rent", () => {
    expect(s.other).toBe(1000);
  });
  it("only approved deposits count", () => {
    expect(s.deposits).toBe(5000);
  });
  it("balance = deposits - meal cost - equal share - rent share", () => {
    const a = s.accounts.find((x) => x.memberId === "a")!;
    expect(a.balance).toBe(5000 - 300 - 500 - 3000);
  });
});

// Pure money and meal calculations, shared by the dashboard, deposits and reports.
import { MEAL_CATEGORIES, type MessState, type MealEntry } from "./types";

export const mealCount = (m: MealEntry) => m.breakfast + m.lunch + m.dinner + m.guest;
export const inMonth = (date: string, month: string) => date.startsWith(month);

export interface MemberAccount {
  memberId: string;
  meals: number;
  deposits: number;
  mealCost: number;
  sharedCost: number;
  rent: number;
  balance: number; // positive = advance, negative = due
}

export interface MonthSummary {
  totalMeals: number;
  bazar: number; // counts toward meal rate
  other: number; // shared expenses except rent
  deposits: number;
  mealRate: number;
  accounts: MemberAccount[];
}

/**
 * Meal rate = (Bazar + Grocery) / total meals.
 * Shared expenses (utilities, maintenance, other) are split equally between members.
 * Rent is charged per room and split between that room's occupants.
 */
export function summarize(state: Pick<MessState, "members" | "meals" | "expenses" | "deposits" | "rooms">, month: string): MonthSummary {
  const meals = state.meals.filter((m) => inMonth(m.date, month));
  const expenses = state.expenses.filter((e) => inMonth(e.date, month));
  const totalMeals = meals.reduce((s, m) => s + mealCount(m), 0);
  const bazar = expenses.filter((e) => MEAL_CATEGORIES.includes(e.category)).reduce((s, e) => s + e.amount, 0);
  const other = expenses
    .filter((e) => !MEAL_CATEGORIES.includes(e.category) && e.category !== "Rent")
    .reduce((s, e) => s + e.amount, 0);
  const approved = state.deposits.filter((d) => d.status === "approved" && inMonth(d.date, month));
  const deposits = approved.reduce((s, d) => s + d.amount, 0);
  const mealRate = totalMeals > 0 ? bazar / totalMeals : 0;
  const memberCount = state.members.length || 1;
  const sharedEach = other / memberCount;

  const accounts = state.members.map((mem) => {
    const myMeals = meals.filter((m) => m.memberId === mem.id).reduce((s, m) => s + mealCount(m), 0);
    const myDeposits = approved.filter((d) => d.memberId === mem.id).reduce((s, d) => s + d.amount, 0);
    const room = state.rooms.find((r) => r.id === mem.roomId);
    const occupants = room ? state.members.filter((x) => x.roomId === room.id).length : 0;
    const rent = room && occupants ? room.rent / occupants : 0;
    const mealCost = myMeals * mealRate;
    return {
      memberId: mem.id,
      meals: myMeals,
      deposits: myDeposits,
      mealCost,
      sharedCost: sharedEach,
      rent,
      balance: myDeposits - mealCost - sharedEach - rent,
    };
  });
  return { totalMeals, bazar, other, deposits, mealRate, accounts };
}

// Central TypeScript types for every MessMate module.
export type Role = "admin" | "manager" | "member";

export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  joinDate: string; // yyyy-mm-dd
  roomId: string | null;
  role: Role;
  mealOn: boolean;
}

export interface MealEntry {
  id: string;
  date: string;
  memberId: string;
  breakfast: number; // 0, 0.5 or 1
  lunch: number;
  dinner: number;
  guest: number; // extra guest meals
}

export const EXPENSE_CATEGORIES = [
  "Bazar",
  "Grocery",
  "Electricity",
  "Gas",
  "Water",
  "Internet",
  "Rent",
  "Maintenance",
  "Other",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
/** Categories that count toward the meal rate. Everything else is a shared expense. */
export const MEAL_CATEGORIES: ExpenseCategory[] = ["Bazar", "Grocery"];

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  paidBy: string; // member id
  description: string;
  receipt: string | null; // image key or data URL
}

export type PaymentMethod = "Cash" | "bKash" | "Nagad" | "Rocket" | "Bank";
export interface Deposit {
  id: string;
  date: string;
  memberId: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  status: "approved" | "pending" | "rejected";
}

export interface Room {
  id: string;
  number: string;
  type: "Single" | "Double" | "Triple";
  rent: number;
  capacity: number;
}

export interface BazarAssignment {
  id: string;
  date: string;
  memberId: string;
  note: string;
  status: "upcoming" | "completed";
}

export type NotificationType =
  | "meal"
  | "deposit"
  | "payment"
  | "bazar"
  | "announcement"
  | "poll"
  | "maintenance";
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  date: string; // ISO
  read: boolean;
  link: string;
}

export interface ChatMessage {
  id: string;
  memberId: string;
  text: string;
  time: string; // ISO
}

export interface PollOption {
  id: string;
  name: string;
  image: string | null;
}
export interface Poll {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  deadline: string; // ISO
  status: "active" | "closed";
  options: PollOption[];
  votes: Record<string, string>; // memberId -> optionId (one vote per member)
}

export type MaintenanceCategory = "Electricity" | "Water" | "Gas" | "Internet" | "Cleaning" | "Other";
export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  category: MaintenanceCategory;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Resolved";
  date: string;
  createdBy: string;
  response: string;
  image: string | null;
}

export interface ToLetListing {
  id: string;
  title: string;
  location: string;
  rent: number;
  availableFrom: string;
  roomType: "Seat" | "Single room" | "Shared room" | "Flat";
  contact: string;
  description: string;
  image: string | null;
}

export interface Product {
  id: string;
  name: string;
  category: "Furniture" | "Electronics" | "Kitchen" | "Bedding" | "Other";
  price: number;
  condition: "Like new" | "Good" | "Fair";
  sellerId: string;
  description: string;
  image: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  by: string;
}

export interface Settings {
  currentUserId: string;
  messName: string;
  messes: string[];
  address: string;
  language: "en" | "bn";
  theme: "light" | "dark";
  currency: "symbol" | "code";
  month: string; // yyyy-mm
  notify: { meal: boolean; deposit: boolean; bazar: boolean; poll: boolean; chat: boolean };
  defaultMealOn: boolean;
}

export interface MessState {
  members: Member[];
  meals: MealEntry[];
  expenses: Expense[];
  deposits: Deposit[];
  rooms: Room[];
  schedule: BazarAssignment[];
  notifications: AppNotification[];
  chat: ChatMessage[];
  polls: Poll[];
  maintenance: MaintenanceRequest[];
  listings: ToLetListing[];
  products: Product[];
  announcements: Announcement[];
  settings: Settings;
}

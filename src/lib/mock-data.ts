// Centralised demo data. Built by a seeded generator so it is identical on every load.
import type {
  MessState, Member, MealEntry, Expense, Deposit, BazarAssignment, ChatMessage,
} from "./types";

/** "Today" for the demo. All generated history ends here. */
export const DEMO_TODAY = "2026-12-02";

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  const d = new Date(from + "T00:00:00Z");
  const end = new Date(to + "T00:00:00Z");
  while (d <= end) {
    out.push(iso(d));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

const members: Member[] = [
  { id: "m1", name: "Dip Sarker", phone: "01711-234567", email: "dip.sarker@gmail.com", joinDate: "2025-01-10", roomId: "r1", role: "admin", mealOn: true },
  { id: "m2", name: "Rakib Hasan", phone: "01819-445566", email: "rakib.hasan@gmail.com", joinDate: "2025-02-01", roomId: "r1", role: "manager", mealOn: true },
  { id: "m3", name: "Tanvir Ahmed", phone: "01556-778899", email: "tanvir.ahmed@yahoo.com", joinDate: "2025-03-15", roomId: "r2", role: "member", mealOn: true },
  { id: "m4", name: "Sajid Rahman", phone: "01912-332211", email: "sajid.r@gmail.com", joinDate: "2025-05-03", roomId: "r2", role: "member", mealOn: true },
  { id: "m5", name: "Mahmudul Islam", phone: "01677-121314", email: "mahmud.islam@gmail.com", joinDate: "2025-06-20", roomId: "r3", role: "member", mealOn: false },
  { id: "m6", name: "Arif Hossain", phone: "01715-909090", email: "arif.hossain@gmail.com", joinDate: "2025-08-11", roomId: "r3", role: "member", mealOn: true },
  { id: "m7", name: "Nayeem Chowdhury", phone: "01818-565656", email: "nayeem.c@gmail.com", joinDate: "2025-09-01", roomId: "r3", role: "member", mealOn: true },
  { id: "m8", name: "Fahim Kabir", phone: "01303-424242", email: "fahim.kabir@outlook.com", joinDate: "2026-01-05", roomId: "r4", role: "member", mealOn: true },
];

const bazarItems = [
  "Rice 10kg, dal, onion, potato",
  "Chicken 3kg, vegetables",
  "Rui fish 2kg, spinach, eggs",
  "Beef 2kg, spices, oil",
  "Vegetables, eggs (2 dozen)",
  "Pangas fish, lentils, green chili",
];

export function createSeed(): MessState {
  const r = rng(42);
  const days = daysBetween("2026-09-01", DEMO_TODAY);
  const meals: MealEntry[] = [];
  const expenses: Expense[] = [];
  const deposits: Deposit[] = [];
  let n = 0;
  const pick = () => (r() < 0.12 ? 0 : r() < 0.15 ? 0.5 : 1);

  for (const date of days) {
    for (const m of members) {
      if (m.id === "m5" && date > "2026-11-25") continue; // meal off
      meals.push({
        id: `meal${++n}`, date, memberId: m.id,
        breakfast: pick(), lunch: pick(), dinner: pick(),
        guest: r() < 0.04 ? 1 : 0,
      });
    }
    const day = Number(date.slice(8));
    if (day % 2 === 1) {
      const payer = members[Math.floor(r() * members.length)]!;
      expenses.push({
        id: `exp${++n}`, date, category: "Bazar",
        amount: Math.round((1400 + r() * 1300) / 10) * 10,
        paidBy: payer.id, description: bazarItems[Math.floor(r() * bazarItems.length)]!,
        receipt: r() < 0.3 ? "receipt" : null,
      });
    }
    if (day === 5) {
      expenses.push({ id: `exp${++n}`, date, category: "Grocery", amount: 2850, paidBy: "m2", description: "Monthly grocery: oil, salt, spices, soap", receipt: null });
      expenses.push({ id: `exp${++n}`, date, category: "Internet", amount: 1200, paidBy: "m1", description: "Link3 broadband 30 Mbps", receipt: null });
    }
    if (day === 1) {
      expenses.push({ id: `exp${++n}`, date, category: "Rent", amount: 26000, paidBy: "m1", description: "House rent paid to landlord", receipt: null });
      // each member deposits early in the month
      members.forEach((m, i) => {
        const dd = date.slice(0, 8) + String(Math.min(1 + i, 9)).padStart(2, "0");
        if (dd > DEMO_TODAY) return;
        deposits.push({
          id: `dep${++n}`, date: dd, memberId: m.id,
          amount: [7000, 8000, 7500, 6500][i % 4]!,
          method: (["bKash", "Cash", "Nagad", "bKash", "Bank"] as const)[i % 5]!,
          reference: `TXN${Math.floor(r() * 9e7 + 1e7)}`,
          status: "approved",
        });
      });
    }
    if (day === 10) {
      expenses.push({ id: `exp${++n}`, date, category: "Electricity", amount: Math.round(2600 + r() * 900), paidBy: "m2", description: "DESCO prepaid recharge", receipt: null });
      expenses.push({ id: `exp${++n}`, date, category: "Gas", amount: 1080, paidBy: "m3", description: "Titas gas double burner", receipt: null });
      expenses.push({ id: `exp${++n}`, date, category: "Water", amount: 600, paidBy: "m1", description: "WASA bill share", receipt: null });
    }
    if (day === 18) {
      expenses.push({ id: `exp${++n}`, date, category: "Maintenance", amount: Math.round(300 + r() * 900), paidBy: "m4", description: "Plumber, kitchen tap repair", receipt: null });
      expenses.push({ id: `exp${++n}`, date, category: "Other", amount: 500, paidBy: "m2", description: "Cook (khala) Eid bonus share", receipt: null });
    }
  }
  // Pending requests in the current month
  deposits.push(
    { id: "dep-p1", date: "2026-12-02", memberId: "m3", amount: 5000, method: "bKash", reference: "TXN84721930", status: "pending" },
    { id: "dep-p2", date: "2026-12-02", memberId: "m7", amount: 3000, method: "Nagad", reference: "NG55120934", status: "pending" },
  );

  const schedule: BazarAssignment[] = daysBetween("2026-11-20", "2026-12-31")
    .filter((_, i) => i % 2 === 0)
    .map((date, i) => ({
      id: `bz${i}`, date, memberId: members[i % members.length]!.id,
      note: i % 3 === 0 ? "Include fish for Friday" : "",
      status: date < DEMO_TODAY ? "completed" : "upcoming",
    }));

  const chatTexts: [string, string, string][] = [
    ["m2", "2026-12-01T20:10:00", "Assalamu alaikum everyone. December deposits are due by the 5th please."],
    ["m3", "2026-12-01T20:14:00", "Okay bhai, sending via bKash tonight."],
    ["m6", "2026-12-01T21:02:00", "Who has bazar tomorrow? We're out of eggs 🥚"],
    ["m1", "2026-12-01T21:05:00", "Arif you're on the schedule tomorrow, check the Bazar Schedule page."],
    ["m6", "2026-12-01T21:06:00", "Ah right, will go to Karwan Bazar in the morning 👍"],
    ["m8", "2026-12-02T07:30:00", "Gas pressure is very low again in the kitchen. Posted a maintenance request."],
    ["m2", "2026-12-02T08:01:00", "Vote for Friday's special meal, poll closes Thursday night 🍛"],
  ];
  const chat: ChatMessage[] = chatTexts.map(([memberId, time, text], i) => ({ id: `c${i}`, memberId, time, text }));

  return {
    members,
    meals,
    expenses,
    deposits,
    rooms: [
      { id: "r1", number: "A-101", type: "Double", rent: 7000, capacity: 2 },
      { id: "r2", number: "A-102", type: "Double", rent: 6500, capacity: 2 },
      { id: "r3", number: "A-201", type: "Triple", rent: 8500, capacity: 3 },
      { id: "r4", number: "A-202", type: "Single", rent: 4000, capacity: 1 },
      { id: "r5", number: "A-203", type: "Double", rent: 6000, capacity: 2 },
    ],
    schedule,
    notifications: [
      { id: "n1", type: "deposit", title: "New deposit request", body: "Tanvir Ahmed requested ৳5,000 via bKash.", date: "2026-12-02T09:12:00", read: false, link: "/deposits" },
      { id: "n2", type: "poll", title: "Weekend poll is live", body: "What should we cook this Friday? Vote before Thursday 11 PM.", date: "2026-12-02T08:00:00", read: false, link: "/polls" },
      { id: "n3", type: "maintenance", title: "Maintenance update", body: "Kitchen gas pressure issue marked In Progress.", date: "2026-12-02T07:45:00", read: false, link: "/maintenance" },
      { id: "n4", type: "meal", title: "Meal reminder", body: "Set tomorrow's meal on/off before 10 PM tonight.", date: "2026-12-01T18:00:00", read: true, link: "/meals" },
      { id: "n5", type: "bazar", title: "New bazar entry", body: "Rakib Hasan added a bazar expense of ৳2,140.", date: "2026-12-01T13:20:00", read: true, link: "/expenses" },
      { id: "n6", type: "payment", title: "Payment reminder", body: "December rent and deposits are due by 5 December.", date: "2026-11-30T10:00:00", read: true, link: "/deposits" },
      { id: "n7", type: "announcement", title: "Manager announcement", body: "Water supply will be off Saturday 10 AM – 2 PM.", date: "2026-11-29T19:30:00", read: true, link: "/" },
    ],
    chat,
    polls: [
      {
        id: "p1", title: "What should we cook this Friday?",
        description: "Special lunch for 5 December. Budget around ৳3,500 for the whole mess.",
        createdBy: "m2", deadline: "2026-12-04T23:00:00", status: "active",
        options: [
          { id: "o1", name: "Chicken Biryani", image: "biryani" },
          { id: "o2", name: "Beef Tehari", image: "tehari" },
          { id: "o3", name: "Kacchi Biryani", image: "kacchi" },
          { id: "o4", name: "Chicken Roast & Polao", image: "roast" },
          { id: "o5", name: "Special Khichuri", image: "khichuri" },
        ],
        votes: { m2: "o3", m3: "o1", m4: "o3", m6: "o2", m8: "o3" },
      },
      {
        id: "p2", title: "Last Friday's special",
        description: "Lunch for 28 November.",
        createdBy: "m2", deadline: "2026-11-27T23:00:00", status: "closed",
        options: [
          { id: "q1", name: "Beef Tehari", image: "tehari" },
          { id: "q2", name: "Special Khichuri", image: "khichuri" },
          { id: "q3", name: "Chicken Roast & Polao", image: "roast" },
        ],
        votes: { m1: "q2", m2: "q2", m3: "q1", m4: "q2", m5: "q3", m6: "q2", m7: "q1", m8: "q3" },
      },
    ],
    maintenance: [
      { id: "mt1", title: "Low gas pressure in kitchen", description: "Burner flame is very weak in the morning, cooking takes double time.", category: "Gas", priority: "High", status: "In Progress", date: "2026-12-02", createdBy: "m8", response: "Called Titas helpline, technician coming Thursday.", image: null },
      { id: "mt2", title: "Wi-Fi drops every evening", description: "Internet disconnects between 9–11 PM almost daily.", category: "Internet", priority: "Medium", status: "Pending", date: "2026-11-29", createdBy: "m1", response: "", image: null },
      { id: "mt3", title: "Bathroom tap leaking", description: "Tap in the common bathroom keeps dripping.", category: "Water", priority: "Low", status: "Resolved", date: "2026-11-18", createdBy: "m4", response: "Plumber replaced the washer on 18 Nov.", image: null },
      { id: "mt4", title: "Stairs need cleaning", description: "Second floor stairs have not been cleaned for a week.", category: "Cleaning", priority: "Low", status: "Pending", date: "2026-11-30", createdBy: "m6", response: "", image: null },
    ],
    listings: [
      { id: "l1", title: "Seat available in shared room", location: "Shewrapara, Mirpur", rent: 3500, availableFrom: "2026-12-15", roomType: "Seat", contact: "01711-234567", description: "One seat in a 2-person room, 5 min walk from metro. Meals available with mess.", image: "room1" },
      { id: "l2", title: "Single room with balcony", location: "Dhanmondi 27", rent: 7500, availableFrom: "2027-01-01", roomType: "Single room", contact: "01819-445566", description: "Bright single room, attached balcony, Wi-Fi and gas included.", image: "room2" },
      { id: "l3", title: "Shared room for students", location: "Farmgate, Tejgaon", rent: 4200, availableFrom: "2026-12-10", roomType: "Shared room", contact: "01556-778899", description: "Close to coaching centres. Quiet, family-run building.", image: "room1" },
    ],
    products: [
      { id: "pr1", name: "Ceiling fan (Walton, 56\")", category: "Electronics", price: 1800, condition: "Good", sellerId: "m5", description: "Works perfectly, used for 1 year. Moving out next week.", image: "fan" },
      { id: "pr2", name: "Mini refrigerator", category: "Electronics", price: 9500, condition: "Good", sellerId: "m3", description: "Single door, 150L. Cools well, small dent on side.", image: "fridge" },
      { id: "pr3", name: "Foam mattress (single)", category: "Bedding", price: 1500, condition: "Fair", sellerId: "m7", description: "4 inch foam, cover washed.", image: "mattress" },
      { id: "pr4", name: "Cooking set with rice cooker", category: "Kitchen", price: 2200, condition: "Like new", sellerId: "m4", description: "Pressure cooker, 2 pots and a Miyako rice cooker.", image: "cookware" },
      { id: "pr5", name: "Study table with drawer", category: "Furniture", price: 2500, condition: "Good", sellerId: "m6", description: "Solid wood, 3.5 ft. Pickup from Mirpur.", image: "table" },
    ],
    announcements: [
      { id: "a1", title: "December deposit deadline", body: "Please deposit at least ৳6,500 by 5 December.", date: "2026-12-01", by: "m2" },
      { id: "a2", title: "Water supply off on Saturday", body: "WASA maintenance from 10 AM to 2 PM. Store water on Friday night.", date: "2026-11-29", by: "m1" },
    ],
    settings: {
      currentUserId: "m1",
      messName: "Green Villa Mess",
      messes: ["Green Villa Mess", "Shapla Boys Hostel"],
      address: "House 12, Road 4, Shewrapara, Mirpur, Dhaka",
      language: "en",
      theme: "light",
      currency: "symbol",
      month: "2026-12",
      notify: { meal: true, deposit: true, bazar: true, poll: true, chat: false },
      defaultMealOn: true,
    },
  };
}

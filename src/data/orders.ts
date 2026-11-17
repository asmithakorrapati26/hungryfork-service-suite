import { calculateTotals } from "@/lib/pricing";
import type { Order, OrderLine, OrderStatus } from "@/lib/types";
import { SEED_MENU } from "./menu";

function lines(spec: [string, number][]): OrderLine[] {
  return spec.map(([itemId, quantity]) => {
    const item = SEED_MENU.find((m) => m.id === itemId)!;
    return { itemId, name: item.name, price: item.price, quantity, isVeg: item.isVeg };
  });
}

function order(
  id: string,
  customerName: string,
  tableNumber: number,
  createdAt: string,
  status: OrderStatus,
  spec: [string, number][],
  waiter = "Arjun Mehta",
  notes?: string,
): Order {
  const l = lines(spec);
  return { id, customerName, tableNumber, createdAt, status, lines: l, waiter, notes, totals: calculateTotals(l) };
}

export const SEED_ORDERS: Order[] = [
  order("HF-1048", "Ananya Rao", 1, "2026-11-17T16:48:00.000Z", "new", [["it-1", 1], ["ju-2", 2]], "Arjun Mehta", "Extra basil on the pizza"),
  order("HF-1047", "Rohan & Meera", 3, "2026-11-17T16:41:00.000Z", "preparing", [["kr-2", 1], ["kr-4", 1], ["cd-2", 2]]),
  order("HF-1046", "Vikram Singh", 7, "2026-11-17T16:30:00.000Z", "preparing", [["fr-1", 1], ["fr-3", 1], ["ju-1", 1]], "Sara D'Souza"),
  order("HF-1045", "Infosys Team Dinner", 11, "2026-11-17T16:15:00.000Z", "ready", [["it-4", 2], ["cn-1", 2], ["cn-2", 2], ["cd-1", 6]], "Sara D'Souza", "Birthday cake at 9 PM"),
  order("HF-1044", "Neha Kulkarni", 5, "2026-11-17T15:20:00.000Z", "served", [["cn-3", 1], ["cn-4", 1], ["cd-3", 1]]),
  order("HF-1043", "David Thomas", 8, "2026-11-17T14:05:00.000Z", "served", [["it-2", 1], ["fr-4", 1]]),
  order("HF-1042", "Priyanka Ghosh", 2, "2026-11-17T08:10:00.000Z", "served", [["kr-1", 2], ["ju-3", 2]], "Sara D'Souza"),
  order("HF-1041", "Aditya Bose", 10, "2026-11-16T15:45:00.000Z", "served", [["kr-3", 2], ["kr-2", 1], ["cd-1", 3]]),
  order("HF-1040", "Fatima Sheikh", 4, "2026-11-16T14:30:00.000Z", "cancelled", [["it-3", 1]]),
  order("HF-1039", "Karthik Nair", 9, "2026-11-16T13:12:00.000Z", "served", [["fr-2", 1], ["fr-3", 2], ["ju-1", 2]], "Sara D'Souza"),
  order("HF-1038", "Sneha Patil", 6, "2026-11-15T15:55:00.000Z", "served", [["cn-1", 1], ["cn-2", 1], ["cd-2", 1]]),
  order("HF-1037", "The Banerjees", 12, "2026-11-15T14:20:00.000Z", "served", [["it-1", 2], ["it-4", 1], ["fr-4", 3], ["ju-3", 4]]),
];

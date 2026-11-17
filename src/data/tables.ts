import type { RestaurantTable } from "@/lib/types";

export const SEED_TABLES: RestaurantTable[] = [
  { number: 1, seats: 2, area: "Main Hall", status: "occupied", orderId: "HF-1048" },
  { number: 2, seats: 4, area: "Main Hall", status: "available" },
  { number: 3, seats: 4, area: "Main Hall", status: "occupied", orderId: "HF-1047" },
  { number: 4, seats: 6, area: "Main Hall", status: "reserved", reservedFor: "Kapoor family · 8:30 PM" },
  { number: 5, seats: 2, area: "Main Hall", status: "available" },
  { number: 6, seats: 4, area: "Main Hall", status: "cleaning" },
  { number: 7, seats: 2, area: "Terrace", status: "occupied", orderId: "HF-1046" },
  { number: 8, seats: 4, area: "Terrace", status: "available" },
  { number: 9, seats: 4, area: "Terrace", status: "reserved", reservedFor: "R. Iyer · 9:00 PM" },
  { number: 10, seats: 6, area: "Terrace", status: "available" },
  { number: 11, seats: 8, area: "Private Lounge", status: "occupied", orderId: "HF-1045" },
  { number: 12, seats: 10, area: "Private Lounge", status: "available" },
];

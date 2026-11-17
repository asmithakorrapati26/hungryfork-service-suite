import type { Role } from "@/lib/types";

/** Demo staff accounts for the sign-in screen (frontend only, no real security). */
export const DEMO_STAFF = {
  waiter: { id: "W-101", secret: "1111", name: "Arjun Mehta" },
  chef: { id: "K-201", secret: "2222", name: "Marco Rossi" },
  admin: { id: "admin@hungryfork.in", secret: "admin123", name: "Priya Sharma" },
} satisfies Record<Role, { id: string; secret: string; name: string }>;

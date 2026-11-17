export type Role = "waiter" | "chef" | "admin";

export const CUISINES = ["Italian", "French", "Chinese", "Korean", "Juices", "Cool Drinks"] as const;
export type Cuisine = (typeof CUISINES)[number];

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  cuisine: Cuisine;
  isVeg: boolean;
  /** Key of a bundled photo (see src/data/food-images.ts) or a full image URL. */
  image: string;
  available: boolean;
  prepTime: number;
  rating: number;
  spicy?: boolean;
  bestseller?: boolean;
}

export interface CartItem {
  itemId: string;
  quantity: number;
}

export type OrderStatus = "new" | "preparing" | "ready" | "served" | "cancelled";

export interface OrderLine {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface Totals {
  subtotal: number;
  gst: number;
  service: number;
  total: number;
}

export interface Order {
  id: string;
  customerName: string;
  tableNumber: number;
  createdAt: string;
  status: OrderStatus;
  lines: OrderLine[];
  waiter: string;
  notes?: string;
  totals: Totals;
}

export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";
export type TableArea = "Main Hall" | "Terrace" | "Private Lounge";

export interface RestaurantTable {
  number: number;
  seats: number;
  status: TableStatus;
  area: TableArea;
  orderId?: string;
  reservedFor?: string;
}

export interface OrderDraft {
  id: string;
  customerName: string;
  tableNumber: number;
  startedAt: string;
}

export interface Session {
  role: Role;
  name: string;
}

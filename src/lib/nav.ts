import {
  Armchair,
  ChefHat,
  ClipboardList,
  History,
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "./types";

export type NavPath =
  | "/waiter"
  | "/menu"
  | "/cart"
  | "/kitchen"
  | "/tables"
  | "/orders"
  | "/menu-management";

export interface NavItem {
  to: NavPath;
  label: string;
  short: string;
  icon: LucideIcon;
  roles: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/waiter", label: "Dashboard", short: "Home", icon: LayoutDashboard, roles: ["waiter", "admin"] },
  { to: "/menu", label: "Food Menu", short: "Menu", icon: UtensilsCrossed, roles: ["waiter", "admin"] },
  { to: "/cart", label: "Cart", short: "Cart", icon: ShoppingBag, roles: ["waiter", "admin"] },
  { to: "/kitchen", label: "Kitchen", short: "Kitchen", icon: ChefHat, roles: ["chef", "admin"] },
  { to: "/tables", label: "Tables", short: "Tables", icon: Armchair, roles: ["waiter", "admin"] },
  { to: "/orders", label: "Order History", short: "History", icon: History, roles: ["waiter", "chef", "admin"] },
  { to: "/menu-management", label: "Menu Management", short: "Manage", icon: ClipboardList, roles: ["chef", "admin"] },
];

export const ROLE_HOME: Record<Role, NavPath> = { waiter: "/waiter", chef: "/kitchen", admin: "/waiter" };

export const ROLE_LABEL: Record<Role, string> = { waiter: "Waiter", chef: "Head Chef", admin: "Administrator" };

export const navForRole = (role: Role) => NAV_ITEMS.filter((i) => i.roles.includes(role));

import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { SEED_MENU } from "@/data/menu";
import { SEED_ORDERS } from "@/data/orders";
import { SEED_TABLES } from "@/data/tables";
import { calculateTotals } from "@/lib/pricing";
import type {
  CartItem,
  MenuItem,
  Order,
  OrderDraft,
  OrderStatus,
  RestaurantTable,
  Session,
  TableStatus,
} from "@/lib/types";

export interface PosState {
  session: Session | null;
  menu: MenuItem[];
  cart: CartItem[];
  draft: OrderDraft | null;
  orders: Order[];
  tables: RestaurantTable[];
}

const STORAGE_KEY = "hungryfork:v1";

const initialState: PosState = {
  session: null,
  menu: SEED_MENU,
  cart: [],
  draft: null,
  orders: SEED_ORDERS,
  tables: SEED_TABLES,
};

type Action =
  | { type: "hydrate"; state: PosState }
  | { type: "login"; session: Session }
  | { type: "logout" }
  | { type: "startDraft"; customerName: string; tableNumber: number; startedAt: string }
  | { type: "clearDraft" }
  | { type: "addToCart"; itemId: string }
  | { type: "setQty"; itemId: string; quantity: number }
  | { type: "removeFromCart"; itemId: string }
  | { type: "clearCart" }
  | { type: "placeOrder"; createdAt: string; notes?: string }
  | { type: "setOrderStatus"; id: string; status: OrderStatus }
  | { type: "addMenuItem"; item: MenuItem }
  | { type: "updateMenuItem"; item: MenuItem }
  | { type: "toggleMenuItem"; id: string }
  | { type: "setTableStatus"; number: number; status: TableStatus };

export function nextOrderId(orders: Order[], draft?: OrderDraft | null) {
  const nums = orders.map((o) => Number(o.id.replace(/\D/g, "")) || 0);
  if (draft) nums.push(Number(draft.id.replace(/\D/g, "")) || 0);
  return `HF-${Math.max(1000, ...nums) + 1}`;
}

function reducer(state: PosState, action: Action): PosState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "login":
      return { ...state, session: action.session };
    case "logout":
      return { ...state, session: null, cart: [], draft: null };
    case "startDraft":
      return {
        ...state,
        draft: {
          id: state.draft?.id ?? nextOrderId(state.orders),
          customerName: action.customerName.trim(),
          tableNumber: action.tableNumber,
          startedAt: state.draft?.startedAt ?? action.startedAt,
        },
      };
    case "clearDraft":
      return { ...state, draft: null };
    case "addToCart": {
      const existing = state.cart.find((c) => c.itemId === action.itemId);
      const cart = existing
        ? state.cart.map((c) => (c.itemId === action.itemId ? { ...c, quantity: c.quantity + 1 } : c))
        : [...state.cart, { itemId: action.itemId, quantity: 1 }];
      return { ...state, cart };
    }
    case "setQty":
      return {
        ...state,
        cart:
          action.quantity <= 0
            ? state.cart.filter((c) => c.itemId !== action.itemId)
            : state.cart.map((c) => (c.itemId === action.itemId ? { ...c, quantity: action.quantity } : c)),
      };
    case "removeFromCart":
      return { ...state, cart: state.cart.filter((c) => c.itemId !== action.itemId) };
    case "clearCart":
      return { ...state, cart: [] };
    case "placeOrder": {
      const draft = state.draft;
      if (!draft || state.cart.length === 0) return state;
      const lines = state.cart.flatMap((c) => {
        const item = state.menu.find((m) => m.id === c.itemId);
        return item ? [{ itemId: item.id, name: item.name, price: item.price, quantity: c.quantity, isVeg: item.isVeg }] : [];
      });
      const id = state.orders.some((o) => o.id === draft.id) ? nextOrderId(state.orders) : draft.id;
      const order: Order = {
        id,
        customerName: draft.customerName,
        tableNumber: draft.tableNumber,
        createdAt: action.createdAt,
        status: "new",
        lines,
        waiter: state.session?.name ?? "Staff",
        notes: action.notes?.trim() || undefined,
        totals: calculateTotals(lines),
      };
      return {
        ...state,
        orders: [order, ...state.orders],
        cart: [],
        draft: null,
        tables: state.tables.map((t) =>
          t.number === draft.tableNumber ? { ...t, status: "occupied", orderId: id, reservedFor: undefined } : t,
        ),
      };
    }
    case "setOrderStatus": {
      const order = state.orders.find((o) => o.id === action.id);
      if (!order) return state;
      const freeTable = action.status === "served" || action.status === "cancelled";
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.id ? { ...o, status: action.status } : o)),
        tables: freeTable
          ? state.tables.map((t) =>
              t.orderId === action.id
                ? { ...t, status: action.status === "served" ? "cleaning" : "available", orderId: undefined }
                : t,
            )
          : state.tables,
      };
    }
    case "addMenuItem":
      return { ...state, menu: [...state.menu, action.item] };
    case "updateMenuItem":
      return { ...state, menu: state.menu.map((m) => (m.id === action.item.id ? action.item : m)) };
    case "toggleMenuItem":
      return {
        ...state,
        menu: state.menu.map((m) => (m.id === action.id ? { ...m, available: !m.available } : m)),
        cart: state.cart.filter((c) => c.itemId !== action.id || state.menu.find((m) => m.id === action.id)?.available === false),
      };
    case "setTableStatus":
      return {
        ...state,
        tables: state.tables.map((t) =>
          t.number === action.number
            ? {
                ...t,
                status: action.status,
                orderId: action.status === "occupied" ? t.orderId : undefined,
                reservedFor: action.status === "reserved" ? (t.reservedFor ?? "Walk-in hold") : undefined,
              }
            : t,
        ),
      };
  }
}

export interface CartLine {
  item: MenuItem;
  quantity: number;
}

function usePosValue() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", state: { ...initialState, ...(JSON.parse(raw) as PosState) } });
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [state, hydrated]);

  const actions = useMemo(
    () => ({
      login: (session: Session) => dispatch({ type: "login", session }),
      logout: () => dispatch({ type: "logout" }),
      startDraft: (customerName: string, tableNumber: number) =>
        dispatch({ type: "startDraft", customerName, tableNumber, startedAt: new Date().toISOString() }),
      clearDraft: () => dispatch({ type: "clearDraft" }),
      addToCart: (itemId: string) => dispatch({ type: "addToCart", itemId }),
      setQty: (itemId: string, quantity: number) => dispatch({ type: "setQty", itemId, quantity }),
      removeFromCart: (itemId: string) => dispatch({ type: "removeFromCart", itemId }),
      clearCart: () => dispatch({ type: "clearCart" }),
      placeOrder: (notes?: string) => dispatch({ type: "placeOrder", createdAt: new Date().toISOString(), notes }),
      setOrderStatus: (id: string, status: OrderStatus) => dispatch({ type: "setOrderStatus", id, status }),
      addMenuItem: (item: Omit<MenuItem, "id">) =>
        dispatch({ type: "addMenuItem", item: { ...item, id: `custom-${Date.now().toString(36)}` } }),
      updateMenuItem: (item: MenuItem) => dispatch({ type: "updateMenuItem", item }),
      toggleMenuItem: (id: string) => dispatch({ type: "toggleMenuItem", id }),
      setTableStatus: (number: number, status: TableStatus) => dispatch({ type: "setTableStatus", number, status }),
      resetDemo: () => dispatch({ type: "hydrate", state: { ...initialState } }),
    }),
    [],
  );

  const derived = useMemo(() => {
    const cartLines: CartLine[] = state.cart.flatMap((c) => {
      const item = state.menu.find((m) => m.id === c.itemId);
      return item ? [{ item, quantity: c.quantity }] : [];
    });
    const cartTotals = calculateTotals(cartLines.map((l) => ({ price: l.item.price, quantity: l.quantity })));
    const cartCount = cartLines.reduce((n, l) => n + l.quantity, 0);
    const qtyById = Object.fromEntries(state.cart.map((c) => [c.itemId, c.quantity])) as Record<string, number>;
    return { cartLines, cartTotals, cartCount, qtyById };
  }, [state.cart, state.menu]);

  return { state, hydrated, actions, ...derived };
}

type PosContextValue = ReturnType<typeof usePosValue>;
const PosContext = createContext<PosContextValue | null>(null);

export function PosProvider({ children }: { children: ReactNode }) {
  const value = usePosValue();
  return <PosContext.Provider value={value}>{children}</PosContext.Provider>;
}

export function usePos() {
  const ctx = useContext(PosContext);
  if (!ctx) throw new Error("usePos must be used inside <PosProvider>");
  return ctx;
}

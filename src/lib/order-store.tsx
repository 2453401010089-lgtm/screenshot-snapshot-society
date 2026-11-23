import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_SELECTION, type Selection } from "./catalog";
import { EMPTY_CUSTOMER, type CustomerInfo, type PlacedOrder } from "./order-schema";

const KEY = "mtb-order-v1";

interface OrderState {
  selection: Selection;
  customer: CustomerInfo;
  lastOrder: PlacedOrder | null;
  hydrated: boolean;
  updateSelection: (patch: Partial<Selection>) => void;
  setCustomer: (c: CustomerInfo) => void;
  completeOrder: (o: PlacedOrder) => void;
}

const OrderContext = createContext<OrderState | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection>(DEFAULT_SELECTION);
  const [customer, setCustomerState] = useState<CustomerInfo>(EMPTY_CUSTOMER);
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          selection: Selection;
          customer: CustomerInfo;
          lastOrder: PlacedOrder | null;
        }>;
        if (parsed.selection) setSelection({ ...DEFAULT_SELECTION, ...parsed.selection });
        if (parsed.customer) setCustomerState({ ...EMPTY_CUSTOMER, ...parsed.customer });
        if (parsed.lastOrder) setLastOrder(parsed.lastOrder);
      }
    } catch {
      /* ignore corrupted storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ selection, customer, lastOrder }));
    } catch {
      /* storage may be unavailable */
    }
  }, [hydrated, selection, customer, lastOrder]);

  const updateSelection = useCallback(
    (patch: Partial<Selection>) => setSelection((s) => ({ ...s, ...patch })),
    [],
  );
  const setCustomer = useCallback((c: CustomerInfo) => setCustomerState(c), []);
  const completeOrder = useCallback((o: PlacedOrder) => {
    setLastOrder(o);
    setCustomerState(EMPTY_CUSTOMER);
  }, []);

  const value = useMemo(
    () => ({ selection, customer, lastOrder, hydrated, updateSelection, setCustomer, completeOrder }),
    [selection, customer, lastOrder, hydrated, updateSelection, setCustomer, completeOrder],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder(): OrderState {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used inside OrderProvider");
  return ctx;
}

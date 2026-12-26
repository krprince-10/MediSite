import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'jak_jamalpur_cart';

function readInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  function addItem(medicine, qty = 1) {
    const id = medicine._id || medicine.id;
    setItems((prev) => {
      const existing = prev.find((i) => i.medicineId === id);
      if (existing) {
        return prev.map((i) =>
          i.medicineId === id
            ? { ...i, quantity: Math.min(i.stock || 50, i.quantity + qty) }
            : i
        );
      }
      return [
        ...prev,
        {
          medicineId: id,
          drugCode: medicine.drugCode,
          name: medicine.name,
          packSize: medicine.packSize,
          janAushadhiPrice: medicine.janAushadhiPrice,
          brandedPrice: medicine.brandedPrice,
          requiresPrescription: Boolean(medicine.requiresPrescription),
          stock: medicine.stock ?? 50,
          quantity: qty,
        },
      ];
    });
  }

  function updateQuantity(medicineId, delta) {
    setItems((prev) =>
      prev
        .map((i) =>
          i.medicineId === medicineId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function removeItem(medicineId) {
    setItems((prev) => prev.filter((i) => i.medicineId !== medicineId));
  }

  function clearCart() {
    setItems([]);
  }

  const summary = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let brandedTotal = 0;
    let requiresRx = false;
    for (const item of items) {
      count += item.quantity;
      subtotal += item.janAushadhiPrice * item.quantity;
      brandedTotal += item.brandedPrice * item.quantity;
      if (item.requiresPrescription) requiresRx = true;
    }
    const savings = Math.max(0, brandedTotal - subtotal);
    const savingsPercent = brandedTotal > 0 ? Math.round((savings / brandedTotal) * 100) : 0;
    return { count, subtotal, brandedTotal, savings, savingsPercent, requiresRx };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

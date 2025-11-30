import React, { createContext, useContext, useReducer } from "react";

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const item = action.payload;
      const exist = state.items.find((i) => i.key === item.key);
      let items;
      if (exist) {
        items = state.items.map((i) =>
          i.key === item.key ? { ...i, qty: i.qty + item.qty } : i
        );
      } else {
        items = [...state.items, item];
      }
      const totalQty = items.reduce((s, it) => s + it.qty, 0);
      const total = items.reduce((s, it) => s + it.qty * it.price, 0);
      return { items, totalQty, total };
    }
    case "REMOVE_ITEM": {
      const items = state.items.filter((i) => i.key !== action.payload);
      const totalQty = items.reduce((s, it) => s + it.qty, 0);
      const total = items.reduce((s, it) => s + it.qty * it.price, 0);
      return { items, totalQty, total };
    }
    case "CLEAR":
      return { items: [], totalQty: 0, total: 0 };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    totalQty: 0,
    total: 0,
  });
  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

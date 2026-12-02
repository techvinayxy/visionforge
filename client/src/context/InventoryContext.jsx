import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import catalogue from "../data/products";

const InventoryContext = createContext(null);
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")
).replace(/\/+$/, "");

export function InventoryProvider({ children }) {
  const [inventoryById, setInventoryById] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory`);
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Unable to load live stock.");
      }

      const nextInventory = {};
      for (const item of Array.isArray(result.inventory) ? result.inventory : []) {
        const productId = Number(item.productId);
        const stock = Number(item.stock);
        if (Number.isInteger(productId) && productId > 0 &&
            Number.isSafeInteger(stock) && stock >= 0) {
          nextInventory[String(productId)] = {
            stock,
            productName: item.productName || "",
            updatedAt: item.updatedAt || null,
          };
        }
      }
      setInventoryById(nextInventory);
      return nextInventory;
    } catch (requestError) {
      setError(requestError.message || "Unable to load live stock.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshInventory();
  }, [refreshInventory]);

  const value = useMemo(() => ({
    inventoryById,
    loading,
    error,
    refreshInventory,
    getStock(productId) {
      const record = inventoryById[String(productId)];
      return record ? record.stock : null;
    },
    products: catalogue.map((product) => {
      const record = inventoryById[String(product.id)];
      return {
        ...product,
        stock: record ? record.stock : null,
        inventoryConfigured: Boolean(record),
      };
    }),
  }), [inventoryById, loading, error, refreshInventory]);

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error("useInventory must be used inside InventoryProvider");
  }
  return context;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import catalogue from "../data/products";

const InventoryContext = createContext(null);
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")
).replace(/\/+$/, "");

export function InventoryProvider({ children }) {
  const [inventoryById, setInventoryById] = useState({});
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [response, sellerResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/inventory`),
        fetch(`${API_BASE_URL}/api/seller-products/approved`),
      ]);
      const result = await response.json().catch(() => ({}));
      const sellerResult = await sellerResponse.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to load live stock.");
      if (!sellerResponse.ok) throw new Error(sellerResult.message || "Unable to load seller listings.");

      const nextInventory = {};
      for (const item of Array.isArray(result.inventory) ? result.inventory : []) {
        const productId = String(item.productId ?? "");
        const stock = Number(item.stock);
        if (productId && Number.isSafeInteger(stock) && stock >= 0) {
          nextInventory[String(productId)] = {
            stock,
            productName: item.productName || "",
            updatedAt: item.updatedAt || null,
          };
        }
      }
      const approvedSellerProducts = Array.isArray(sellerResult.products) ? sellerResult.products : [];
      for (const product of approvedSellerProducts) {
        const id = String(product.id || "");
        const stock = Number(product.stock);
        if (id.startsWith("seller_") && Number.isSafeInteger(stock) && stock >= 0) {
          nextInventory[id] = { stock, productName: product.name || "", updatedAt: product.updatedAt || null };
        }
      }
      setInventoryById(nextInventory);
      setSellerProducts(approvedSellerProducts);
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
    products: [...catalogue, ...sellerProducts].map((product) => {
      const record = inventoryById[String(product.id)];
      return {
        ...product,
        stock: record ? record.stock : (String(product.id).startsWith("seller_") ? Number(product.stock) : null),
        inventoryConfigured: Boolean(record) || String(product.id).startsWith("seller_"),
      };
    }),
  }), [inventoryById, sellerProducts, loading, error, refreshInventory]);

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

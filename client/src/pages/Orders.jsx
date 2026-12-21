import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Checkout.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")).replace(/\/+$/, "");
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const label = (value) => String(value || "").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function Orders({ detail = false }) {
  const { token, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelMessage, setCancelMessage] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const orderId = detail ? window.location.pathname.split("/").filter(Boolean).at(-1) : "";

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isAuthenticated || !token) {
        setLoading(false);
        setError("Please sign in to view your orders.");
        return;
      }
      try {
        const endpoint = detail ? `/api/orders/${encodeURIComponent(orderId)}` : "/api/orders";
        const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers: { Authorization: `Bearer ${token}` } });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Unable to load orders.");
        if (active) {
          if (detail) setSelected(result.order || null);
          else setOrders(Array.isArray(result.orders) ? result.orders : []);
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load orders.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [detail, isAuthenticated, token, orderId]);

  if (loading) return <main className="vf-orders-page"><p>Loading your orders…</p></main>;
  if (error) return <main className="vf-orders-page"><h1>My Orders</h1><p className="vf-checkout-error">{error}</p><Link to="/login">Sign in</Link></main>;

  async function cancelOrder() {
    if (!selected || cancelling) return;
    const confirmed = window.confirm("Cancel this unpaid order? Its reserved stock will be returned to inventory.");
    if (!confirmed) return;
    setCancelling(true);
    setCancelMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to cancel this order.");
      setSelected(result.order);
      setCancelMessage(result.message || "Order cancelled.");
    } catch (requestError) {
      setCancelMessage(requestError.message || "Unable to cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  if (detail) {
    if (!selected) return <main className="vf-orders-page"><h1>Order not found</h1><Link to="/orders">Back to My Orders</Link></main>;
    return (
      <main className="vf-orders-page">
        <Link to="/orders">← My Orders</Link>
        <section className="vf-order-card">
          <span className="vf-order-eyebrow">ORDER CONFIRMATION</span>
          <h1>{selected.orderNumber}</h1>
          <div className="vf-order-status">{label(selected.status)}</div>
          <p className="vf-payment-disclaimer">{selected.status === "cancelled" ? "This order has been cancelled. Any reserved stock has been returned to inventory." : "Payment is not connected yet. Your order is saved as pending payment. Do not treat this as a paid or dispatched order."}</p>
          {cancelMessage && <p className="vf-checkout-notice" role="status">{cancelMessage}</p>}
          {selected.status === "pending_payment" && selected.paymentStatus === "not_started" && <button className="vf-cancel-order" type="button" onClick={cancelOrder} disabled={cancelling}>{cancelling ? "Cancelling…" : "Cancel Order"}</button>}
          {selected.items.map((item) => <div className="vf-summary-item" key={item.productId}><div><strong>{item.name}</strong><span>Qty: {item.quantity}</span></div><b>{money(item.lineTotal)}</b></div>)}
          <div className="vf-summary-total"><span>Total</span><strong>{money(selected.total)}</strong></div>
          <h2>Delivery address</h2>
          <p>{selected.shippingAddress.fullName}<br />{selected.shippingAddress.addressLine1}<br />{selected.shippingAddress.addressLine2 && <>{selected.shippingAddress.addressLine2}<br /></>}{selected.shippingAddress.city}, {selected.shippingAddress.state} {selected.shippingAddress.postalCode}<br />{selected.shippingAddress.country}<br />{selected.shippingAddress.phone}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="vf-orders-page">
      <header><span className="vf-order-eyebrow">ACCOUNT</span><h1>My Orders</h1><p>Track the orders placed through VISIONFORGE.</p></header>
      {orders.length === 0 ? <section className="vf-checkout-empty"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link to="/products">Explore products</Link></section> : orders.map((order) => (
        <Link className="vf-order-list-card" to={`/orders/${order.id}`} key={order.id}>
          <div><strong>{order.orderNumber}</strong><span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span></div>
          <div><b>{money(order.total)}</b><span>{label(order.status)}</span></div>
        </Link>
      ))}
    </main>
  );
}

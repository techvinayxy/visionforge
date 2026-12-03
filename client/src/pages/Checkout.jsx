import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Checkout.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")).replace(/\/+$/, "");

const initialAddress = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function Checkout() {
  const { user, token, isAuthenticated } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState(() => ({ ...initialAddress, fullName: [user?.firstName, user?.surname].filter(Boolean).join(" ") }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const checkoutKeyRef = useRef("");

  const orderItems = useMemo(() => cartItems.map((item) => ({
    productId: Number(item.id ?? item._id),
    quantity: Math.max(1, Number(item.quantity) || 1),
  })), [cartItems]);

  const updateAddress = (event) => setAddress((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!isAuthenticated || !token) {
      navigate("/login?redirect=/checkout");
      return;
    }
    if (!orderItems.length) {
      setError("Your cart is empty. Add products before checkout.");
      return;
    }

    setSubmitting(true);
    try {
      if (!checkoutKeyRef.current) {
        checkoutKeyRef.current = window.crypto?.randomUUID?.() || `vf-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      }
      const checkoutKey = checkoutKeyRef.current;
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": checkoutKey,
        },
        body: JSON.stringify({ items: orderItems, shippingAddress: address }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to create your order. Please try again.");
      if (result.order?.id) {
        checkoutKeyRef.current = "";
        clearCart();
        navigate(`/orders/${result.order.id}`, { state: { created: true } });
      } else {
        throw new Error("The server did not return an order confirmation.");
      }
    } catch (requestError) {
      setError(requestError.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!cartItems.length) {
    return <main className="vf-checkout-page"><section className="vf-checkout-empty"><h1>Your cart is empty</h1><p>Add products before proceeding to checkout.</p><Link to="/products">Explore products</Link></section></main>;
  }

  return (
    <main className="vf-checkout-page">
      <div className="vf-checkout-wrap">
        <Link className="vf-checkout-back" to="/cart">← Back to cart</Link>
        <header className="vf-checkout-heading"><span>SECURE ORDER DETAILS</span><h1>Checkout</h1><p>Review your items and enter the delivery address.</p></header>
        {!isAuthenticated && <div className="vf-checkout-notice">Please <Link to="/login?redirect=/checkout">sign in</Link> before placing your order.</div>}
        <div className="vf-checkout-grid">
          <form className="vf-address-card" onSubmit={handleSubmit}>
            <h2>Delivery address</h2>
            <div className="vf-address-fields">
              <label>Full name<input name="fullName" value={address.fullName} onChange={updateAddress} maxLength={100} required /></label>
              <label>Phone number<input name="phone" type="tel" value={address.phone} onChange={updateAddress} maxLength={20} required /></label>
              <label className="vf-field-wide">Address line 1<input name="addressLine1" value={address.addressLine1} onChange={updateAddress} maxLength={200} required /></label>
              <label className="vf-field-wide">Address line 2 (optional)<input name="addressLine2" value={address.addressLine2} onChange={updateAddress} maxLength={200} /></label>
              <label>City<input name="city" value={address.city} onChange={updateAddress} maxLength={80} required /></label>
              <label>State<input name="state" value={address.state} onChange={updateAddress} maxLength={80} required /></label>
              <label>PIN code<input name="postalCode" value={address.postalCode} onChange={updateAddress} maxLength={12} required /></label>
              <label>Country<input name="country" value={address.country} onChange={updateAddress} maxLength={60} required /></label>
            </div>
            {error && <p className="vf-checkout-error" role="alert">{error}</p>}
            <button className="vf-place-order" type="submit" disabled={submitting || !isAuthenticated}>{submitting ? "Creating order…" : "Place order"}</button>
            <p className="vf-payment-disclaimer">Payment gateway is not connected yet. This creates an order with <strong>Pending Payment</strong> status; no money will be charged and the order is not confirmed as paid.</p>
          </form>
          <aside className="vf-checkout-summary">
            <h2>Order summary</h2>
            {cartItems.map((item, index) => (
              <div className="vf-summary-item" key={`${item.id ?? item._id}-${index}`}>
                <div><strong>{item.name || "Custom PC component"}</strong><span>Qty: {Number(item.quantity) || 1}</span></div>
                <b>{money((Number(item.price) || 0) * (Number(item.quantity) || 1))}</b>
              </div>
            ))}
            <div className="vf-summary-total"><span>Estimated total</span><strong>{money(cartTotal)}</strong></div>
            <p>Final product prices and live stock are checked again by the server before an order is created.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}

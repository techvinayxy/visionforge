import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Auth.css";

const API_BASE_URL = (
  (import.meta.env.VITE_API_URL || "").trim() ||
  (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")
).replace(/\/+$/, "");

const emptyForm = { name: "", category: "Gaming PCs", description: "", price: "", stock: "0", images: "" };
const categories = ["Gaming PCs", "Graphics Cards", "Processors", "Motherboards", "RAM", "Storage", "Laptops", "Mobiles", "Accessories"];
const categoryGroup = (category) => ["Graphics Cards", "Processors", "Motherboards", "RAM", "Storage"].includes(category) ? "PC components" : category;

function SellerDashboard() {
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("Verifying your seller session...");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("vf-seller-token");

  const loadProducts = useCallback(async (authToken) => {
    const response = await fetch(`${API_BASE_URL}/api/seller-products/mine`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Unable to load your products.");
    setProducts(data.products || []);
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        navigate("/seller/login", { replace: true });
        return;
      }
      try {
        const response = await fetch(`${API_BASE_URL}/api/sellers/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Your seller session is no longer valid.");
        if (!active) return;
        setSeller(data.seller);
        setMessage("");
        localStorage.setItem("vf-seller", JSON.stringify(data.seller));
        await loadProducts(token);
      } catch (err) {
        localStorage.removeItem("vf-seller-token");
        localStorage.removeItem("vf-seller");
        if (active) {
          setMessage(err.message || "Please sign in again.");
          navigate("/seller/login", { replace: true });
        }
      }
    }
    verifySession();
    return () => { active = false; };
  }, [navigate, token, loadProducts]);

  function logout() {
    localStorage.removeItem("vf-seller-token");
    localStorage.removeItem("vf-seller");
    navigate("/seller/login", { replace: true });
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      images: (product.images || []).join("\n"),
    });
    setError("");
    setMessage("Editing product. Saving will send it for review again.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId("");
    setForm(emptyForm);
    setMessage("");
    setError("");
  }

  async function submitProduct(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        category: allowedProductCategories.includes(form.category) ? form.category : allowedProductCategories[0],
        price: Number(form.price),
        stock: Number(form.stock),
        images: form.images.split("\n").map((url) => url.trim()).filter(Boolean),
      };
      const response = await fetch(
        editingId ? `${API_BASE_URL}/api/seller-products/${editingId}` : `${API_BASE_URL}/api/seller-products`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to save this product.");
      resetForm();
      setMessage(data.message || "Product submitted for review.");
      await loadProducts(token);
    } catch (err) {
      setError(err.message || "Unable to save this product.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this pending or rejected product?")) return;
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/seller-products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to delete product.");
      setMessage(data.message || "Product deleted.");
      await loadProducts(token);
    } catch (err) {
      setError(err.message || "Unable to delete product.");
    }
  }

  const count = (status) => products.filter((product) => product.status === status).length;
  const allowedProductCategories = categories.filter((category) => (seller?.approvedCategories || []).includes(categoryGroup(category)));

  return (
    <main className="auth-page seller-dashboard-page">
      <section className="seller-dashboard-shell">
        <header className="seller-dashboard-header">
          <div>
            <p className="auth-eyebrow">VISIONFORGE SELLER PORTAL</p>
            <h1>Seller dashboard</h1>
            {seller && <p className="auth-subtitle">Welcome, {seller.ownerName} · {seller.businessName}</p>}
          </div>
          <div className="seller-dashboard-actions">
            <Link to="/products">View marketplace</Link>
            <button type="button" onClick={logout}>Log out</button>
          </div>
        </header>

        {message && <p className="auth-success" role="status">{message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <div className="seller-dashboard-stats">
          <div><span>Total listings</span><strong>{products.length}</strong></div>
          <div><span>Pending review</span><strong>{count("pending")}</strong></div>
          <div><span>Approved</span><strong>{count("approved")}</strong></div>
          <div><span>Rejected</span><strong>{count("rejected")}</strong></div>
        </div>

        <section className="seller-dashboard-panel">
          <div className="seller-dashboard-panel-heading">
            <div><p className="auth-eyebrow">{editingId ? "UPDATE LISTING" : "NEW LISTING"}</p><h2>{editingId ? "Edit product" : "Add a product"}</h2></div>
            {editingId && <button type="button" className="seller-secondary-button" onClick={resetForm}>Cancel edit</button>}
          </div>
          <p className="seller-dashboard-help">Your seller application category approval is already complete. Product listings still go through a separate quality and policy review before appearing in the marketplace.</p>
          <p className="seller-dashboard-help">Approved categories: {(seller?.approvedCategories || []).join(", ") || "No categories assigned — contact VISIONFORGE support."}</p>
          <form className="seller-product-form" onSubmit={submitProduct}>
            <label className="auth-field">Product name<input required maxLength={160} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter product name" /></label>
            <div className="seller-product-form-grid">
              <label className="auth-field">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{allowedProductCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="auth-field">Price (₹)<input required type="number" min="1" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Product price" /></label>
              <label className="auth-field">Available stock<input required type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
            </div>
            <label className="auth-field">Description<textarea required rows={4} maxLength={3000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the product and its key features" /></label>
            <label className="auth-field">Image URLs (one per line, up to 8)<textarea rows={3} value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder="https://..." /></label>
            <button className="auth-submit" type="submit" disabled={loading || allowedProductCategories.length === 0}>{loading ? "Saving..." : editingId ? "Save and resubmit for review" : "Submit product for approval"}</button>
          </form>
        </section>

        <section className="seller-dashboard-panel">
          <div className="seller-dashboard-panel-heading"><div><p className="auth-eyebrow">YOUR CATALOGUE</p><h2>Your products</h2></div><span>{products.length} listings</span></div>
          {products.length === 0 ? <p className="seller-dashboard-empty">No products yet. Add your first listing above.</p> : (
            <div className="seller-product-list">
              {products.map((product) => (
                <article className="seller-product-row" key={product._id}>
                  <div className="seller-product-thumb">{product.images?.[0] ? <img src={product.images[0]} alt="" /> : <span>VF</span>}</div>
                  <div className="seller-product-info"><h3>{product.name}</h3><p>{product.category} · ₹{Number(product.price).toLocaleString("en-IN")} · Stock {product.stock}</p><span className={`seller-status seller-status--${product.status}`}>{product.status}</span>{product.reviewNote && <p className="seller-review-note">Review note: {product.reviewNote}</p>}</div>
                  <div className="seller-product-row-actions">
                    <button type="button" onClick={() => startEdit(product)}>Edit</button>
                    {product.status !== "approved" && <button type="button" onClick={() => deleteProduct(product._id)}>Delete</button>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
export default SellerDashboard;

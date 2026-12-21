import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Auth.css";

const API_BASE_URL = (
  (import.meta.env.VITE_API_URL || "").trim() ||
  (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")
).replace(/\/+$/, "");

const MARKETPLACE_CATEGORIES = ["Gaming PCs", "PC components", "Laptops", "Mobiles", "Accessories"];

const initialForm = {
  ownerName: "",
  businessName: "",
  email: "",
  password: "",
  phone: "",
  businessType: "Retailer",
  address: "",
  legalBusinessName: "",
  registrationType: "Sole proprietorship",
  registrationNumber: "",
  gstin: "",
  productCategories: [],
  yearsInBusiness: "0",
  warehouseAddress: "",
  returnPolicy: "",
  supportContact: "",
  proofDocument: null,
  website: "",
  description: "",
};

function SellerRegister() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleProofChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setForm((current) => ({ ...current, proofDocument: null }));
      return;
    }
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      setError("Business proof must be a PDF, JPG, or PNG file.");
      event.target.value = "";
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Business proof must be no larger than 3 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      setForm((current) => ({
        ...current,
        proofDocument: { fileName: file.name, mimeType: file.type, data: reader.result },
      }));
    };
    reader.onerror = () => setError("Unable to read this document. Please try another file.");
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!form.productCategories.length) {
      setError("Select at least one VISIONFORGE marketplace category.");
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/sellers/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          productCategories: form.productCategories,
          ownerName: form.ownerName.trim(),
          businessName: form.businessName.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim(),
          address: form.address.trim(),
          website: form.website.trim(),
          description: form.description.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to submit your seller application.");
      setNotice((data.message || "Application submitted. Our team will review it.") + (data.emailSent === false ? " However, the confirmation email could not be sent. Please contact support if you do not receive an update." : " A confirmation email has been sent to your business email."));
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page seller-application-page">
      <section className="auth-shell auth-shell--register seller-application-shell">
        <aside className="auth-visual-panel">
          <div className="auth-visual-content">
            <div className="auth-brand auth-brand--visual">VISION<span>FORGE</span></div>
            <p className="auth-eyebrow">SELL WITH VISIONFORGE</p>
            <h2>Bring your store to the next level.</h2>
            <p className="auth-visual-copy">
              Apply to join our technology marketplace and reach customers looking for their next upgrade.
            </p>
            <div className="auth-orbit" aria-hidden="true">
              <div className="auth-orbit-ring auth-orbit-ring--outer" />
              <div className="auth-orbit-ring auth-orbit-ring--inner" />
              <div className="auth-orbit-core">VF</div>
              <span className="auth-orbit-dot auth-orbit-dot--one" />
              <span className="auth-orbit-dot auth-orbit-dot--two" />
            </div>
            <p className="auth-tagline">BUILD. POWER. CREATE.</p>
          </div>
        </aside>

        <div className="auth-form-panel seller-application-form-panel">
          <div className="auth-form-inner seller-application-form-inner">
            <div className="auth-brand auth-brand--mobile">VISION<span>FORGE</span></div>
            <p className="auth-eyebrow">SELLER ONBOARDING</p>
            <h1>Apply to become a seller</h1>
            <p className="auth-subtitle">Share your business details. Seller access is enabled only after approval.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field-row">
                <label className="auth-field">Owner / contact name
                  <input name="ownerName" value={form.ownerName} onChange={handleChange} autoComplete="name" maxLength={100} required placeholder="Your full name" />
                </label>
                <label className="auth-field">Business / store name
                  <input name="businessName" value={form.businessName} onChange={handleChange} maxLength={120} required placeholder="Your store name" />
                </label>
              </div>
              <div className="auth-field-row">
                <label className="auth-field">Business email
                  <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" maxLength={254} required placeholder="business@example.com" />
                </label>
                <label className="auth-field">Mobile number
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" maxLength={20} minLength={7} required placeholder="+91 ..." />
                </label>
              </div>
              <label className="auth-field">Create password (minimum 8 characters)
                <input type="password" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" minLength={8} maxLength={128} required placeholder="Create a strong password" />
              </label>
              <label className="auth-field">Business type
                <select name="businessType" value={form.businessType} onChange={handleChange} required>
                  <option>Retailer</option>
                  <option>Manufacturer / Brand</option>
                  <option>Distributor / Wholesaler</option>
                  <option>Individual seller</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="auth-field">Business address
                <textarea name="address" value={form.address} onChange={handleChange} rows={3} maxLength={500} required placeholder="Shop / office address, city, state, PIN code" />
              </label>
              <label className="auth-field">Legal business name
                <input name="legalBusinessName" value={form.legalBusinessName} onChange={handleChange} maxLength={150} required placeholder="Name on your business registration" />
              </label>
              <div className="auth-field-row">
                <label className="auth-field">Business registration type
                  <select name="registrationType" value={form.registrationType} onChange={handleChange} required>
                    <option>Sole proprietorship</option><option>Partnership</option><option>LLP</option><option>Private limited</option><option>Public limited</option><option>Individual</option><option>Other</option>
                  </select>
                </label>
                <label className="auth-field">Registration number (if applicable)
                  <input name="registrationNumber" value={form.registrationNumber} onChange={handleChange} maxLength={80} placeholder="Registration / incorporation number" />
                </label>
              </div>
              <div className="auth-field-row">
                <label className="auth-field">GSTIN (if applicable)
                  <input name="gstin" value={form.gstin} onChange={handleChange} maxLength={15} placeholder="15-character GSTIN" />
                </label>
                <label className="auth-field">Years in business
                  <input type="number" name="yearsInBusiness" value={form.yearsInBusiness} onChange={handleChange} min="0" max="100" required />
                </label>
              </div>
              <fieldset className="auth-field" style={{ border: "1px solid rgba(255,255,255,.14)", borderRadius: 10, padding: 14 }}>
                <legend>Marketplace categories you want to sell</legend>
                <p className="auth-terms">VISIONFORGE reviews these categories once during your seller application. After approval, you can list products only within the approved categories.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
                  {MARKETPLACE_CATEGORIES.map((category) => (
                    <label key={category} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="checkbox" checked={form.productCategories.includes(category)} onChange={(event) => setForm((current) => ({ ...current, productCategories: event.target.checked ? [...current.productCategories, category] : current.productCategories.filter((item) => item !== category) }))} />
                      {category}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="auth-field">Warehouse / dispatch address
                <textarea name="warehouseAddress" value={form.warehouseAddress} onChange={handleChange} rows={2} maxLength={500} required placeholder="Pickup and dispatch location" />
              </label>
              <label className="auth-field">Return / replacement policy
                <textarea name="returnPolicy" value={form.returnPolicy} onChange={handleChange} rows={3} maxLength={1500} required placeholder="Describe your return and replacement process" />
              </label>
              <label className="auth-field">Customer support contact
                <input name="supportContact" value={form.supportContact} onChange={handleChange} maxLength={120} required placeholder="Support phone or email" />
              </label>
              <label className="auth-field">Business proof document (optional, PDF/JPG/PNG, max 3 MB)
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleProofChange} />
                {form.proofDocument && <span className="auth-terms">Selected: {form.proofDocument.fileName}</span>}
              </label>
              <p className="auth-terms">Documents are stored in the private application database and are visible only to authorized reviewers. Do not upload PAN, bank account details, or passwords.</p>
              <label className="auth-field">Website (optional)
                <input type="url" name="website" value={form.website} onChange={handleChange} maxLength={300} placeholder="https://yourstore.com" />
              </label>
              <label className="auth-field">What products do you plan to sell? (optional)
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} maxLength={1000} placeholder="Gaming PCs, components, laptops, mobiles..." />
              </label>

              {error && <p className="auth-error" role="alert">{error}</p>}
              {notice && <p className="auth-success" role="status">{notice}</p>}

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Submitting application..." : "Submit seller application"}
              </button>
            </form>

            <p className="auth-switch">Already a seller? <Link to="/seller/login">Seller login</Link></p>
            <p className="auth-switch">Customer account? <Link to="/login">Customer login</Link></p>
            <p className="auth-terms">Submitting an application does not grant seller access. Our team must approve it first.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default SellerRegister;

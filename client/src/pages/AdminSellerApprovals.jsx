import { useCallback, useEffect, useState } from "react";
import "../styles/AdminSellerApprovals.css";

const API_BASE_URL = (
  (import.meta.env.VITE_API_URL || "").trim() ||
  (import.meta.env.PROD ? "https://visionforge-api.vercel.app" : "")
).replace(/\/+$/, "");

const STORAGE_KEY = "vf-admin-review-session";

function AdminSellerApprovals() {
  const [secret, setSecret] = useState(() => sessionStorage.getItem(STORAGE_KEY) || "");
  const [authenticated, setAuthenticated] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadApplications = useCallback(async (reviewSecret = secret) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/sellers/review/pending`, {
        headers: { Authorization: `Bearer ${reviewSecret}` },
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to load seller applications.");
      setApplications(Array.isArray(data.applications) ? data.applications : []);
      setAuthenticated(true);
      sessionStorage.setItem(STORAGE_KEY, reviewSecret);
    } catch (err) {
      setAuthenticated(false);
      sessionStorage.removeItem(STORAGE_KEY);
      setError(err.message || "Unable to connect to the review service.");
    } finally {
      setLoading(false);
    }
  }, [secret]);

  useEffect(() => {
    const savedSecret = sessionStorage.getItem(STORAGE_KEY);
    if (savedSecret) {
      setSecret(savedSecret);
      loadApplications(savedSecret);
    }
  }, [loadApplications]);

  async function handleLogin(event) {
    event.preventDefault();
    setNotice("");
    await loadApplications(secret.trim());
  }

  async function reviewApplication(application, status) {
    const action = status === "approved" ? "approve" : "reject";
    const reviewerNote = status === "rejected"
      ? (window.prompt("Enter the reason for rejecting this application:") || "").trim()
      : "";
    if (status === "rejected" && !reviewerNote) return;
    const confirmed = window.confirm(`${action === "approve" ? "Approve" : "Reject"} the seller application for ${application.businessName}?`);
    if (!confirmed) return;

    setBusyId(application._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/sellers/review/${application._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secret}`,
        },
        body: JSON.stringify({ status, reviewerNote }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Unable to ${action} this application.`);
      setApplications((current) => current.filter((item) => item._id !== application._id));
      setNotice(`${application.businessName}: ${data.message || `Application ${status}.`} ${data.emailSent === false ? "Email could not be sent; check the backend email configuration." : "Notification email sent."}`);
    } catch (err) {
      setError(err.message || `Unable to ${action} this application.`);
    } finally {
      setBusyId("");
    }
  }

  const isOverdue = (application) => application.status === "pending" && Date.now() - new Date(application.createdAt).getTime() >= 12 * 60 * 60 * 1000;

  async function sendReviewReminder(application) {
    if (!isOverdue(application) || application.reviewReminderSentAt) return;
    setBusyId(application._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/sellers/review/${application._id}/send-reminder`, {
        method: "POST",
        headers: { Authorization: `Bearer ${secret}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to send the reminder email.");
      setApplications((current) => current.map((item) => item._id === application._id ? { ...item, reviewReminderSentAt: data.reviewReminderSentAt } : item));
      setNotice(data.message || "Reminder email sent.");
    } catch (err) {
      setError(err.message || "Unable to send the reminder email.");
    } finally {
      setBusyId("");
    }
  }

  async function openProofDocument(application) {
    setError("");
    const documentWindow = window.open("about:blank", "_blank");
    if (!documentWindow) {
      setError("Allow pop-ups for this site to preview the proof document.");
      return;
    }
    documentWindow.opener = null;
    try {
      const response = await fetch(`${API_BASE_URL}/api/sellers/review/${application._id}/document`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Unable to open the proof document.");
      }
      const fileUrl = URL.createObjectURL(await response.blob());
      documentWindow.location.href = fileUrl;
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (err) {
      documentWindow.close();
      setError(err.message || "Unable to open the proof document.");
    }
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSecret("");
    setAuthenticated(false);
    setApplications([]);
    setNotice("");
    setError("");
  }

  return (
    <main className="admin-review-page">
      <section className="admin-review-shell">
        <header className="admin-review-header">
          <div>
            <p className="admin-review-eyebrow">VISIONFORGE CONTROL CENTER</p>
            <h1>Seller applications</h1>
            <p>Review business details and requested VISIONFORGE marketplace categories before granting seller access.</p>
          </div>
          {authenticated && (
            <div className="admin-review-header-actions">
              <button type="button" onClick={() => loadApplications()}>Refresh</button>
              <button type="button" className="admin-review-logout" onClick={logout}>Lock dashboard</button>
            </div>
          )}
        </header>

        {!authenticated ? (
          <section className="admin-review-login">
            <div className="admin-review-lock" aria-hidden="true">⌑</div>
            <h2>Admin authorization required</h2>
            <p>Enter the Vercel <code>SELLER_REVIEW_SECRET</code> value to access pending applications. This key is kept only in this browser tab session.</p>
            <form onSubmit={handleLogin}>
              <label htmlFor="review-secret">Review secret</label>
              <input
                id="review-secret"
                type="password"
                autoComplete="current-password"
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
                minLength={32}
                required
                placeholder="Paste your review secret"
              />
              {error && <p className="admin-review-error" role="alert">{error}</p>}
              <button type="submit" disabled={loading || secret.trim().length < 32}>
                {loading ? "Verifying..." : "Unlock admin dashboard"}
              </button>
            </form>
            <p className="admin-review-hint">The secret is not included in the website code or saved permanently.</p>
          </section>
        ) : (
          <>
            <div className="admin-review-summary">
              <div><span>Pending applications</span><strong>{applications.length}</strong><small>{applications.filter(isOverdue).length} overdue (12+ hours)</small></div>
              <span className="admin-review-live"><i /> Connected to review API</span>
            </div>
            {error && <p className="admin-review-error" role="alert">{error}</p>}
            {notice && <p className="admin-review-notice" role="status">{notice}</p>}
            {loading ? (
              <div className="admin-review-empty">Loading applications...</div>
            ) : applications.length === 0 ? (
              <div className="admin-review-empty">
                <span aria-hidden="true">✓</span>
                <h2>All caught up</h2>
                <p>There are no seller applications waiting for review.</p>
              </div>
            ) : (
              <div className="admin-review-list">
                {applications.map((application) => (
                  <article className="admin-review-card" key={application._id}>
                    <div className="admin-review-card-top">
                      <div>
                        <span className={isOverdue(application) ? "admin-review-overdue" : "admin-review-pending"}>{isOverdue(application) ? "Review overdue · 12+ hours" : "Pending review"}</span>
                        <h2>{application.businessName}</h2>
                        <p className="admin-review-owner">Owner / contact: {application.ownerName}</p>
                      </div>
                      <time dateTime={application.createdAt}>
                        Applied {application.createdAt ? new Date(application.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                      </time>
                    </div>
                    <div className="admin-review-details">
                      <div><span>Business email</span><a href={`mailto:${application.email}`}>{application.email}</a></div>
                      <div><span>Phone</span><a href={`tel:${application.phone}`}>{application.phone}</a></div>
                      <div><span>Business type</span><strong>{application.businessType}</strong></div>
                      <div><span>Legal business name</span><strong>{application.legalBusinessName || "Not provided"}</strong></div>
                      <div><span>Registration type</span><strong>{application.registrationType || "Not provided"}</strong></div>
                      <div><span>Registration number</span><strong>{application.registrationNumber || "Not provided"}</strong></div>
                      <div><span>GSTIN</span><strong>{application.gstin || "Not provided"}</strong></div>
                      <div><span>Years in business</span><strong>{application.yearsInBusiness ?? "Not provided"}</strong></div>
                      <div><span>Marketplace category eligibility · check at application approval</span><strong>{application.productCategories || "Not provided"}</strong><small>Approved seller access will be limited to these categories. Product reviews will not repeat this eligibility check.</small></div>
                      <div className="admin-review-address"><span>Warehouse / dispatch address</span><strong>{application.warehouseAddress || "Not provided"}</strong></div>
                      <div className="admin-review-description"><span>Return / replacement policy</span><p>{application.returnPolicy || "Not provided"}</p></div>
                      <div><span>Customer support contact</span><strong>{application.supportContact || "Not provided"}</strong></div>
                      <div><span>Business proof document</span>{application.proofDocument?.fileId ? <button type="button" onClick={() => openProofDocument(application)}>Open uploaded proof ({Math.max(1, Math.round(application.proofDocument.size / 1024))} KB)</button> : <strong>Not uploaded</strong>}</div>
                      <div><span>Website</span>{application.website ? <a href={application.website} target="_blank" rel="noreferrer">{application.website}</a> : <strong>Not provided</strong>}</div>
                      <div className="admin-review-address"><span>Business address</span><strong>{application.address}</strong></div>
                      <div className="admin-review-description"><span>Planned products / description</span><p>{application.description || "Not provided"}</p></div>
                    </div>
                    {isOverdue(application) && (
                      <div className="admin-review-reminder-row">
                        <span>{application.reviewReminderSentAt ? "Seller reminder email sent" : "Application has been waiting more than 12 hours."}</span>
                        {!application.reviewReminderSentAt && <button type="button" disabled={Boolean(busyId)} onClick={() => sendReviewReminder(application)}>{busyId === application._id ? "Sending..." : "Send email to seller"}</button>}
                      </div>
                    )}
                    <div className="admin-review-actions">
                      <button type="button" className="admin-review-reject" disabled={Boolean(busyId)} onClick={() => reviewApplication(application, "rejected")}>
                        {busyId === application._id ? "Processing..." : "Reject application"}
                      </button>
                      <button type="button" className="admin-review-approve" disabled={Boolean(busyId)} onClick={() => reviewApplication(application, "approved")}>
                        {busyId === application._id ? "Processing..." : "Approve seller"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default AdminSellerApprovals;

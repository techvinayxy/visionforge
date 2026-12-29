# VISIONFORGE Security Audit and Hardening

**Branch:** `security/audit-and-hardening`  
**Base:** `main`  
**Status:** In progress — not deployed.

## Scope reviewed

Initial source review covered the Express entry point, customer authentication, seller application and review routes, seller product routes, orders, inventory, AI assistant, stock notifications, user/order/seller models, and the customer/admin frontend session handling.

This is a code-level review. It is not a penetration test and does not prove the live production environment is secure.

## Changes made on this branch

1. Added a MongoDB-backed, fixed-window API rate limiter. Counters are shared across warm/serverless instances through MongoDB and expire through a TTL index.
2. Applied separate limits to authentication, seller operations/review, seller products, AI assistant, inventory, orders, and stock-notification subscription routes.
3. Added baseline security headers to both the Express API and the Vercel-served frontend: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS. API responses are marked `no-store`.
4. Added automated tests for rate-limit allow and reject behaviour.

## Findings requiring further work

### High — Browser-accessible bearer tokens
Customer and seller JWTs are stored in browser `localStorage`. A successful same-origin XSS could read and exfiltrate these tokens. The admin seller-review secret is stored in `sessionStorage` and sent as a bearer header. A proper remediation requires a carefully designed HttpOnly/Secure/SameSite cookie session, CSRF protection, and coordinated changes to all frontend API calls. This has not been changed in this first pass to avoid silently breaking login, seller sessions, and the admin review workflow.

### Medium-high — Admin review is based on a shared static secret
Seller application and seller-product review routes use `SELLER_REVIEW_SECRET`, not individual admin accounts, roles, or per-reviewer audit trails. The new persistent rate limits reduce online guessing but do not replace proper admin authentication, secret rotation, or access logging.

### Medium — AI and public endpoint abuse
The AI route previously used an in-memory limiter, which is not shared across serverless instances. It now has a MongoDB-backed route-level limit. Seller application/login, customer authentication, and stock-notification endpoints now also have persistent IP-based limits.

### Medium — Security headers and CSP
Baseline headers are now set by the API. A restrictive Content Security Policy has not been added because the frontend's script, image, and asset sources need to be inventoried first; an incorrect policy could break the live storefront.

## Existing protections observed

- OTP expiry, resend cooldown, and verification-attempt limits.
- Password hashing with bcrypt.
- Seller JWT role checks and approved-seller status checks.
- Seller product ownership filtering on updates/deletes.
- Seller review secret comparison uses constant-time comparison.
- Order creation recalculates catalogue prices server-side and reserves stock transactionally.
- Seller proof uploads validate declared MIME type, size, and basic file signatures.

## Verification still required

- Execute the newly added backend tests and dependency/security scans in CI; test execution has not yet been verified in this environment.
- Review every route and frontend rendering sink for IDOR, XSS, and privilege escalation.
- Validate production environment variables and rotate any secret that may have been exposed.
- Test rate limiting through the deployed Vercel/MongoDB configuration.
- Perform authenticated and unauthenticated API tests against a staging deployment.
- Review MongoDB Atlas network access, database user privileges, backups, and audit settings.
- Review Vercel environment separation, deployment protection, and preview environment secrets.

No production deployment or merge to `main` is part of this work.

# Kaashirath Enterprises — Infrastructure & Technology Stack

A reference for the platform's architecture, dependencies, data model, security
controls, and deployment requirements.

- **Application:** Kaashirath Enterprises export business platform (textiles, spices,
  grains, garments, vegetables)
- **Repository:** `Abhishek-pers/kaashirath-export-business`
- **Package name:** `textile-export-business` v1.0.0
- **Document generated:** 2026-08-28

---

## 1. Stack at a Glance

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 15.4.6 |
| UI runtime | React / React DOM | 18.2 |
| Language | TypeScript | 5.1.6 |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | 3.3.2 |
| Animation | Framer Motion | 10.12 |
| Icons | lucide-react | 0.263 |
| Forms | react-hook-form | 7.45 |
| ORM | Prisma Client | 6.14 |
| Database | SQLite (dev) — Postgres schema available | — |
| Validation | Zod, validator, express-validator | 4.1 / 13.15 |
| Auth (Node) | jsonwebtoken + bcryptjs | 9.0 / 3.0 |
| Auth (Edge) | jose | 6.2 |
| Spreadsheets | SheetJS (`xlsx`) | 0.18 |
| Email | nodemailer, @sendgrid/mail | 6.10 / 8.1 |
| Payments | Stripe, PayPal, Razorpay | 18.4 / 8.8 / 2.9 |
| Sanitisation | isomorphic-dompurify | 2.26 |
| Monitoring | @sentry/nextjs, winston | 10.5 / 3.17 |
| Linting | ESLint + eslint-config-next | 8.44 |

**Runtime split:** middleware runs on the **Edge runtime**; API routes run on the
**Node.js runtime**. This distinction drives a real constraint — see §6.1.

---

## 2. Architecture

### 2.1 High-level shape

This is a **single deployable Next.js application**, not a microservice estate.
Front-end pages, admin console, and API all ship as one build artifact.

```
                        ┌──────────────────────────────┐
   Browser ────────────►│  Edge Middleware             │
   (buyer / supplier /  │  src/middleware.ts           │
    admin / crawler)    │                              │
                        │  • security headers          │
                        │  • bot / UA filtering        │
                        │  • crawler allowlist         │
                        │  • IP resolution             │
                        │  • rate limiting (in-memory) │
                        │  • ADMIN AUTHORISATION       │
                        └───────────────┬──────────────┘
                                        │ allowed
                     ┌──────────────────┴───────────────────┐
                     ▼                                      ▼
         ┌───────────────────────┐              ┌───────────────────────┐
         │  React Server/Client  │              │  API Routes           │
         │  Components           │              │  src/app/api/**       │
         │  src/app/**/page.tsx  │              │  (Node runtime)       │
         └───────────────────────┘              └───────────┬───────────┘
                                                            │
                            ┌───────────────────────────────┼──────────────────┐
                            ▼                               ▼                  ▼
                   ┌────────────────┐            ┌──────────────────┐  ┌──────────────┐
                   │ Prisma Client  │            │ Payment gateways │  │ SMTP /       │
                   │ (singleton)    │            │ Stripe / PayPal  │  │ SendGrid     │
                   │ src/lib/       │            │ / Razorpay       │  │              │
                   │ prisma.ts      │            └──────────────────┘  └──────────────┘
                   └───────┬────────┘
                           ▼
                   ┌────────────────┐
                   │  SQLite (dev)  │
                   │  Postgres      │
                   │  (production)  │
                   └────────────────┘
```

### 2.2 Request lifecycle

Every request passes through `src/middleware.ts` before reaching a page or route.

```
request
  │
  ├─ 1. blocked user agent?          → 403
  ├─ 2. search-engine crawler?       → skip rate limiting (SEO must not be throttled)
  ├─ 3. /admin, /dashboard, /api/admin/*?
  │        └─ verify JWT via jose → not admin?
  │               ├─ page  → 307 redirect to /login?next=<path>
  │               └─ API   → 401
  ├─ 4. rate-limit bucket lookup     → 429 if exceeded
  └─ 5. attach security headers      → handler
```

**Critical deployment note:** with a `src/` directory present, Next.js loads **only**
`src/middleware.ts`. A root-level `middleware.ts` is silently ignored. Do not
reintroduce one — an earlier root copy held the only admin check and never executed,
leaving `/admin` publicly reachable.

---

## 3. Directory Layout

```
kaashirath-export-business/
├── prisma/
│   ├── schema.prisma            # active schema (SQLite provider)
│   ├── schema-postgres.prisma   # production Postgres variant
│   ├── schema-sqlite.prisma     # SQLite variant
│   ├── seed.js / seed.ts        # seed data
│   └── dev.db                   # local database — GITIGNORED, never commit
├── src/
│   ├── middleware.ts            # THE single Edge middleware
│   ├── app/
│   │   ├── api/                 # 33 API route handlers
│   │   ├── admin/               # admin console pages
│   │   ├── products/            # category storefronts
│   │   ├── suppliers/           # supplier portal
│   │   └── ...                  # public marketing + commerce pages
│   ├── components/
│   │   ├── admin/  chat/  home/  layout/
│   │   ├── payment/  products/  security/  seo/  ui/
│   ├── lib/                     # domain + infrastructure logic (see §3.1)
│   └── types/
├── scripts/                     # audit + verification suites (see §8)
├── data/products.json           # static catalogue read by the chat assistant
├── next.config.js               # security headers, images, bundle analyzer
└── tailwind.config.js
```

### 3.1 `src/lib` — module responsibilities

| Module | Responsibility |
|---|---|
| `prisma.ts` | Prisma singleton. Prevents connection exhaustion under hot reload. |
| `leadCapture.ts` | Zod lead schema, `captureLead()`, priority + follow-up SLA derivation. |
| `notify.ts` | Best-effort email. **Cannot throw** — notification never fails a request. |
| `businessEvents.ts` | Durable `AuditLog` sink for orders and payment references. |
| `requestContext.ts` | Proxy-aware `getClientIp()` honouring `TRUST_PROXY_HOPS`. |
| `authEdge.ts` | Edge-compatible JWT verification (`jose`) + `isAdmin()`. |
| `authSecret.ts` | `requireJwtSecret()` — rejects missing, short, or known-default secrets. |
| `uploadGuard.ts` | Spreadsheet upload hardening (size, magic bytes, formulas, macros). |
| `exportCharges.ts` | Freight, duty, insurance, and bank charge calculation. |
| `proformaInvoice.ts` | Proforma invoice generation and print formatting. |
| `bcgEngine.ts` | BCG product-portfolio matrix analytics. |
| `paymentConfig.ts` | Gateway configuration and currency handling. |
| `chatHelpers.ts` | Chat assistant; reads `data/products.json`. |
| `security.ts` | Shared security helpers. |
| `schema.ts` | Shared type/schema definitions. |

---

## 4. Data Model (Prisma)

**21 models, 9 enums.** SQLite in development; a Postgres schema is maintained in
parallel for production.

### 4.1 Model groups

| Domain | Models |
|---|---|
| Identity | `User`, `UserSession`, `PasswordResetToken` |
| CRM funnel | `Contact`, `ContactFollowUp` |
| Catalogue | `ProductCategory`, `Product`, `ProductSpecification`, `ProductVariant` |
| Supply | `Supplier` |
| Quoting | `Quote`, `QuoteItem` |
| Orders | `Order`, `OrderItem`, `Payment` |
| Observability | `AnalyticsEvent`, `SecurityLog`, `AuditLog` |
| Messaging | `Notification`, `NotificationTemplate` |
| Config | `SystemSetting` |

**Enums:** `UserRole`, `ContactStatus`, `ContactPriority`, `ContactSource`,
`QuoteStatus`, `OrderStatus`, `PaymentStatus`, `NotificationStatus`,
`NotificationType`.

### 4.2 `Contact` — the lead funnel

`Contact` is the single durable entry point for every customer enquiry. It carries
the fields that make follow-up an enforceable process rather than an intention:

| Field | Purpose |
|---|---|
| `inquiryId` | Unique customer-facing reference (`INQ-<ts>-<rand>`). |
| `status` | `NEW → CONTACTED → QUALIFIED → …` pipeline stage. |
| `priority` | `LOW` / `MEDIUM` / `HIGH` / `URGENT`, derived at capture time. |
| `nextFollowUpDate` | SLA deadline — the mechanism that stops leads going cold. |
| `assignedToUserId` | Ownership. |
| `expectedQuantity`, `expectedBudget` | Qualification signals feeding priority. |
| `source` | `WEBSITE`, `EMAIL`, `PHONE`, `REFERRAL`, `TRADE_SHOW`, `SOCIAL_MEDIA`. |
| `metadata` | JSON: client IP, user agent, capture timestamp. |

**Follow-up SLA**, applied by `deriveFollowUpDate()`:

| Priority | Follow up within |
|---|---|
| `URGENT` | 4 hours |
| `HIGH` | 24 hours |
| `MEDIUM` / `LOW` | 48 hours |

Quote requests enter this same funnel at **minimum `HIGH`** priority, because a
quote request is a materially stronger buying signal than a general enquiry.

---

## 5. API Surface — 33 Routes

| Group | Routes |
|---|---|
| **Lead capture** | `/api/contact`, `/api/inquiry`, `/api/quotes/request` |
| **Auth** | `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` |
| **Catalogue** | `/api/products`, `/api/promotions` |
| **Orders** | `/api/orders/create`, `/api/orders/place` |
| **Payments** | `/api/payment/stripe/create-intent`, `/api/payment/paypal/{create,capture}-order`, `/api/payment/razorpay/{create-order,verify-payment}`, `/api/payment/{bank,wire}-transfer/confirm`, `/api/payment/process` |
| **Suppliers** | `/api/suppliers/auth`, `/api/suppliers/products`, `/api/suppliers/products/upload` |
| **Admin** | `/api/admin/analytics`, `/api/admin/bcg`, `/api/admin/notifications`, `/api/admin/notify-supplier`, `/api/admin/products/upload`, `/api/admin/target-customer`, `/api/admin/quotes/[quoteId]/{generate,send}-proforma` |
| **Telemetry** | `/api/analytics/track`, `/api/security/log` |
| **Assistant** | `/api/chat`, `/api/chat/actions` |

### 5.1 The persistence contract

Every customer-facing write follows one rule:

> **Persist first, notify second. Never report success for something that was not stored.**

```
validate (Zod)  →  persist (Prisma)  →  notify (best-effort, cannot throw)
      │                   │
      │ fail              │ fail
      ▼                   ▼
   400 + field         503 + "please try again"
   messages            (never a false success)
```

This is load-bearing. Email is the least reliable dependency in the system; coupling
it to the response is what turns a misconfigured SMTP password into permanent lead
loss.

### 5.2 Pages

30 pages: public marketing (`/`, `/about`, `/blog`, `/faq`, `/contact`,
`/government-subsidy`), five category storefronts under `/products/*`, commerce
(`/cart`, `/checkout`, `/payment`, `/purchase-order`), the supplier portal
(`/suppliers/auth`, `/suppliers/dashboard`), and the admin console (`/admin` plus
`analytics`, `bcg`, `orders`, `procurement`, `products`, `proforma-invoice`,
`quotes`).

---

## 6. Security Controls

### 6.1 Authentication and authorisation

- **Admin gate** in Edge middleware covering `/admin`, `/dashboard`, `/api/admin/*`.
  Pages redirect (307) to `/login?next=…`; APIs return 401.
- **Two JWT verifiers by necessity.** `jsonwebtoken` cannot run on the Edge runtime,
  so middleware uses `jose` (`src/lib/authEdge.ts`) while Node-runtime API routes use
  `jsonwebtoken`. Import `jose/jwt/verify` directly — the barrel import pulls in the
  JWE decrypt path, which references `CompressionStream` and emits Edge warnings.
- **`requireJwtSecret()`** refuses to start with a missing, short (<32 char), or
  known-default secret. This exists because hardcoded fallback secrets previously
  allowed anyone to mint a valid admin token.
- **Passwords** hashed with bcrypt (cost 12). Authentication logging never includes
  the submitted password or the stored hash.

### 6.2 Rate limiting

Per-IP token buckets in Edge middleware:

| Bucket | Limit | Window |
|---|---|---|
| `auth` | 10 requests | 60 s |
| `contact` | 5 requests | 60 s |
| `upload` | 3 requests | 300 s |
| `api` | 100 requests | 60 s |

Search-engine crawlers are exempted via an explicit allowlist so SEO is not throttled.

`X-Forwarded-For` is client-controlled and is **ignored by default**. Set
`TRUST_PROXY_HOPS` to the number of proxies actually in front of the app; the client
IP is then counted from the right of the chain. Setting it too high re-enables IP
spoofing.

### 6.3 Spreadsheet upload hardening (`src/lib/uploadGuard.ts`)

| Control | Setting |
|---|---|
| Max file size | 5 MB |
| Max rows | 5,000 |
| Max columns | 60 |
| Allowed extensions | `.xlsx`, `.xls`, `.csv` |
| Content validation | Magic-byte sniffing — a renamed `.exe` is rejected |
| Formula evaluation | `cellFormula: false` |
| Macros | `bookVBA: false` |
| CSV injection | Cells starting `= + - @ TAB CR` prefixed with `'` |
| Control characters | Stripped |

### 6.4 HTTP security headers

Set in `next.config.js` and reinforced by middleware:

`Content-Security-Policy` (payment-gateway origins allowlisted),
`Strict-Transport-Security` (1 year, preload), `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (camera, microphone, geolocation, USB, motion sensors denied;
`payment=(self)`), and `poweredByHeader: false`.

### 6.5 Payment client construction

Stripe and Razorpay clients are constructed **lazily inside the request handler**, not
at module scope. Module-scope construction runs during `next build` page-data
collection, so absent keys break the entire build rather than the one route. Without
credentials these routes now return a clean `503` with a message directing the
customer to contact the business.

---

## 7. Configuration

### 7.1 Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Prisma connection string |
| `JWT_SECRET` | Token signing. **≥32 chars, no default value accepted.** |
| `TRUST_PROXY_HOPS` | Trusted proxy count for IP resolution (default `0`) |
| `NODE_ENV` | Runtime environment |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Mail transport |
| `EMAIL_USER`, `EMAIL_PASS` | Legacy mail credentials |
| `ADMIN_EMAIL`, `SALES_MANAGER_EMAIL`, `BUSINESS_EMAIL` | Lead notification inboxes |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLIC_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe |
| `PAYPAL_CLIENT_SECRET`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_ENVIRONMENT` | PayPal |
| `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay |
| `SWIFT_BANK_NAME`, `SWIFT_BANK_CODE`, `SWIFT_ACCOUNT_NUMBER`, `SWIFT_BRANCH_ADDRESS` | Wire transfer instructions |
| `DEFAULT_CURRENCY`, `SUPPORTED_CURRENCIES` | Pricing |
| `ANALYZE` | Set `true` to emit a bundle report |

> **`NEXT_PUBLIC_` variables are embedded in the client bundle and are world-readable.
> Never assign a secret to one.**

### 7.2 Env file precedence — a genuine trap

Next.js loads `.env.local` **over** `.env`. The Prisma CLI reads **only** `.env`.

A placeholder `DATABASE_URL` in `.env.local` therefore lets `prisma db push` succeed
against the real database while the running application receives the placeholder. Keep
`DATABASE_URL` consistent across both files.

### 7.3 npm scripts

| Script | Action |
|---|---|
| `dev` / `build` / `start` | Standard Next.js lifecycle |
| `dev:client` / `dev:admin` | Dev servers on ports 3001 / 3002 |
| `lint` | ESLint |
| `db:generate` / `db:push` / `db:migrate` / `db:deploy` | Prisma schema lifecycle |
| `db:seed` / `db:studio` / `db:reset` | Seed, GUI browser, reset |

---

## 8. Verification Suites

Three re-runnable suites under `scripts/`. Each prints `PASS`/`FAIL` against a stated
expectation, so results are evidence rather than assertion.

| Script | Coverage | Result |
|---|---|---|
| `audit-final.js` | Token forgery, lead persistence, validation, hostile payloads, headers, rate limiting | 18/18 |
| `audit-roles.js` | Anonymous, buyer, supplier, admin flows; quote and payment persistence | 20/20 |
| `audit-excel.js` | Formula injection, oversized files, disguised executables, valid workbooks | 10/10 |

```bash
npm run build          # must exit 0
npx next start -p 3100
node scripts/audit-final.js
node scripts/audit-roles.js
node scripts/audit-excel.js
```

Supporting probes: `audit-probe.js` (row counts), `audit-leads.js`,
`audit-blackbox.js` (unauthenticated probing).

---

## 9. Deployment Requirements

### 9.1 Pre-deployment checklist

- [ ] `JWT_SECRET` — 32+ random chars, unique per environment
- [ ] `DATABASE_URL` — identical in `.env` and `.env.local`
- [ ] Migrate SQLite → Postgres using `prisma/schema-postgres.prisma`
- [ ] Configure SMTP; unconfigured mail degrades silently by design
- [ ] Add live payment credentials, or accept the `503` degradation
- [ ] Set `TRUST_PROXY_HOPS` to match the actual proxy depth
- [ ] Confirm `prisma/dev.db` is not tracked (`git check-ignore prisma/dev.db`)
- [ ] `npm run build` exits 0

### 9.2 Known constraints

| Constraint | Impact | Resolution |
|---|---|---|
| **Rate limiting is in-memory** | Per-process; resets on deploy, not shared across serverless instances. A speed bump, not a control. | Redis or a platform WAF |
| **`fs.writeFileSync` in `/api/admin/bcg`** | Serverless filesystems are ephemeral and effectively read-only. | Blob storage or database |
| **Supplier accounts are a hardcoded array** | Supplier auth does not use the database; supplier products live in process memory and vanish on restart. | Migrate to the `Supplier` model |
| **Order/payment layer is simulated** | No `Order` row is created. Orders and payment references are captured in `AuditLog` so nothing is lost, but this is not working commerce. | Implement against `Order`/`Payment` |
| **SQLite in production** | Single-writer; unsuitable for concurrent load. | Switch to Postgres |

### 9.3 Hosting

**Serverless (Vercel):** zero-config for Next.js, but §9.2 constraints 1–2 apply —
in-memory rate limiting is near-useless across instances and filesystem writes will
not persist. Requires managed Postgres.

**VPS / container:** a single long-lived process makes in-memory rate limiting
meaningful and filesystem writes durable, at the cost of manual TLS, process
supervision, and scaling.

### 9.4 Security note on repository history

`prisma/dev.db` was previously committed. It is now untracked and ignored, but it
**remains in git history**. Removing it requires history rewriting (`git filter-repo`
or BFG). Any customer records or credentials it contained should be treated as
exposed and rotated.

---

## 10. Engineering Conventions

1. **Persist before you promise.** Never return success for unstored data.
2. **Notification is best-effort.** Email failures must not fail requests.
3. **Validate at the boundary.** Zod at every entry point; return field-level errors.
4. **No secret fallbacks.** Fail loudly on missing configuration rather than
   defaulting to a value an attacker can guess.
5. **One middleware.** `src/middleware.ts` only. A root copy is silently ignored.
6. **Route modules export handlers only.** Any other export fails the Next.js 15
   build with an opaque `checkFields<Diff<…>>` error — put helpers in `src/lib`.
7. **Dynamic route `params` is a Promise** in Next.js 15: `const { id } = await params`.
8. **Security controls must be wired up.** This codebase has a history of
   well-written controls that no route imported. An unreferenced control is not a
   control.

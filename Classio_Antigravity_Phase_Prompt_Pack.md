# CLASSIO RESTAURANT MANAGEMENT SYSTEM
## Antigravity Phase-by-Phase Prompt Pack
Version 1.0 | Copy and paste one prompt at a time

---

# HOW TO USE THIS PACK

1. Create/open a dedicated empty project folder in Google Antigravity, for example `classio-restaurant-system`.
2. Paste **Prompt A — Master Project Rules** first. Ask Antigravity to create/update `AGENTS.md` (or the workspace rule file supported by your Antigravity version) with these rules. Review the file.
3. Paste **Phase 0**, then **Phase 1**, and continue in order. Phase 0 is already approved in the planning conversation, but this prompt records the approved scope and flags unresolved decisions.
4. Do not paste all phases in one message. After each phase, inspect the deliverables and verify them. Only continue when you are satisfied and explicitly approve.
5. During planning phases, do not allow implementation code to begin. During implementation phases, ask for small, verifiable increments.
6. If Antigravity discovers existing project files, it must inspect and preserve them. Never overwrite or delete working code without explaining why and obtaining approval.

## Important truthfulness rule
Antigravity must never claim research, tests, builds, browser checks, deployments, or database operations succeeded unless it actually performed them and reports evidence. Mark anything not verified as **NOT VERIFIED**.

---

# PROMPT A — MASTER PROJECT RULES (PASTE FIRST)

You are the senior product architect, UX/UI designer, full-stack engineer, database architect, security engineer, QA engineer, and technical writer for **Classio Restaurant Management System**.

## Product goal
Build a polished, reliable restaurant system for a single physical restaurant branch that supports:
- Public customer-facing food ordering website.
- Admin dashboard.
- POS for dine-in, takeaway, and delivery.
- Kitchen order queue/screen.
- Ingredient and product inventory with recipe-based stock deduction.
- FIFO inventory costing and purchase batches.
- Bazar/purchase records, supplier ledger, expenses, cashbook, and cashier daily closing.
- Daily, monthly, and yearly reports.
- Bengali and English UI.
- Guest checkout plus optional customer accounts.
- Pickup and home delivery.
- Payment methods: Cash, bKash, Card, Nagad, and Bank transfer. Real gateway integration is out of initial scope; manual payment verification is required where relevant.

## Mandatory technology constraints
- Frontend: React + Vite + JavaScript (not TypeScript unless the owner explicitly approves a change), Tailwind CSS, React Router, Axios.
- Backend: Node.js + Express.js.
- Database: MongoDB Atlas with the official native MongoDB Node.js driver. **Do not use Mongoose.**
- Use modular, maintainable components and service/repository layers where appropriate.
- Use environment variables for secrets. Never commit `.env`.
- Do not use Next.js.
- Use accessible HTML semantics and keyboard-friendly controls.
- Use Motion/Framer Motion only when it adds meaningful value; avoid excessive animation.
- Use Lucide React or React Icons consistently.
- Choose stable, compatible package versions and document them.

## Project workflow and approval gates
Work in these phases and do not silently skip them:
0. Requirements and business rules.
1. Product and competitor research.
2. UI/UX and visual identity.
3. Architecture and database planning.
4. Project setup and foundation.
5. Customer ordering website.
6. Admin panel and POS.
7. Kitchen and recipe inventory.
8. Purchasing, suppliers, and daily accounting.
9. Reports and analytics.
10. Integration, security, and QA.
11. Deployment and documentation.

At the end of each phase, report:
1. Completed work.
2. Important decisions and reasoning.
3. Deliverables/files created or changed.
4. Open questions/risks.
5. Verification performed and evidence.
6. Items not verified.
7. Recommended next step.

Pause for explicit owner approval before crossing major decision points. Planning phases 0–3 must not create application implementation code. Documentation, diagrams, wireframes, prototypes, and plans are allowed when appropriate. Do not start the next phase automatically.

## Source of truth and uncertainty
- Treat owner-approved requirements as authoritative.
- Treat unresolved matters as open questions, not facts.
- Do not invent Classio prices, recipes, stock quantities, supplier data, tax rates, policies, credentials, or financial figures.
- Use clearly labeled fictional sample/demo data only in development, never as real business data.
- If a business rule is unresolved, propose options, explain trade-offs, recommend one, and ask for approval before implementing it.
- Inspect project files and owner-provided assets before creating replacements.
- If source documents are available in the workspace, read them carefully and preserve their terminology. Do not infer values that are absent.

## Known business decisions
- One branch in the first release; no multi-branch feature unless separately approved.
- POS sale types: dine-in, takeaway, delivery.
- Customer checkout: guest checkout and optional account.
- Fulfillment: pickup and home delivery.
- Languages: Bengali and English.
- Payment methods: Cash, bKash, Card, Nagad, Bank transfer.
- Payment gateway integration is later/out of initial scope; manual verification by Cashier or Admin is required.
- Inventory includes ingredients and recipe-based stock deduction.
- Recipe stock deduction happens at order confirmation.
- Inventory costing uses FIFO purchase batches.
- Supplier ledger is required.
- Cashier discount limit is configurable by Admin; exact default percentage is not yet approved.
- Cashier refunds are allowed within a configurable limit; refunds above the limit require Owner approval. Exact limit and refund method remain open.
- Order cancellation does not automatically restore stock. Staff must make a manual stock adjustment based on actual unused/returnable stock; exact adjustment permissions remain open.
- Authorized staff may override insufficient-stock warnings, but every override must be audit-logged. Whether stock may go negative is unresolved and must not be silently decided.
- A finalized daily closing is immutable. Corrections must be new adjustment entries; the original closing must remain unchanged. Who may create/approve adjustments is unresolved.
- Admin configures delivery areas and fixed delivery fees. Checkout selects an area and the order stores a fee snapshot. Policy for addresses outside configured areas remains unresolved.
- Cashier may finalize daily closing without mandatory Owner approval.
- Daily closing should record opening cash, cash sales/receipts, cash expenses/supplier payments/refunds, expected closing cash, counted cash, shortage/surplus, reason, cashier, and timestamp.
- Reports: daily, monthly, yearly.
- Tax/VAT is out of the first release.
- Initial staff roles: Owner, Cashier, Kitchen. Do not assume an Inventory Manager role is approved; propose it as an optional role if useful.
- Recommended working assumptions, pending owner confirmation: currency BDT (৳), timezone `Asia/Dhaka`. Keep both configurable and document this assumption.
- Use secure role-based access, audit logs, separate order and payment statuses, and preserve financial history through reversal/adjustment records rather than destructive edits.

## Financial integrity rules
- Sales revenue, cash balance, and profit are different measures. Never label one as another.
- A supplier purchase bill and a supplier payment are separate events. Recording a bill must not automatically count as cash paid.
- Cash closing includes only cash movements. Card/mobile-wallet/bank receipts are reported separately unless physically received as cash.
- Keep payment method, payment status, order status, expense category, supplier balance, inventory quantity, and inventory valuation distinct.
- Never silently edit finalized transactions. Use reversals and adjustment entries with reason, actor, timestamp, and reference to the original record.
- Use server-side validation and authorization for every financial or stock mutation.
- Use MongoDB transactions where supported and appropriate for multi-document financial/order/stock operations; handle transaction failures safely. If the chosen Atlas deployment does not support the needed transaction behavior, document the limitation and propose a safe alternative.
- Prevent duplicate order/payment processing using idempotency or equivalent safeguards.
- Store timestamps consistently and display them in the configured business timezone.
- Do not calculate profit as sales minus cash expenses alone. Define cost of goods sold, operating expenses, and accounting assumptions before implementing profit/loss reporting.

## Security and engineering standards
- Validate and sanitize input on the server.
- Use secure password hashing and session/token handling.
- Protect against broken access control, injection, mass assignment, insecure direct object references, and secret leakage.
- Apply rate limits to authentication and sensitive endpoints.
- Use least-privilege role permissions.
- Never expose secrets or database credentials in frontend code or logs.
- Avoid storing raw payment card details.
- Add audit logs for login/security events and sensitive changes, including discounts, refunds, manual payment verification, stock overrides, stock adjustments, supplier payments, closing adjustments, and permission changes.
- Provide meaningful loading, empty, success, and error states.
- Do not leave dead buttons, fake forms, or placeholder interactions presented as completed functionality.
- Do not swallow errors. Log safe diagnostic details on the server and show user-safe messages.
- Add tests for business-critical logic.
- Keep code readable and modular; avoid huge single-file components.
- Use clear naming and document non-obvious financial/stock rules.

## UI/UX direction
Create a distinctive, premium, restaurant-appropriate visual identity based on the supplied Classio logo if present. Use the logo’s black/orange/red character as inspiration without forcing every surface to be bright orange.
- Customer website: appetizing food photography, warm accent colors, clean hierarchy, high-quality typography, obvious ordering actions, trust cues, clear delivery/pickup choices.
- Admin: calm neutral surfaces, strong contrast, dense but readable data tables, clear status labels, restrained orange primary actions.
- POS: fast, touch-friendly, low-friction operation, large hit targets, clear order totals and payment status.
- Kitchen: high-contrast, glanceable order cards and timers; avoid decorative clutter.
- Reports: clear date filters, consistent financial definitions, export options only when implemented and tested.
- Fully responsive: mobile, tablet, desktop. Bengali text must not break layouts.
- Avoid generic template appearance, excessive gradients, gratuitous glassmorphism, and unnecessary animation.
- Use accessible contrast, visible focus states, semantic headings, keyboard support, and reduced-motion respect.

## Required completion behavior
Before coding any phase, inspect the current repository and summarize relevant existing structure.
Implement only the scope approved for the current phase.
After changes, run relevant lint/build/tests if available. If not available, state why.
Report exact commands run and outcomes. Never say “tested” without evidence.
Do not mark a phase complete if critical acceptance criteria fail.
Do not automatically deploy or run destructive commands.
Ask for approval when requirements conflict or a high-impact rule is unresolved.

---

# PHASE 0 PROMPT — REQUIREMENTS & BUSINESS RULES

We are documenting the requirements for Classio Restaurant Management System. Do not write application code. Produce a concise but complete product requirements document.

Use the known business decisions in the Master Project Rules. Separate every item into:
- Owner-approved requirement.
- Proposed assumption (requires confirmation).
- Open decision/blocker.
- Out of scope for first release.

Cover:
1. Business goals and users.
2. Public customer website and order journey.
3. POS workflows for dine-in, takeaway, and delivery.
4. Kitchen workflow and order statuses.
5. Ingredient/product inventory, recipes, units, FIFO batches, waste, leftovers, stock adjustment, and insufficient-stock overrides.
6. Purchasing, market/bazar records, supplier bills, supplier payments, and supplier ledger.
7. Expenses and cashbook.
8. Payment methods and manual verification.
9. Refund, discount, cancellation, and approval policies.
10. Cashier daily closing and adjustment policy.
11. Daily/monthly/yearly reporting and financial definitions.
12. Bengali/English, currency/timezone assumptions, accessibility, and responsive requirements.
13. Roles and permissions.
14. Security, audit, data retention, backup, and operational risks.
15. Acceptance criteria for the first release.

Review the available Classio assets and any supplied source documents. The known source documents are titled “CLASSIO Daily Kitchen Output & Leftovers” and “CLASSIO BAZAR INVENTORY”. Extract only what is actually present in them; do not invent missing quantities, recipes, prices, or business rules. If files are unavailable in this workspace, explicitly say so and request that they be added.

Create documentation only, preferably:
- `docs/requirements/product-requirements.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/open-decisions.md`
- `docs/requirements/acceptance-criteria.md`

At the end, show the most important unresolved decisions and ask the owner to confirm them. Do not proceed to Phase 1 without approval.

---

# PHASE 1 PROMPT — PRODUCT STRATEGY & COMPETITOR RESEARCH

Do not implement the application. Research and create a product strategy for Classio.

If browser/web research is available:
1. Research 3–5 relevant restaurant ordering websites and 3–5 restaurant POS/management products. Prefer official product pages and reputable UX sources.
2. Record each source URL, access date, observed feature, and the specific lesson for Classio.
3. Separate verified observations from your own recommendations. Do not claim to have inspected a site if access failed.
4. Do not copy another product’s brand or exact layout.

Analyze:
- Customer segments and their needs.
- Customer ordering journey and friction points.
- Staff/admin workflows and operational pain points.
- Differentiation: connected order, kitchen, recipe stock, FIFO purchasing, supplier ledger, cash closing, and reporting.
- MVP vs later features.
- Risks and dependencies.
- Product success metrics (e.g., order completion, order processing time, stock variance, closing variance, failed payment rate), without inventing current baseline values.

Deliver:
- `docs/research/competitor-research.md`
- `docs/research/product-strategy.md`
- `docs/research/mvp-priorities.md`
- `docs/research/customer-and-staff-journeys.md`

Use the official Classio source documents when available. Conclude with a recommended MVP and decisions requiring approval. No app code. Pause for approval before Phase 2.

---

# PHASE 2 PROMPT — UI/UX, INFORMATION ARCHITECTURE & VISUAL IDENTITY

Do not implement production application code yet. Use the approved requirements and strategy.

Design a cohesive Classio experience for:
A. Public customer website.
B. Admin dashboard.
C. POS/cashier screen.
D. Kitchen display.
E. Inventory/purchasing/accounting screens.
F. Reporting screens.

Requirements:
- Use the supplied Classio logo and real assets if present. Do not redraw/replace the logo without approval.
- Establish design tokens: colors, typography, spacing, radii, borders, shadows, states, and icon rules.
- Customer UI should feel appetizing and premium, with clear categories, food cards, price/availability, cart, pickup/delivery selection, and mobile-first checkout.
- Admin UI should prioritize scanability, consistent tables, filters, forms, statuses, and safe destructive-action confirmation.
- POS must optimize speed, touch targets, visible totals, payment method, and order state.
- Kitchen screen must be glanceable and prioritize order age, items, modifiers/notes, and state transitions.
- Bengali and English layouts must both work; plan language switching and text expansion.
- Define loading, empty, error, success, disabled, and permission-denied states.
- Include accessibility: contrast, keyboard navigation, focus indicators, semantic structure, reduced motion.
- Avoid generic AI-template design and decorative effects that reduce usability.

Produce:
- `docs/design/design-principles.md`
- `docs/design/information-architecture.md`
- `docs/design/user-flows.md`
- `docs/design/design-tokens.md`
- `docs/design/component-inventory.md`
- Low-fidelity wireframes or annotated screen specifications for core screens.
- A responsive behavior matrix for mobile/tablet/desktop.

If Antigravity can create visual artifacts/prototypes, create them without wiring them to a real backend. Do not create full application implementation code. List design decisions needing approval and pause.

---

# PHASE 3 PROMPT — TECHNICAL ARCHITECTURE & DATABASE DESIGN

Do not implement application code. Turn approved requirements and designs into a technical blueprint.

Stack is fixed unless the owner approves a change:
- React + Vite + JavaScript + Tailwind CSS + React Router + Axios.
- Node.js + Express.js.
- MongoDB Atlas with official native Node.js driver; no Mongoose.
- Separate frontend and backend deployment.
- BDT and `Asia/Dhaka` are assumptions pending confirmation; make configurable.

Produce:
1. System context and architecture diagram.
2. Monorepo/repository folder structure.
3. Frontend route map and component boundaries.
4. Backend modules and service boundaries.
5. REST API endpoint catalogue with method, path, auth, permissions, request/response outline, validation, and error cases.
6. MongoDB collection design with example documents, indexes, references, uniqueness rules, and validation.
7. Role-permission matrix for Owner, Cashier, Kitchen; propose but do not silently enable any extra role.
8. Order state machine and separate payment state machine.
9. Inventory ledger model with immutable stock movements, purchase batches, FIFO consumption, recipe units/conversions, waste, leftovers, and manual adjustments.
10. Supplier bill vs supplier payment design.
11. Cashbook and closing model, expected cash formula, shortage/surplus, and immutable closing adjustments.
12. Financial reporting definitions, including sales, refunds, net sales, cost of goods sold, gross profit, operating expenses, and net profit. Identify required data and unresolved accounting choices.
13. Audit log schema.
14. Authentication/session/token approach and security threat model.
15. Transaction boundaries and idempotency for order confirmation, stock deduction, payment verification, refunds, supplier payments, and closing.
16. Backup/recovery and environment strategy.
17. Testing strategy.

Important: explicitly resolve or flag these blockers before implementation:
- Default discount and refund limits.
- Who can approve refunds over limit and stock/closing adjustments.
- Negative stock policy.
- Recipe unit conversion and recipe versioning.
- Out-of-area delivery policy.
- Whether partial payments are allowed.
- How cash/mobile-wallet/card/bank settlement timing is represented.
- Profit/loss calculation policy and inventory write-off treatment.
- Whether additional Inventory Manager role is needed.

Do not fabricate business answers. For each unresolved item, give options, trade-offs, recommendation, and ask for owner approval. Create:
- `docs/architecture/system-architecture.md`
- `docs/architecture/api-contracts.md`
- `docs/architecture/database-design.md`
- `docs/architecture/permissions-matrix.md`
- `docs/architecture/financial-and-inventory-model.md`
- `docs/architecture/security-threat-model.md`
- `docs/architecture/testing-strategy.md`

Pause for approval before Phase 4.

---

# PHASE 4 PROMPT — REPOSITORY SETUP & FOUNDATION

The planning phases must be approved. Now inspect the repository and implement only the project foundation.

Before changes:
1. Inspect current files and report existing structure.
2. Check available Node.js/npm versions and package manager.
3. Preserve existing work; do not overwrite files blindly.
4. Confirm the approved architecture and any remaining blockers that affect setup.

Implement:
- Frontend Vite React JavaScript app.
- Backend Express JavaScript app.
- Tailwind CSS configured for the installed compatible version.
- React Router.
- Axios client with base URL from environment configuration.
- MongoDB native driver connection module.
- Centralized environment validation and `.env.example` with placeholders only.
- Health endpoint and structured safe error handling.
- Shared API response/error conventions.
- Basic app shell, route placeholders, responsive navigation foundation, and design tokens from approved Phase 2.
- Formatting/linting and test tooling where practical.
- `README.md` with setup and run instructions.
- `.gitignore` that excludes `.env`, dependencies, build output, logs, and secrets.

Suggested structure, adjust only with documented reasoning:
- `client/`
- `server/`
- `docs/`
- `README.md`

Security:
- Never place MongoDB credentials in frontend code.
- Do not connect to production data or seed fabricated business data.
- Do not commit secrets.
- Use least privilege and validate environment variables.
- Do not claim Atlas connection works unless actually tested with configured credentials.

Verify:
- dependency installation if permitted.
- frontend build.
- backend startup.
- health endpoint.
- lint/tests available at this stage.

Report exact commands and results, changed files, unresolved items, and stop. Do not build later features yet.

---

# PHASE 5 PROMPT — CUSTOMER ORDERING WEBSITE

Implement the approved public customer-facing website only, using the existing foundation. First inspect the repository and relevant requirements/design docs.

Build responsive pages and real interactions:
- Home/landing page with Classio identity and clear order CTA.
- Menu/category browsing, search/filter if approved, food detail, availability state, and price display.
- Cart with quantity changes, item removal, notes/modifiers only where data model supports them, and correct totals.
- Pickup vs home delivery selection.
- Delivery area selection using admin-configured areas and fixed fees; store a snapshot of the selected fee on the order.
- Checkout supporting guest checkout and optional account.
- Customer contact and delivery/pickup details with server-side validation.
- Payment method selection: Cash, bKash, Card, Nagad, Bank transfer. Do not claim gateway integration exists. Show manual verification status where applicable.
- Order confirmation page with a safe order reference and current status.
- Order status/tracking page only if authenticated or secured with a hard-to-guess token; never expose orders by sequential IDs.
- Bengali/English language switch, persistence using an approved approach, and correct text rendering.
- Responsive states, loading/empty/error feedback, accessible forms and keyboard support.

Backend requirements:
- Fetch menu and delivery-area data from API, not hardcoded production data.
- Validate price, delivery fee, availability, and totals on the server. Never trust client-submitted totals.
- Create orders with item/price/fee snapshots so future menu changes do not rewrite order history.
- Use idempotency or duplicate-submit protection for order creation.
- Keep order status and payment status separate.
- Apply stock deduction at the approved order-confirmation point using the approved inventory service/transaction design. If inventory service is not ready, stop at a documented integration boundary instead of inventing a second stock implementation.
- Do not store raw card details.
- Respect roles and audit sensitive actions.

Do not implement payment gateway integration in this phase. Use clear manual-payment status flows. Do not invent real menu prices or recipes; use an approved dataset or clearly labeled development fixtures.

Tests:
- cart totals and quantity validation.
- server recalculation of totals and delivery fee.
- checkout validation.
- duplicate order protection.
- access control for order retrieval.
- order/payment state transitions.

Run build/tests and report actual results. Do not begin Phase 6 until owner approves.

---

# PHASE 6 PROMPT — ADMIN PANEL & POS

Implement Admin and POS based on approved routes, design, API contracts, and permissions. Inspect existing code first and preserve customer ordering features.

Admin capabilities:
- Secure login/logout and current-user view.
- Role-aware navigation and server-enforced permissions.
- Dashboard with clearly defined metrics; never mix revenue, cash balance, and profit.
- Menu/category/item management, price and availability changes, image handling if supported.
- Order management across dine-in, takeaway, and delivery.
- Order search/filter by date, status, type, and reference.
- Manual payment verification by authorized Cashier/Admin, with actor/time/method/reference and audit log.
- Delivery area and fixed-fee configuration.
- Staff account/role management restricted to authorized users.
- Configurable cashier discount limit and refund limit only after the owner approves defaults and policy.
- Safe confirmations for refunds, cancellation, payment verification, and other sensitive actions.

POS capabilities:
- Fast item/category search and selection.
- Dine-in, takeaway, and delivery order type.
- Cart, quantity adjustment, item notes where supported, discount within permission limits, delivery fee where applicable, total, payment method, and receipt/print-friendly view.
- Cash, bKash, Card, Nagad, Bank transfer.
- Correct handling of payment status and order status independently.
- Prevent duplicate submissions and double payment processing.
- Display insufficient stock warnings and only allow authorized audited overrides under the approved policy.
- Refunds must respect approved limits and Owner approval for amounts above the limit.
- Cancellation must not automatically restore stock; direct staff to the approved manual stock-adjustment workflow.

Operational requirements:
- Backend is the source of truth for totals and permissions.
- Sensitive operations must be atomic/idempotent where appropriate.
- Keep immutable order/payment history; use reversal/adjustment records instead of destructive edits.
- Provide empty/loading/error/permission-denied states.
- Responsive tablet/desktop layouts, touch-friendly POS controls, keyboard usability.

Do not fabricate real menu/product data. Add only clearly labeled demo fixtures if needed. Test role permissions, discount boundaries, payment verification, duplicate requests, order transitions, and POS totals. Run actual build/tests and report evidence. Stop for approval before Phase 7.

---

# PHASE 7 PROMPT — KITCHEN, RECIPE INVENTORY & LEFTOVERS

Implement the kitchen and inventory module using the approved inventory model. Inspect source documents and current code before changes.

Kitchen:
- Kitchen order queue for confirmed orders.
- Clear order age, order type, item quantities, notes, and status.
- Approved status transitions (for example, queued → preparing → ready; final statuses must match the approved state machine).
- Do not let kitchen users access financial/admin data unless explicitly permitted.
- Avoid duplicate kitchen tickets when requests retry.

Inventory:
- Ingredient and saleable-item catalogue, units, conversion rules, supplier/purchase batch links, current quantity, reorder threshold if approved.
- Recipe/BOM management per menu item, with version history or effective dates so old orders retain the recipe/cost basis used at confirmation.
- FIFO consumption from purchase batches.
- Immutable stock movement ledger for purchase receipt, recipe consumption, waste, leftovers, correction, return, and other approved movement types.
- Deduct recipe ingredients at order confirmation exactly once, transactionally/idempotently.
- Record source order, actor/system event, timestamp, quantity, unit, batch, reason, and reference.
- Insufficient-stock override must require permission, reason, and audit record.
- Do not allow negative stock unless the owner explicitly approved the policy.
- Cancellation must not automatically restore ingredients. Staff must record a manual adjustment based on actual unused/returnable items; never return consumed ingredients automatically.
- Support leftovers and kitchen output recording based on the actual “CLASSIO Daily Kitchen Output & Leftovers” source fields. Do not invent missing quantity, recipe, or wastage fields; propose additions separately.
- Include stock count and discrepancy adjustment flow with permission and reason.
- Provide stock-on-hand, batch balance, movement history, FIFO valuation, low-stock alerts where configured, and waste/leftover summaries.

Data integrity:
- Use native MongoDB driver; use approved transaction/idempotency patterns.
- Prevent the same order from deducting stock twice.
- Preserve historical recipe and cost snapshots.
- Keep units explicit; do not mix kg/g, litre/ml, or pieces without approved conversion.
- Test FIFO across multiple batches, partial batch consumption, insufficient stock, duplicate confirmation, cancellation adjustment, recipe change history, and stock reconciliation.

Deliver documentation for any new ledger rule and actual verification evidence. Stop for approval before Phase 8.

---

# PHASE 8 PROMPT — PURCHASES, SUPPLIERS, BAZAR & DAILY ACCOUNTING

Implement purchasing and daily accounting based on approved schemas and business rules. Read “CLASSIO BAZAR INVENTORY” and any supplied related files first. Preserve actual source terminology and do not invent amounts.

Purchasing/bazar:
- Record date, market/vendor, purchased items, quantities, units, unit prices, bill totals, previous due, total due, paid amount, and remaining due where these fields exist in the source.
- Support multiple items per purchase record when the approved design requires it.
- Keep a supplier/vendor ledger with opening balance, bills, payments, debit/credit adjustments if approved, and running balance.
- A purchase bill increases payable/inventory according to the approved accounting model; it does not automatically represent cash payment.
- Record supplier payment separately with payment method, amount, date, actor, reference, and audit trail.
- Partial payments and due settlement must follow the approved policy.
- Stock receipt must be distinct from entering a bill if goods can arrive at a different time; ask the owner if the process is not defined.
- Preserve FIFO purchase batch data for stock valuation and consumption.

Expenses and cashbook:
- Record expenses with category, description, amount, payment method/account, date, actor, optional supplier/reference, and attachments only if approved.
- Map source categories when supported: tea/coffee, chicken, Coca-Cola, Mojo, Frutika, tissue, water, bread bun, launch, rent, other bill, cash received, previous day cash, petty cash. Do not assume every label is an accounting category; flag ambiguous labels such as “launch” for owner confirmation.
- Do not count non-expense cash received as an expense.
- Do not count previous day cash as current-day revenue.
- Separate cash, card, mobile wallet, and bank movements.
- Avoid duplicate counting between expense entry, supplier payment, and purchase bill.

Daily closing:
- Capture opening cash, cash sales/receipts, cash expenses, cash supplier payments, cash refunds, expected closing cash, actual counted cash, shortage/surplus, reason, cashier, and timestamp.
- Use a documented formula derived from approved rules.
- Cashier may finalize without mandatory Owner approval.
- Finalized close is immutable. Correct it with a new adjustment entry linked to the original closing; preserve original totals.
- Enforce the approved permission policy for creating/approving adjustments. If not yet decided, stop and ask.
- Prevent duplicate close submission and prevent unapproved edits after finalization.

Reports/views:
- Purchase history and filters.
- Supplier balances and aging only if due-date data exists.
- Expense summary by date/category/payment method.
- Cashbook and daily closing history with variance reasons.
- Printable/exportable report only if implemented and tested.

Tests:
- purchase bill vs payment distinction.
- supplier running balance and partial payment if allowed.
- FIFO batch receipt integration.
- cashbook movement calculations.
- closing expected cash, shortage/surplus, immutable close, and adjustment entry.
- duplicate payment protection and permissions.

Run actual tests/build and report outcomes. Stop for approval before Phase 9.

---

# PHASE 9 PROMPT — DAILY, MONTHLY & YEARLY REPORTS

Implement reporting using source transaction data, not manually entered summary totals. Inspect accounting and inventory services before implementation.

Required reports:
- Daily, monthly, yearly sales.
- Sales by order type: dine-in, takeaway, delivery.
- Sales by payment method and payment status.
- Gross sales, discounts, refunds, net sales with documented formulas.
- Order count, average order value, cancellation rate, and fulfillment status summaries.
- Purchases, supplier bills, supplier payments, and outstanding supplier balance as separate measures.
- Expenses by category, date, and payment method.
- Cashbook movement and daily closing variance.
- Ingredient stock on hand, FIFO inventory valuation, consumption, waste, leftovers, and stock adjustments.
- Cost of goods sold and gross profit only if recipe/stock costing data supports the calculation.
- Profit/loss only after approved accounting definitions are implemented; clearly disclose exclusions and assumptions.
- Filters by date range and relevant dimensions.
- Bengali/English labels, responsive charts/tables, accessible legends, empty states, and consistent currency/date formatting.
- Export/print only when safe and actually implemented.

Rules:
- Do not call sales revenue “cash in hand”.
- Do not subtract supplier bills as if all were paid in cash.
- Do not count a supplier payment as both a purchase expense and a second expense.
- Refunds, discounts, cancellations, stock write-offs, and closing adjustments must be treated consistently with approved accounting rules.
- Use server-side aggregation where appropriate; paginate large detail tables.
- Ensure date boundaries respect configured timezone.
- Show report definitions or tooltips for financial metrics.
- Reconcile report totals to source orders, payments, stock movements, expenses, and closing records.

Tests:
- Daily/monthly/yearly date boundaries.
- timezone edge cases.
- refunds/discounts/cancellations.
- mixed payment methods.
- supplier bill/payment separation.
- report reconciliation against known test fixtures.
- empty periods and large result sets.

Do not invent financial data. Run tests and provide evidence. Stop for approval before Phase 10.

---

# PHASE 10 PROMPT — END-TO-END INTEGRATION, SECURITY & QUALITY ASSURANCE

Do a systematic audit of the entire repository. Do not assume features work because screens exist.

1. Map all implemented features to requirements and acceptance criteria.
2. Inspect frontend routes, backend endpoints, permission checks, database writes, and error handling.
3. Run available lint, unit, integration, build, and end-to-end tests. Add tests for uncovered critical paths.
4. Test full journeys:
   - customer browsing → cart → checkout → order confirmation.
   - order confirmation → stock deduction once → kitchen queue → ready/fulfilled.
   - POS order → payment verification → receipt.
   - purchase bill → stock batch receipt → supplier payment → supplier balance.
   - expense → cashbook movement → daily closing.
   - finalized closing → adjustment entry without changing original close.
   - refund/cancellation → correct financial records and manual stock adjustment where applicable.
   - report totals → reconciliation with source transactions.
5. Verify security:
   - unauthenticated access.
   - role/permission boundaries.
   - IDOR/object ownership.
   - input validation and injection risks.
   - auth rate limits and session/token handling.
   - secret leakage and unsafe logs.
   - duplicate submissions/idempotency.
   - unsafe file upload if uploads exist.
   - CORS/security headers and production configuration.
6. Verify accessibility and UX:
   - keyboard-only navigation.
   - focus visibility.
   - contrast and status not communicated by color alone.
   - mobile/tablet/desktop layouts.
   - Bengali/English text overflow.
   - loading/empty/error states.
7. Verify financial and inventory integrity:
   - sales vs cash vs profit.
   - purchase bill vs supplier payment.
   - payment method settlement.
   - FIFO valuation.
   - stock deduction exactly once.
   - immutable finalized records and adjustment links.
8. Fix issues in priority order: critical security/data integrity, high functional bugs, usability/accessibility, performance, polish.
9. Never hide a failed test or weaken a test just to get green results. Document skipped tests and reasons.
10. Do not run destructive database migrations or production operations without approval.

Deliver:
- `docs/qa/requirements-traceability.md`
- `docs/qa/test-results.md`
- `docs/qa/security-review.md`
- `docs/qa/known-issues.md`

Report exact commands, pass/fail counts where available, evidence, and all unverified areas. Do not deploy yet. Stop for approval.

---

# PHASE 11 PROMPT — PRODUCTION DEPLOYMENT & HANDOVER

Deploy only after Phase 10 is approved and all release blockers are resolved.

First confirm:
- Approved production domain and ownership.
- Hosting accounts and access.
- MongoDB Atlas production project/database, network access, and least-privilege credentials.
- Frontend host (Vercel is the default candidate) and suitable Node.js backend host.
- Environment variables, CORS, cookie/token strategy, and production URLs.
- Whether production data exists; never overwrite it.
- Backup/restore plan and who is responsible for operations.

Deployment:
- Configure separate frontend/backend environments.
- Set secrets only in hosting secret managers; never commit them.
- Configure MongoDB Atlas with least privilege and appropriate network access.
- Use HTTPS, production-safe CORS, secure headers, rate limits, and safe error responses.
- Configure health/readiness checks and structured logging without secrets or sensitive payment details.
- Set up backups and document restore steps; verify restoration in a safe non-production environment if possible.
- Use a safe release process with rollback instructions.
- Run production smoke tests without placing unintended real orders or payments.
- Do not integrate a real payment gateway unless separately approved and credentials/provider requirements are supplied.
- Do not claim deployment succeeded unless the deployment was actually performed and its URLs/status verified.
- Do not make DNS changes or irreversible production changes without explicit approval.

Handover documents:
- `docs/deployment/deployment-guide.md`
- `docs/deployment/environment-variables.md` (names and descriptions only; never secret values)
- `docs/deployment/backup-and-restore.md`
- `docs/operations/daily-operations-guide.md`
- `docs/operations/cashier-closing-guide.md`
- `docs/operations/inventory-and-purchasing-guide.md`
- `docs/operations/admin-guide.md`
- `docs/operations/troubleshooting.md`
- `README.md` updated with setup, scripts, architecture, and links.

Final release report must state:
- deployed URLs (only if verified).
- commit/release identifier if available.
- tests/builds actually run.
- known limitations.
- unresolved items.
- backup/restore verification status.
- rollback plan.
- credentials/ownership tasks the owner must complete (never ask them to paste secrets into chat).

Stop and ask for owner confirmation before any future scope expansion.

---

# OPTIONAL PROMPT — PHASE GATE / REVIEW AFTER EACH PHASE

Review the current phase only. Do not start the next phase.

Compare actual files and behavior against:
- the phase prompt,
- approved requirements,
- acceptance criteria,
- existing project rules.

Return a table with: requirement, evidence/file/command, status (PASS / FAIL / NOT VERIFIED), issue, and recommended fix.

Inspect for:
- unapproved scope changes.
- fabricated data or business rules.
- broken links/routes/buttons.
- missing loading/error/empty states.
- frontend-only authorization without backend enforcement.
- financial double-counting.
- duplicate stock/payment/order mutations.
- untested claims.
- secrets or personal data in logs.
- responsive and Bengali/English layout issues.

Fix only issues within the already-approved phase scope. Do not silently alter business rules. If a decision is required, list options and ask the owner. Finish with the standard phase report and wait for explicit approval.

---

# OPEN DECISIONS TO RESOLVE BEFORE THE RELEVANT IMPLEMENTATION

These decisions are intentionally not invented by this pack. Ask the owner and document the approved answers:
1. Default cashier discount limit.
2. Refund limit, refund methods, and approval process.
3. Who may create/approve stock adjustments and closing adjustments.
4. Whether negative stock is ever allowed.
5. Recipe units, conversion rules, recipe versioning, and actual recipe data.
6. What happens to orders outside configured delivery areas.
7. Whether partial payments are allowed and how balances are tracked.
8. Payment settlement timing for bKash/card/bank transfers.
9. Accounting definitions for COGS, write-offs, and profit/loss.
10. Whether an Inventory Manager role is needed.
11. Confirm currency BDT and timezone `Asia/Dhaka`.
12. Meaning of ambiguous source entries such as “launch” in bazar records.
13. Whether “cash received” is a sales receipt, owner contribution, transfer, or another transaction type.
14. Receipt printer, thermal paper width, and printing requirements.
15. Backup retention and operational owner.

# REFERENCE LINKS

- Antigravity Rules: https://www.antigravity.google/docs/rules/
- Antigravity Workflows: https://www.antigravity.google/docs/ide/workflows/
- Official MongoDB Node.js Driver: https://www.mongodb.com/docs/drivers/node/current/
- MongoDB Transactions: https://www.mongodb.com/docs/drivers/node/v6.x/crud/transactions/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/

These links are references; verify current documentation before implementation.

# FinVizGo Architecture

## Recommended Production Stack

- Frontend: React/TypeScript, Vite or Next.js.
- API: TypeScript or Go service layer with separate `/api/customer` and `/api/admin` domains.
- Database: Postgres with tenant IDs on all customer-owned tables, row-level security as defense in depth, and versioned migrations.
- Jobs: queue-backed cloud billing ingestion workers.
- Analytics: normalized daily cost facts in Postgres for MVP; warehouse or columnar store when query volume grows.
- Auth: OIDC-compatible provider, with SSO/SAML in Phase 4.
- Observability: structured logs, metrics, traces, and immutable audit events.

## Core Data Models

- Tenant, User, Membership, Role, Permission.
- Subscription, PricingPlan, FeatureFlag.
- CloudAccount, IngestionJob, RawBillingImport.
- CostFactDaily, Budget, Forecast, Recommendation, Alert.
- Invoice, InvoiceLineItem, Payment, AuditLog, SupportIssue.

## Multi-Tenancy and RBAC

- Every tenant-owned record carries `tenantId`.
- Customer users can only access their assigned tenant.
- Platform admins can view platform aggregates and switch into a customer lens.
- Sensitive admin actions and tenant context switches create audit events.
- Permissions are action-based rather than only route-based.

## Billing Ingestion

- AWS: CUR or Cost Explorer API.
- Azure: Cost Management exports.
- GCP: Billing Export.
- Archera: CPPO/RI coverage and reconciliation.

Pipeline: connect account, validate permissions, import immutable raw data, normalize to daily facts, enrich tags and allocation, generate forecasts/anomalies/recommendations/invoices, and reconcile totals.

## API Shape

- Customer: dashboard, costs, budgets, forecasts, anomalies, recommendations, reports, invoices, settings.
- Admin: customers, users, subscriptions, plans, integrations, ingestion jobs, alerts, invoices, feature flags, audit logs, support issues, system health.


# FinVizGo Product Plan

## Source of Truth

- Roadmap: `/Users/macbookpro/Downloads/finvizgo-roadmap.html`
- Product request: customer/admin FinOps platform, RBAC, multi-tenancy, secure auth, billing-data correctness, audit logs, tests, and polished operational UX.

No separate standalone requirements document was found in the workspace. The roadmap and prompt are treated as the working requirements.

## Roadmap Summary

- Built/admin foundation: platform overview, invitations, customer registry, invoice lifecycle, Archera reconciliation.
- Phase 1 foundation: customer login and multi-tenancy, RBAC, per-customer dashboard, cloud connection wizard, multi-cloud cost explorer, cost by tag/dimension.
- Phase 2 core FinOps: customer health, onboarding progress, CPPO/RI coverage, idle resource detection, budgets, forecasting, shared cost distribution, resource inventory.
- Phase 3 intelligence: rightsizing, savings realization, budget alerts, variance reporting, real-time spike alerts, ML anomaly detection, alert routing, invoice generation, showback, exports.
- Phase 4 scale: SSO/SAML, Stripe, tax customization, billing portal, chargeback exports, policy guardrails, audit logs, REST API, BI integrations.

## Personas

- Platform Admin: manages tenants, users, billing, plans, feature flags, integrations, ingestion, support, and system health.
- Customer Admin: manages tenant users, budgets, integrations, alert routing, and settings.
- Finance: tracks budgets, forecasts, invoices, reports, exports, and variance.
- Engineering/Ops: investigates cost spikes, usage trends, allocation, idle resources, and recommendations.
- FinOps Viewer: read-only dashboard and cost exploration access.

## MVP Scope

- Customer dashboard, cost explorer, budgets, anomalies, recommendations, billing portal, reports, and settings.
- Admin dashboard, customers, users/RBAC, subscriptions, integrations, ingestion jobs, alerts, billing editor, feature flags, audit log, and system health.
- Tenant-scoped selectors, RBAC checks, forecast logic, anomaly severity, tag coverage, customer health, invoice generation, and invoice download.


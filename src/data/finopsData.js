export const roles = {
  platform_admin: "Platform Admin",
  customer_admin: "Customer Admin",
  finance: "Finance",
  finops_viewer: "FinOps Viewer",
};

export const sessions = [
  { id: "platform", name: "Platform Admin", email: "admin@finvizgo.com", role: "platform_admin", tenantId: null },
  { id: "customer-admin", name: "Avery Stone", email: "avery@nova.example", role: "customer_admin", tenantId: "nova" },
  { id: "finance", name: "Priya Shah", email: "priya@nova.example", role: "finance", tenantId: "nova" },
  { id: "viewer", name: "Jon Bell", email: "jon@nova.example", role: "finops_viewer", tenantId: "nova" },
];

export const tenants = [
  { id: "nova", name: "Nova Analytics", segment: "Growth", owner: "Maya Chen", budget: 98000, health: "healthy", plan: "Growth", renewal: "2026-08-01" },
  { id: "orbit", name: "Orbit Retail Group", segment: "Enterprise", owner: "Ibrahim Malik", budget: 185000, health: "watch", plan: "Enterprise", renewal: "2026-10-15" },
  { id: "summit", name: "Summit BioCloud", segment: "Scaleup", owner: "Elena Rossi", budget: 124000, health: "risk", plan: "Growth Trial", renewal: "2026-06-05" },
];

export const costs = [
  { tenantId: "nova", date: "2026-05-01", cloud: "AWS", account: "aws-prod", service: "EC2", region: "us-east-1", team: "Platform", project: "Core API", tag: "platform", cost: 12800, usage: 8900 },
  { tenantId: "nova", date: "2026-05-05", cloud: "AWS", account: "aws-prod", service: "RDS", region: "us-east-1", team: "Platform", project: "Core API", tag: "core-api", cost: 9200, usage: 2200 },
  { tenantId: "nova", date: "2026-05-08", cloud: "GCP", account: "gcp-ml", service: "Vertex AI", region: "us-central1", team: "Data Science", project: "Forecast Lab", tag: "data-science", cost: 17800, usage: 4100 },
  { tenantId: "nova", date: "2026-05-11", cloud: "Azure", account: "azure-bi", service: "Synapse", region: "eastus", team: "Analytics", project: "Board Metrics", tag: "finance", cost: 6100, usage: 1500 },
  { tenantId: "nova", date: "2026-05-15", cloud: "AWS", account: "aws-prod", service: "S3", region: "us-east-1", team: "Platform", project: "Data Lake", tag: "data-lake", cost: 4300, usage: 12800 },
  { tenantId: "nova", date: "2026-05-18", cloud: "GCP", account: "gcp-ml", service: "Compute Engine", region: "us-central1", team: "Data Science", project: "Forecast Lab", tag: "", cost: 9900, usage: 5000 },
  { tenantId: "nova", date: "2026-05-22", cloud: "AWS", account: "aws-prod", service: "NAT Gateway", region: "us-east-1", team: "Shared", project: "Networking", tag: "", cost: 5100, usage: 1700 },
  { tenantId: "nova", date: "2026-05-24", cloud: "AWS", account: "aws-prod", service: "EC2", region: "us-east-1", team: "Platform", project: "Core API", tag: "platform", cost: 15600, usage: 9400 },
  { tenantId: "orbit", date: "2026-05-03", cloud: "AWS", account: "aws-commerce", service: "EC2", region: "us-east-1", team: "Checkout", project: "Storefront", tag: "checkout", cost: 42100, usage: 24100 },
  { tenantId: "orbit", date: "2026-05-12", cloud: "AWS", account: "aws-commerce", service: "CloudFront", region: "global", team: "Growth", project: "Campaigns", tag: "campaigns", cost: 23800, usage: 9100 },
  { tenantId: "summit", date: "2026-05-04", cloud: "GCP", account: "gcp-research", service: "BigQuery", region: "us", team: "Research", project: "Genomics", tag: "genomics", cost: 33600, usage: 18400 },
  { tenantId: "summit", date: "2026-05-19", cloud: "GCP", account: "gcp-research", service: "Cloud Storage", region: "us", team: "Research", project: "Archive", tag: "", cost: 17800, usage: 32100 },
];

export const budgets = [
  { id: "bdg-nova-org", tenantId: "nova", scope: "Organization", owner: "Finance", amount: 98000 },
  { id: "bdg-nova-platform", tenantId: "nova", scope: "Team: Platform", owner: "Platform", amount: 42000 },
  { id: "bdg-nova-ds", tenantId: "nova", scope: "Team: Data Science", owner: "Data Science", amount: 36000 },
  { id: "bdg-orbit-org", tenantId: "orbit", scope: "Organization", owner: "Finance", amount: 185000 },
  { id: "bdg-summit-org", tenantId: "summit", scope: "Organization", owner: "Finance", amount: 124000 },
];

export const recommendations = [
  { id: "rec-nova-1", tenantId: "nova", priority: "P1", type: "CPPO coverage", service: "EC2", account: "aws-prod", owner: "Platform", impact: 18200, confidence: "High", status: "Open" },
  { id: "rec-nova-2", tenantId: "nova", priority: "P1", type: "Idle resource", service: "Elastic IP", account: "aws-prod", owner: "Shared", impact: 2100, confidence: "High", status: "Open" },
  { id: "rec-nova-3", tenantId: "nova", priority: "P2", type: "Rightsizing", service: "Compute Engine", account: "gcp-ml", owner: "Data Science", impact: 7400, confidence: "Medium", status: "Reviewing" },
  { id: "rec-orbit-1", tenantId: "orbit", priority: "P1", type: "RI coverage", service: "EC2", account: "aws-commerce", owner: "Checkout", impact: 38800, confidence: "High", status: "Open" },
];

export const anomalies = [
  { id: "ano-nova-1", tenantId: "nova", service: "Vertex AI", account: "gcp-ml", baseline: 8200, actual: 17800, owner: "Data Science", status: "Open" },
  { id: "ano-nova-2", tenantId: "nova", service: "NAT Gateway", account: "aws-prod", baseline: 2700, actual: 5100, owner: "Shared", status: "Acknowledged" },
  { id: "ano-orbit-1", tenantId: "orbit", service: "CloudFront", account: "aws-commerce", baseline: 11800, actual: 23800, owner: "Growth", status: "Open" },
];

export const integrations = [
  { tenantId: "nova", cloud: "AWS", account: "aws-prod", status: "connected", lastSync: "2026-05-30 08:12", coverage: 73 },
  { tenantId: "nova", cloud: "GCP", account: "gcp-ml", status: "connected", lastSync: "2026-05-30 07:48", coverage: 42 },
  { tenantId: "nova", cloud: "Azure", account: "azure-bi", status: "degraded", lastSync: "2026-05-29 23:40", coverage: 58 },
  { tenantId: "orbit", cloud: "AWS", account: "aws-commerce", status: "connected", lastSync: "2026-05-30 07:05", coverage: 81 },
  { tenantId: "summit", cloud: "GCP", account: "gcp-research", status: "failed", lastSync: "2026-05-28 18:20", coverage: 29 },
];

export const ingestionJobs = [
  { id: "job-001", tenantId: "nova", cloud: "AWS", account: "aws-prod", status: "succeeded", duration: "12m", records: 8421 },
  { id: "job-002", tenantId: "nova", cloud: "Azure", account: "azure-bi", status: "warning", duration: "25m", records: 1820 },
  { id: "job-003", tenantId: "summit", cloud: "GCP", account: "gcp-research", status: "failed", duration: "20m", records: 0 },
  { id: "job-004", tenantId: "orbit", cloud: "AWS", account: "aws-commerce", status: "succeeded", duration: "14m", records: 15642 },
];

export const featureFlags = [
  { name: "ML anomaly detection", status: "beta", tenants: ["Nova Analytics"] },
  { name: "Stripe billing portal", status: "off", tenants: [] },
  { name: "Scheduled showback reports", status: "on", tenants: ["Nova Analytics", "Orbit Retail Group"] },
  { name: "SSO / SAML", status: "beta", tenants: ["Orbit Retail Group"] },
];

export const auditLogs = [
  { actor: "admin@finvizgo.com", tenantId: "nova", action: "tenant.context.entered", target: "Nova Analytics", createdAt: "2026-05-30 08:22" },
  { actor: "avery@nova.example", tenantId: "nova", action: "budget.threshold.updated", target: "Team: Data Science", createdAt: "2026-05-29 16:18" },
  { actor: "system", tenantId: "summit", action: "ingestion.job.failed", target: "gcp-research", createdAt: "2026-05-28 18:20" },
  { actor: "admin@finvizgo.com", tenantId: "orbit", action: "feature_flag.enabled", target: "SSO / SAML", createdAt: "2026-05-27 11:08" },
];

export const supportIssues = [
  { id: "sup-44", tenantId: "orbit", title: "Need SAML metadata reviewed", priority: "P2", status: "Open", owner: "Solutions" },
  { id: "sup-45", tenantId: "nova", title: "Azure tag import mismatch", priority: "P2", status: "Investigating", owner: "Data Ops" },
];

export const systemHealth = [
  { component: "API", status: "operational", latency: "88 ms", errorRate: "0.02%" },
  { component: "Ingestion workers", status: "degraded", latency: "2.4 min queue", errorRate: "1.8%" },
  { component: "Report renderer", status: "operational", latency: "41 sec", errorRate: "0.1%" },
  { component: "Archera reconciliation", status: "operational", latency: "13 min lag", errorRate: "0.0%" },
];

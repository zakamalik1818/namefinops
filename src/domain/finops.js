export const permissionsByRole = {
  platform_admin: ["platform:view", "platform:manage", "tenant:view", "tenant:manage", "invoice:edit"],
  customer_admin: ["tenant:view", "tenant:manage", "invoice:view"],
  finance: ["tenant:view", "invoice:view", "report:export"],
  finops_viewer: ["tenant:view"],
};

export function hasPermission(user, permission) {
  return permissionsByRole[user?.role]?.includes(permission) || false;
}

export function canAccessTenant(user, tenantId) {
  if (!user) return false;
  if (user.role === "platform_admin") return true;
  return user.tenantId === tenantId;
}

export function tenantScope(items, tenantId) {
  return items.filter((item) => item.tenantId === tenantId);
}

export function sumBy(items, key) {
  return items.reduce((total, item) => total + Number(item[key] || 0), 0);
}

export function forecastSpend(costItems, daysElapsed = 24, daysInPeriod = 31) {
  const actual = sumBy(costItems, "cost");
  const dailyRunRate = daysElapsed ? actual / daysElapsed : 0;
  const forecast = dailyRunRate * daysInPeriod;
  return { actual, dailyRunRate, forecast, low: forecast * 0.93, high: forecast * 1.09 };
}

export function groupCosts(costItems, dimension) {
  const groups = new Map();
  for (const item of costItems) {
    const key = item[dimension] || "Untagged";
    groups.set(key, (groups.get(key) || 0) + item.cost);
  }
  return [...groups.entries()].map(([name, cost]) => ({ name, cost })).sort((a, b) => b.cost - a.cost);
}

export function tagCoverage(costItems) {
  const total = sumBy(costItems, "cost");
  const tagged = sumBy(costItems.filter((item) => item.tag), "cost");
  return { tagged, untagged: total - tagged, percent: total ? (tagged / total) * 100 : 0 };
}

export function classifyAnomaly(anomaly) {
  const delta = anomaly.actual - anomaly.baseline;
  const deltaPercent = anomaly.baseline ? (delta / anomaly.baseline) * 100 : 0;
  let severity = "info";
  if (deltaPercent >= 100 || delta >= 10000) severity = "critical";
  else if (deltaPercent >= 50 || delta >= 4000) severity = "warning";
  return { ...anomaly, delta, deltaPercent, severity };
}

export function budgetStatus(budget, costItems) {
  const spent = sumBy(costItems, "cost");
  const forecast = forecastSpend(costItems).forecast;
  const consumed = budget.amount ? (spent / budget.amount) * 100 : 0;
  const forecastConsumed = budget.amount ? (forecast / budget.amount) * 100 : 0;
  const status = forecastConsumed >= 100 ? "breach risk" : forecastConsumed >= 90 ? "watch" : "on track";
  return { ...budget, spent, forecast, consumed, forecastConsumed, status };
}

export function generateInvoice(tenant, costItems, existing = {}) {
  const generatedLines = groupCosts(costItems, "service").map((item) => ({
    description: `${item.name} cloud usage`,
    source: "cost explorer",
    amount: item.cost,
    editable: false,
  }));
  const manualLines = existing.lines?.filter((line) => line.editable) || [
    { description: "Admin adjustment", source: "manual", amount: 0, editable: true },
  ];
  const invoice = {
    id: existing.id || `INV-${tenant.id.toUpperCase()}-2026-05`,
    tenantId: tenant.id,
    customer: tenant.name,
    cycle: existing.cycle || "May 2026",
    status: existing.status || "draft",
    due: existing.due || "2026-06-10",
    taxRate: Number(existing.taxRate || 0),
    lines: [...generatedLines, ...manualLines],
  };
  return { ...invoice, ...invoiceTotals(invoice) };
}

export function invoiceTotals(invoice) {
  const subtotal = invoice.lines.reduce((total, line) => total + Number(line.amount || 0), 0);
  const tax = subtotal * Number(invoice.taxRate || 0);
  return { subtotal, tax, total: subtotal + tax };
}

export function customerHealth({ costs, recommendations, anomalies, integrations }) {
  const spend = sumBy(costs, "cost");
  const savings = sumBy(recommendations, "impact");
  const critical = anomalies.map(classifyAnomaly).filter((item) => item.severity === "critical" && item.status === "Open").length;
  const integrationDrag = integrations.filter((item) => item.status !== "connected").length * 8;
  const savingsRatio = spend ? Math.min(30, (savings / spend) * 100) : 0;
  const score = Math.max(0, Math.round(82 + savingsRatio - critical * 10 - integrationDrag));
  return { score, label: score < 60 ? "risk" : score < 78 ? "watch" : "healthy" };
}

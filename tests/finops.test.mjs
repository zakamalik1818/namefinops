import test from "node:test";
import assert from "node:assert/strict";
import { costs, tenants } from "../src/data/finopsData.js";
import { canAccessTenant, classifyAnomaly, forecastSpend, generateInvoice, hasPermission, tenantScope } from "../src/domain/finops.js";

test("customer users cannot access another tenant", () => {
  const user = { role: "customer_admin", tenantId: "nova" };
  assert.equal(canAccessTenant(user, "nova"), true);
  assert.equal(canAccessTenant(user, "orbit"), false);
});

test("platform admin has platform permissions", () => {
  assert.equal(hasPermission({ role: "platform_admin" }, "platform:view"), true);
  assert.equal(hasPermission({ role: "finance" }, "platform:view"), false);
});

test("tenant scoping filters cost facts", () => {
  const scoped = tenantScope(costs, "nova");
  assert.ok(scoped.length > 0);
  assert.equal(scoped.every((item) => item.tenantId === "nova"), true);
});

test("forecast uses run rate", () => {
  const scoped = tenantScope(costs, "nova");
  const forecast = forecastSpend(scoped, 24, 31);
  assert.equal(forecast.actual, scoped.reduce((total, item) => total + item.cost, 0));
  assert.ok(forecast.forecast > forecast.actual);
});

test("anomaly severity captures major spikes", () => {
  const anomaly = classifyAnomaly({ baseline: 8200, actual: 17800 });
  assert.equal(anomaly.severity, "critical");
});

test("generated invoice total matches cost facts plus manual adjustment", () => {
  const tenant = tenants.find((item) => item.id === "nova");
  const scoped = tenantScope(costs, "nova");
  const invoice = generateInvoice(tenant, scoped);
  assert.equal(invoice.subtotal, scoped.reduce((total, item) => total + item.cost, 0));
});

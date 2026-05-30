import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  anomalies,
  auditLogs,
  budgets,
  costs,
  featureFlags,
  ingestionJobs,
  integrations,
  recommendations,
  roles,
  sessions,
  supportIssues,
  systemHealth,
  tenants,
} from "./data/finopsData.js";
import {
  budgetStatus,
  canAccessTenant,
  classifyAnomaly,
  customerHealth,
  forecastSpend,
  generateInvoice,
  groupCosts,
  hasPermission,
  invoiceTotals,
  sumBy,
  tagCoverage,
  tenantScope,
} from "./domain/finops.js";
import "./styles.css";

const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
const pct = (value) => `${Math.round(value || 0)}%`;
const statusClass = (value = "") => String(value).toLowerCase().replaceAll(" ", "-");
const unique = (items, key) => [...new Set(items.map((item) => item[key]).filter(Boolean))].sort();

function Metric({ label, value, detail, tone = "neutral" }) {
  return (
    <article className={`metric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function Badge({ children }) {
  return <span className={`badge ${statusClass(children)}`}>{children}</span>;
}

function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function DataTable({ headers, children }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function BarList({ items }) {
  const max = Math.max(...items.map((item) => item.cost), 1);
  return (
    <div className="bar-list">
      {items.map((item) => (
        <div className="bar-row" key={item.name}>
          <div>
            <strong>{item.name}</strong>
            <span>{money(item.cost)}</span>
          </div>
          <div className="bar-track">
            <div style={{ width: `${Math.max(5, (item.cost / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Progress({ value }) {
  return (
    <div className="progress-cell">
      <div className="progress"><div style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
      <small>{pct(value)}</small>
    </div>
  );
}

function App() {
  const [domain, setDomain] = useState("customer");
  const [page, setPage] = useState("dashboard");
  const [tenantId, setTenantId] = useState("nova");
  const [sessionId, setSessionId] = useState("platform");
  const [filters, setFilters] = useState({ cloud: "all", account: "all", team: "all", project: "all" });
  const [invoiceOverrides, setInvoiceOverrides] = useState({});
  const session = sessions.find((item) => item.id === sessionId) || sessions[0];
  const activeTenantId = session.role === "platform_admin" ? tenantId : session.tenantId;
  const tenant = tenants.find((item) => item.id === activeTenantId) || tenants[0];
  const accessible = canAccessTenant(session, tenant.id);

  const tenantCosts = useMemo(() => {
    return tenantScope(costs, tenant.id).filter((item) =>
      (filters.cloud === "all" || item.cloud === filters.cloud) &&
      (filters.account === "all" || item.account === filters.account) &&
      (filters.team === "all" || item.team === filters.team) &&
      (filters.project === "all" || item.project === filters.project)
    );
  }, [tenant.id, filters]);

  const tenantAllCosts = tenantScope(costs, tenant.id);
  const tenantRecommendations = tenantScope(recommendations, tenant.id);
  const tenantAnomalies = tenantScope(anomalies, tenant.id);
  const tenantIntegrations = tenantScope(integrations, tenant.id);
  const tenantBudgets = tenantScope(budgets, tenant.id);
  const invoice = generateInvoice(tenant, tenantAllCosts, invoiceOverrides[tenant.id]);

  const setRoute = (nextDomain, nextPage = "dashboard") => {
    setDomain(nextDomain);
    setPage(nextPage);
  };

  const updateInvoice = (field, value) => {
    setInvoiceOverrides((current) => ({
      ...current,
      [tenant.id]: { ...invoice, [field]: field === "taxRate" ? Number(value || 0) / 100 : value },
    }));
  };

  const updateManualLine = (index, value) => {
    const next = structuredClone(invoice);
    next.lines[index].amount = Number(value || 0);
    setInvoiceOverrides((current) => ({ ...current, [tenant.id]: next }));
  };

  const downloadInvoice = () => {
    const totals = invoiceTotals(invoice);
    const text = [
      `FinVizGo Invoice ${invoice.id}`,
      `Customer: ${invoice.customer}`,
      `Cycle: ${invoice.cycle}`,
      `Due: ${invoice.due}`,
      `Status: ${invoice.status}`,
      "",
      ...invoice.lines.map((line) => `${line.description} | ${line.source} | ${money(line.amount)}`),
      "",
      `Subtotal: ${money(totals.subtotal)}`,
      `Tax: ${money(totals.tax)}`,
      `Total: ${money(totals.total)}`,
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = `${invoice.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const customerNav = [
    ["dashboard", "Dashboard"],
    ["costs", "Cost Explorer"],
    ["budgets", "Budgets"],
    ["anomalies", "Anomalies"],
    ["recommendations", "Recommendations"],
    ["billing", "Billing Portal"],
    ["reports", "Reports"],
    ["settings", "Settings"],
  ];
  const adminNav = [
    ["dashboard", "Dashboard"],
    ["customers", "Customers"],
    ["users", "Users & Roles"],
    ["subscriptions", "Subscriptions"],
    ["integrations", "Integrations"],
    ["ingestion", "Ingestion Jobs"],
    ["alerts", "Alerts"],
    ["billing", "Billing"],
    ["flags", "Feature Flags"],
    ["audit", "Audit Log"],
    ["health", "System Health"],
  ];

  const nav = domain === "admin" ? adminNav : customerNav;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="mark">F</div>
          <div><strong>FinVizGo</strong><span>FinOps platform</span></div>
        </div>
        <div className="domain-switcher">
          <button className={domain === "customer" ? "active" : ""} onClick={() => setRoute("customer")}>Customer</button>
          <button className={domain === "admin" ? "active" : ""} disabled={!hasPermission(session, "platform:view")} onClick={() => setRoute("admin")}>Admin</button>
        </div>
        <nav className="side-nav">
          {nav.map(([id, label]) => (
            <button key={id} className={page === id ? "active" : ""} onClick={() => setPage(id)}>{label}</button>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div><strong>{session.name}</strong><span>{roles[session.role]}</span></div>
          <div className="context-controls">
            <label>Session<select value={sessionId} onChange={(event) => setSessionId(event.target.value)}>{sessions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Customer<select value={tenant.id} disabled={session.role !== "platform_admin"} onChange={(event) => setTenantId(event.target.value)}>{tenants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          </div>
        </header>

        <main>
          <div className="content-head">
            <div><span className="eyebrow">{domain === "admin" ? "Admin console" : "Customer workspace"}</span><h1>{domain === "admin" ? "Platform Operations" : tenant.name}</h1></div>
            <div className="head-actions"><button className="ghost" onClick={downloadInvoice}>Download invoice</button><button onClick={() => setRoute("admin", "billing")}>Manage billing</button></div>
          </div>

          {!accessible ? <Restricted /> : domain === "admin" ? renderAdmin(page) : renderCustomer(page)}
        </main>
      </section>
    </div>
  );

  function renderCustomer(currentPage) {
    return (
      <>
        <Filters costs={tenantAllCosts} filters={filters} setFilters={setFilters} />
        {currentPage === "costs" && <CostExplorer costItems={tenantCosts} />}
        {currentPage === "budgets" && <Budgets budgets={tenantBudgets} costItems={tenantAllCosts} />}
        {currentPage === "anomalies" && <Anomalies items={tenantAnomalies} />}
        {currentPage === "recommendations" && <Recommendations items={tenantRecommendations} />}
        {currentPage === "billing" && <CustomerBilling invoice={invoice} downloadInvoice={downloadInvoice} />}
        {currentPage === "reports" && <Reports />}
        {currentPage === "settings" && <Settings integrations={tenantIntegrations} />}
        {currentPage === "dashboard" && <CustomerDashboard tenant={tenant} costItems={tenantCosts} recommendations={tenantRecommendations} anomalies={tenantAnomalies} />}
      </>
    );
  }

  function renderAdmin(currentPage) {
    if (!hasPermission(session, "platform:view")) return <Restricted />;
    if (currentPage === "customers") return <AdminCustomers />;
    if (currentPage === "users") return <AdminUsers />;
    if (currentPage === "subscriptions") return <AdminSubscriptions />;
    if (currentPage === "integrations") return <AdminIntegrations />;
    if (currentPage === "ingestion") return <AdminIngestion />;
    if (currentPage === "alerts") return <AdminAlerts />;
    if (currentPage === "billing") return <AdminBilling invoice={invoice} updateInvoice={updateInvoice} updateManualLine={updateManualLine} />;
    if (currentPage === "flags") return <AdminFlags />;
    if (currentPage === "audit") return <AdminAudit />;
    if (currentPage === "health") return <AdminHealth />;
    return <AdminDashboard />;
  }
}

function Restricted() {
  return <Panel title="Access restricted"><p className="note">This session does not have permission to view the selected tenant or admin area.</p></Panel>;
}

function Filters({ costs: costItems, filters, setFilters }) {
  const update = (key, value) => setFilters({ ...filters, [key]: value });
  return (
    <div className="filters">
      {["cloud", "account", "team", "project"].map((field) => (
        <label key={field}>{field}<select value={filters[field]} onChange={(event) => update(field, event.target.value)}><option value="all">All</option>{unique(costItems, field).map((item) => <option key={item}>{item}</option>)}</select></label>
      ))}
    </div>
  );
}

function CustomerDashboard({ tenant, costItems, recommendations: recs, anomalies: alerts }) {
  const forecast = forecastSpend(costItems);
  const savings = sumBy(recs, "impact");
  const tag = tagCoverage(costItems);
  return (
    <>
      <div className="metric-grid">
        <Metric label="Month-to-date spend" value={money(forecast.actual)} detail={`${money(forecast.dailyRunRate)} daily run rate`} tone="blue" />
        <Metric label="Forecast" value={money(forecast.forecast)} detail={`${money(forecast.low)} to ${money(forecast.high)}`} tone={forecast.forecast > tenant.budget ? "red" : "green"} />
        <Metric label="Budget consumed" value={pct((forecast.actual / tenant.budget) * 100)} detail={`${money(forecast.actual)} of ${money(tenant.budget)}`} tone="amber" />
        <Metric label="Open savings" value={money(savings)} detail={`${recs.length} recommendations`} tone="green" />
      </div>
      <div className="grid two">
        <Panel title="Spend by service"><BarList items={groupCosts(costItems, "service")} /></Panel>
        <Panel title="Allocation hygiene"><Progress value={tag.percent} /><p className="note">Tagged {money(tag.tagged)}. Untagged {money(tag.untagged)} should be remediated for chargeback readiness.</p></Panel>
      </div>
      <Anomalies items={alerts.slice(0, 3)} compact />
    </>
  );
}

function CostExplorer({ costItems }) {
  return <Panel title="Multi-cloud cost explorer"><DataTable headers={["Date", "Cloud", "Account", "Service", "Region", "Team", "Project", "Tag", "Cost"]}>{costItems.map((item) => <tr key={`${item.date}-${item.account}-${item.service}`}><td>{item.date}</td><td>{item.cloud}</td><td>{item.account}</td><td>{item.service}</td><td>{item.region}</td><td>{item.team}</td><td>{item.project}</td><td>{item.tag || "Untagged"}</td><td className="num">{money(item.cost)}</td></tr>)}</DataTable></Panel>;
}

function Budgets({ budgets: budgetItems, costItems }) {
  return <Panel title="Budgets and forecast risk"><DataTable headers={["Scope", "Owner", "Budget", "Spent", "Forecast", "Burn", "Status"]}>{budgetItems.map((budget) => { const scoped = costItems.filter((item) => budget.scope === "Organization" || budget.scope.endsWith(item.team)); const view = budgetStatus(budget, scoped); return <tr key={budget.id}><td>{budget.scope}</td><td>{budget.owner}</td><td>{money(budget.amount)}</td><td>{money(view.spent)}</td><td>{money(view.forecast)}</td><td><Progress value={view.forecastConsumed} /></td><td><Badge>{view.status}</Badge></td></tr>; })}</DataTable></Panel>;
}

function Anomalies({ items, compact = false }) {
  return <Panel title={compact ? "Recent anomalies" : "Anomaly triage"}><DataTable headers={["Service", "Account", "Owner", "Baseline", "Actual", "Delta", "Severity", "Status"]}>{items.map((item) => { const a = classifyAnomaly(item); return <tr key={item.id}><td>{a.service}</td><td>{a.account}</td><td>{a.owner}</td><td>{money(a.baseline)}</td><td>{money(a.actual)}</td><td>{money(a.delta)} ({pct(a.deltaPercent)})</td><td><Badge>{a.severity}</Badge></td><td>{a.status}</td></tr>; })}</DataTable></Panel>;
}

function Recommendations({ items }) {
  return <Panel title="Savings and optimization recommendations"><DataTable headers={["Priority", "Type", "Service", "Account", "Owner", "Annual impact", "Confidence", "Status"]}>{items.map((item) => <tr key={item.id}><td><Badge>{item.priority}</Badge></td><td>{item.type}</td><td>{item.service}</td><td>{item.account}</td><td>{item.owner}</td><td className="num">{money(item.impact)}</td><td>{item.confidence}</td><td>{item.status}</td></tr>)}</DataTable></Panel>;
}

function CustomerBilling({ invoice, downloadInvoice }) {
  return (
    <>
      <div className="metric-grid">
        <Metric label="Latest invoice" value={money(invoice.total)} detail={`${invoice.id} · ${invoice.status}`} tone="blue" />
        <Metric label="Source" value="Cost Explorer" detail="Generated from normalized cloud costs" tone="green" />
        <Metric label="Due date" value={invoice.due} detail={invoice.cycle} tone="amber" />
        <Metric label="Self service" value="Download" detail="Invoice summary available now" tone="green" />
      </div>
      <Panel title="Customer invoice portal" action={<button onClick={downloadInvoice}>Download</button>}><DataTable headers={["Description", "Source", "Amount"]}>{invoice.lines.map((line) => <tr key={`${invoice.id}-${line.description}`}><td>{line.description}</td><td>{line.source}</td><td className="num">{money(line.amount)}</td></tr>)}<tr><td><strong>Total</strong></td><td /><td className="num"><strong>{money(invoice.total)}</strong></td></tr></DataTable></Panel>
    </>
  );
}

function Reports() {
  const rows = [["Weekly showback", "Team cost summary", "Every Monday", "PDF, CSV", "Active"], ["Monthly variance", "Actual vs budget vs forecast", "Month close", "PDF", "Draft"], ["Allocation export", "Team, project, cost center", "On demand", "CSV, Excel", "Ready"]];
  return <Panel title="Reports and exports"><DataTable headers={["Report", "Purpose", "Cadence", "Formats", "Status"]}>{rows.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</DataTable></Panel>;
}

function Settings({ integrations: items }) {
  return <Panel title="Cloud account connections"><DataTable headers={["Cloud", "Account", "Status", "Last sync", "CPPO / RI coverage"]}>{items.map((item) => <tr key={item.account}><td>{item.cloud}</td><td>{item.account}</td><td><Badge>{item.status}</Badge></td><td>{item.lastSync}</td><td><Progress value={item.coverage} /></td></tr>)}</DataTable></Panel>;
}

function AdminDashboard() {
  const healthRows = tenants.map((tenant) => {
    const bundle = { costs: tenantScope(costs, tenant.id), recommendations: tenantScope(recommendations, tenant.id), anomalies: tenantScope(anomalies, tenant.id), integrations: tenantScope(integrations, tenant.id) };
    return { tenant, health: customerHealth(bundle), spend: sumBy(bundle.costs, "cost"), savings: sumBy(bundle.recommendations, "impact") };
  });
  return (
    <>
      <div className="metric-grid">
        <Metric label="Customers" value={tenants.length} detail="Active organizations" tone="blue" />
        <Metric label="Tracked spend" value={money(sumBy(costs, "cost"))} detail="Across connected accounts" tone="green" />
        <Metric label="Savings opportunity" value={money(sumBy(recommendations, "impact"))} detail="Open annualized recommendations" tone="green" />
        <Metric label="Failed jobs" value={ingestionJobs.filter((item) => item.status === "failed").length} detail="Needs data ops review" tone="red" />
      </div>
      <Panel title="Customer health"><DataTable headers={["Customer", "Health", "Score", "MTD spend", "Savings", "Owner"]}>{healthRows.map((row) => <tr key={row.tenant.id}><td>{row.tenant.name}</td><td><Badge>{row.health.label}</Badge></td><td><Progress value={row.health.score} /></td><td className="num">{money(row.spend)}</td><td className="num">{money(row.savings)}</td><td>{row.tenant.owner}</td></tr>)}</DataTable></Panel>
    </>
  );
}

function AdminCustomers() {
  return <Panel title="Customer registry"><DataTable headers={["Customer", "Segment", "Health", "Owner", "Plan", "Renewal"]}>{tenants.map((tenant) => <tr key={tenant.id}><td>{tenant.name}</td><td>{tenant.segment}</td><td><Badge>{tenant.health}</Badge></td><td>{tenant.owner}</td><td>{tenant.plan}</td><td>{tenant.renewal}</td></tr>)}</DataTable></Panel>;
}

function AdminUsers() {
  return <Panel title="Users and role assignments"><DataTable headers={["Name", "Email", "Role", "Tenant scope"]}>{sessions.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td><Badge>{roles[user.role]}</Badge></td><td>{tenants.find((item) => item.id === user.tenantId)?.name || "Platform"}</td></tr>)}</DataTable></Panel>;
}

function AdminSubscriptions() {
  return <Panel title="Subscriptions and pricing plans"><DataTable headers={["Customer", "Plan", "Status", "Renewal", "Settings"]}>{tenants.map((tenant) => <tr key={tenant.id}><td>{tenant.name}</td><td>{tenant.plan}</td><td><Badge>{tenant.plan.includes("Trial") ? "trial" : "active"}</Badge></td><td>{tenant.renewal}</td><td>Feature entitlements, tax profile, billing cadence</td></tr>)}</DataTable></Panel>;
}

function AdminIntegrations() {
  return <Panel title="Cloud and Archera integrations"><DataTable headers={["Customer", "Cloud", "Account", "Status", "Last sync", "Coverage"]}>{integrations.map((item) => <tr key={`${item.tenantId}-${item.account}`}><td>{tenants.find((tenant) => tenant.id === item.tenantId)?.name}</td><td>{item.cloud}</td><td>{item.account}</td><td><Badge>{item.status}</Badge></td><td>{item.lastSync}</td><td><Progress value={item.coverage} /></td></tr>)}</DataTable></Panel>;
}

function AdminIngestion() {
  return <Panel title="Ingestion job monitor"><DataTable headers={["Job", "Customer", "Cloud", "Account", "Status", "Duration", "Records"]}>{ingestionJobs.map((job) => <tr key={job.id}><td>{job.id}</td><td>{tenants.find((tenant) => tenant.id === job.tenantId)?.name}</td><td>{job.cloud}</td><td>{job.account}</td><td><Badge>{job.status}</Badge></td><td>{job.duration}</td><td className="num">{job.records.toLocaleString()}</td></tr>)}</DataTable></Panel>;
}

function AdminAlerts() {
  return <Panel title="Alert operations"><DataTable headers={["Customer", "Service", "Delta", "Severity", "Owner", "Status"]}>{anomalies.map((item) => { const a = classifyAnomaly(item); return <tr key={a.id}><td>{tenants.find((tenant) => tenant.id === a.tenantId)?.name}</td><td>{a.service}</td><td>{money(a.delta)}</td><td><Badge>{a.severity}</Badge></td><td>{a.owner}</td><td>{a.status}</td></tr>; })}</DataTable></Panel>;
}

function AdminBilling({ invoice, updateInvoice, updateManualLine }) {
  return (
    <>
      <Panel title="Editable invoice lifecycle"><DataTable headers={["Invoice", "Customer", "Cycle", "Status", "Due", "Tax %", "Total"]}><tr><td>{invoice.id}</td><td>{invoice.customer}</td><td><input className="cell-input" value={invoice.cycle} onChange={(event) => updateInvoice("cycle", event.target.value)} /></td><td><select className="cell-input" value={invoice.status} onChange={(event) => updateInvoice("status", event.target.value)}><option>draft</option><option>sent</option><option>paid</option><option>overdue</option></select></td><td><input className="cell-input" value={invoice.due} onChange={(event) => updateInvoice("due", event.target.value)} /></td><td><input className="cell-input short" value={Math.round(invoice.taxRate * 100)} onChange={(event) => updateInvoice("taxRate", event.target.value)} /></td><td className="num">{money(invoice.total)}</td></tr></DataTable></Panel>
      <Panel title="Invoice line items"><DataTable headers={["Line", "Source", "Editable", "Amount"]}>{invoice.lines.map((line, index) => <tr key={`${line.description}-${index}`}><td>{line.description}</td><td>{line.source}</td><td>{line.editable ? "Yes" : "No"}</td><td>{line.editable ? <input className="cell-input short" value={line.amount} onChange={(event) => updateManualLine(index, event.target.value)} /> : <span className="num">{money(line.amount)}</span>}</td></tr>)}</DataTable></Panel>
    </>
  );
}

function AdminFlags() {
  return <Panel title="Feature flags"><DataTable headers={["Feature", "Status", "Enabled customers"]}>{featureFlags.map((flag) => <tr key={flag.name}><td>{flag.name}</td><td><Badge>{flag.status}</Badge></td><td>{flag.tenants.join(", ") || "None"}</td></tr>)}</DataTable></Panel>;
}

function AdminAudit() {
  return <Panel title="Platform audit log"><DataTable headers={["Time", "Actor", "Tenant", "Action", "Target"]}>{auditLogs.map((log) => <tr key={`${log.createdAt}-${log.action}`}><td>{log.createdAt}</td><td>{log.actor}</td><td>{tenants.find((tenant) => tenant.id === log.tenantId)?.name || "Platform"}</td><td>{log.action}</td><td>{log.target}</td></tr>)}</DataTable></Panel>;
}

function AdminHealth() {
  return (
    <>
      <Panel title="System health"><DataTable headers={["Component", "Status", "Latency", "Error rate"]}>{systemHealth.map((item) => <tr key={item.component}><td>{item.component}</td><td><Badge>{item.status}</Badge></td><td>{item.latency}</td><td>{item.errorRate}</td></tr>)}</DataTable></Panel>
      <Panel title="Support issues"><DataTable headers={["Issue", "Customer", "Title", "Priority", "Owner", "Status"]}>{supportIssues.map((issue) => <tr key={issue.id}><td>{issue.id}</td><td>{tenants.find((tenant) => tenant.id === issue.tenantId)?.name}</td><td>{issue.title}</td><td><Badge>{issue.priority}</Badge></td><td>{issue.owner}</td><td>{issue.status}</td></tr>)}</DataTable></Panel>
    </>
  );
}

createRoot(document.getElementById("app")).render(<App />);

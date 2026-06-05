import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from "recharts";
import AssetTable, { StatusBadge } from "../components/AssetTable";

const metricCards = [
  { key: "total", label: "Total Assets", className: "border-slate-200 bg-white text-slate-950" },
  { key: "working", label: "Working", className: "border-green-200 bg-green-50 text-green-800" },
  { key: "damaged", label: "Damaged", className: "border-red-200 bg-red-50 text-red-800" },
  { key: "underMaintenance", label: "Under Maintenance", className: "border-yellow-200 bg-yellow-50 text-yellow-800" }
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

function Dashboard() {
  // Metrics State
  const [metrics, setMetrics] = useState({ total: 0, working: 0, damaged: 0, underMaintenance: 0 });
  const [assetCharts, setAssetCharts] = useState([]);
  const [categoryCharts, setCategoryCharts] = useState([]);
  const [issueCharts, setIssueCharts] = useState([]);
  const [timelineCharts, setTimelineCharts] = useState([]);
  
  // Data Table State
  const [activeTab, setActiveTab] = useState("assets");
  const [allAssets, setAllAssets] = useState([]);
  const [openIssues, setOpenIssues] = useState([]);
  const [repairLogs, setRepairLogs] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get("/assets/metrics"),
      api.get("/assets/chart-metrics"),
      api.get("/issues/status-metrics"),
      api.get("/issues/timeline-metrics"),
      api.get("/issues/recent-activity"),
      api.get("/assets"),
      api.get("/issues/open"),
      api.get("/issues/repair-logs")
    ])
      .then(([metricsRes, assetChartsRes, issueChartsRes, timelineRes, recentRes, assetsRes, openRes, logsRes]) => {
        setMetrics(metricsRes.data);
        setAssetCharts(assetChartsRes.data.labDistribution || []);
        setCategoryCharts(assetChartsRes.data.categoryDistribution || []);
        setIssueCharts(issueChartsRes.data.statusDistribution || []);
        setTimelineCharts(timelineRes.data.timeline || []);
        
        setAllAssets(assetsRes.data || []);
        setOpenIssues(openRes.data || []);
        setRepairLogs(logsRes.data || []);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const deleteAsset = async (assetId) => {
    try {
      await api.delete(`/assets/${assetId}`);
      loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Comprehensive analytics and live data management.</p>
        </div>
      </div>

      {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {/* Metrics Row */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <div key={card.key} className={`rounded-lg border p-5 shadow-sm ${card.className}`}>
            <p className="text-sm font-medium">{card.label}</p>
            <p className="mt-3 text-3xl font-bold">{loading ? "..." : metrics[card.key]}</p>
          </div>
        ))}
      </div>

      {/* Primary Charts (Lab & Issue Status) */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Assets by Lab Location</h2>
          <div className="h-72 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart...</div>
            ) : assetCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assetCharts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <RechartsTooltip cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-sm text-slate-500">No assets found.</div>}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Issues by Status</h2>
          <div className="h-72 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart...</div>
            ) : issueCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={issueCharts} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                    {issueCharts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-sm text-slate-500">No issues reported.</div>}
          </div>
        </div>
      </div>

      {/* Secondary Charts & Feed */}
      <div className="mb-10 grid gap-6 lg:grid-cols-3">
        {/* Timeline Chart */}
        <div className="col-span-1 lg:col-span-2 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Issue Reports Over Time</h2>
          <div className="h-64 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart...</div>
            ) : timelineCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineCharts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: "#8b5cf6" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-sm text-slate-500">No timeline data available.</div>}
          </div>
        </div>

        {/* Categories Donut Chart */}
        <div className="col-span-1 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Assets by Category</h2>
          <div className="h-64 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart...</div>
            ) : categoryCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryCharts} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {categoryCharts.map((entry, index) => (
                      <Cell key={`cat-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "5px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-sm text-slate-500">No category data.</div>}
          </div>
        </div>
      </div>

      {/* DATA MANAGEMENT SECTION */}
      <div>
        <h2 className="text-xl font-bold text-slate-950 mb-4">Data Management</h2>
        
        {/* Tabs */}
        <div className="border-b border-slate-200 mb-6">
          <nav className="-mb-px flex space-x-6">
            {["assets", "open-issues", "repair-logs"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium ${
                  activeTab === tab
                    ? "border-teal-600 text-teal-700"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {tab === "assets" && "All Assets"}
                {tab === "open-issues" && "Open Requests"}
                {tab === "repair-logs" && "Historic Records"}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="rounded-lg bg-white p-8 text-center text-sm text-slate-500 shadow-sm border border-slate-200">Loading data...</div>
        ) : (
          <div className="rounded-lg bg-white shadow-sm border border-slate-200 overflow-hidden">
            
            {/* ASSETS TAB */}
            {activeTab === "assets" && (
              <AssetTable assets={allAssets} onDelete={deleteAsset} />
            )}

            {/* OPEN ISSUES TAB */}
            {activeTab === "open-issues" && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      {["Asset", "Issue", "Location", "Reported By", "Status", "Date"].map((heading) => (
                        <th key={heading} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {openIssues.map((issue) => (
                      <tr key={issue.issue_id} className="hover:bg-slate-50">
                        <td className="px-4 py-4 text-sm font-medium text-slate-950">{issue.asset_name || issue.asset_id}</td>
                        <td className="px-4 py-4 text-sm text-slate-700 max-w-xs break-words whitespace-normal">{issue.issue_description}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{issue.lab_location}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{issue.reported_by}</td>
                        <td className="px-4 py-4 text-sm"><StatusBadge status={issue.status === "Accepted" ? "Under Maintenance" : "Damaged"} /></td>
                        <td className="px-4 py-4 text-sm text-slate-700">{new Date(issue.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!openIssues.length && <div className="px-4 py-10 text-center text-sm text-slate-500">No open requests found.</div>}
              </div>
            )}

            {/* REPAIR LOGS TAB */}
            {activeTab === "repair-logs" && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      {["Log", "Asset", "Issue", "Technician", "Action", "Date"].map((heading) => (
                        <th key={heading} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {repairLogs.map((log) => (
                      <tr key={log.log_id} className="hover:bg-slate-50">
                        <td className="px-4 py-4 text-sm font-medium text-slate-950">#{log.log_id}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{log.asset_name || log.asset_id}</td>
                        <td className="px-4 py-4 text-sm text-slate-700 max-w-xs break-words whitespace-normal">{log.issue_description}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{log.technician_name || "Unassigned"}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{log.action}</td>
                        <td className="px-4 py-4 text-sm text-slate-700">{new Date(log.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!repairLogs.length && <div className="px-4 py-10 text-center text-sm text-slate-500">No historic records found.</div>}
              </div>
            )}
            
          </div>
        )}
      </div>

    </section>
  );
}

export default Dashboard;

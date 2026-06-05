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
  { key: "total", label: "Total Assets", className: "border-slate-100 bg-white text-slate-900 hover-lift" },
  { key: "working", label: "Working Assets", className: "border-emerald-100 bg-emerald-50/30 text-emerald-800 hover-lift" },
  { key: "damaged", label: "Damaged / Faulty", className: "border-rose-100 bg-rose-50/30 text-rose-800 hover-lift" },
  { key: "underMaintenance", label: "Under Maintenance", className: "border-amber-100 bg-amber-50/30 text-amber-800 hover-lift" }
];

const COLORS = ["#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#d946ef", "#14b8a6"];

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
    <section className="space-y-8 animate-fadeIn">
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">OVERVIEW & ANALYTICS</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Admin Dashboard</h1>
      </div>

      {error && <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-600">{error}</div>}

      {/* Metrics Row */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          let accentBorder = "";
          if (card.key === "working") accentBorder = "border-l-4 border-l-emerald-500";
          if (card.key === "damaged") accentBorder = "border-l-4 border-l-rose-500";
          if (card.key === "underMaintenance") accentBorder = "border-l-4 border-l-amber-500";
          if (card.key === "total") accentBorder = "border-l-4 border-l-violet-500";

          return (
            <div key={card.key} className={`rounded-xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md ${accentBorder} ${card.className}`}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight">{loading ? "..." : metrics[card.key]}</p>
            </div>
          );
        })}
      </div>

      {/* Primary Charts (Lab & Issue Status) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-400">Assets by Lab Location</h2>
          <div className="h-72 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs font-bold text-slate-400">Loading chart...</div>
            ) : assetCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assetCharts} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <RechartsTooltip cursor={{ fill: "#f8fafc" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }} />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">No assets found.</div>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-400">Issues by Status</h2>
          <div className="h-72 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs font-bold text-slate-400">Loading chart...</div>
            ) : issueCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={issueCharts} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                    {issueCharts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", fontWeight: 600, color: "#64748b", paddingTop: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">No issues reported.</div>}
          </div>
        </div>
      </div>

      {/* Secondary Charts & Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Timeline Chart */}
        <div className="col-span-1 lg:col-span-2 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-400">Issue Reports Over Time</h2>
          <div className="h-64 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs font-bold text-slate-400">Loading chart...</div>
            ) : timelineCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineCharts} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }} />
                  <Line type="monotone" dataKey="count" stroke="#d946ef" strokeWidth={3.5} dot={{ r: 4, fill: "#d946ef", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: "#d946ef" }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">No timeline data available.</div>}
          </div>
        </div>

        {/* Categories Donut Chart */}
        <div className="col-span-1 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-400">Assets by Category</h2>
          <div className="h-64 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs font-bold text-slate-400">Loading chart...</div>
            ) : categoryCharts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryCharts} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {categoryCharts.map((entry, index) => (
                      <Cell key={`cat-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", fontWeight: 600, color: "#64748b", paddingTop: "5px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">No category data.</div>}
          </div>
        </div>
      </div>

      {/* DATA MANAGEMENT SECTION */}
      <div className="pt-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">DATABASE DIRECTORY</p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">Data Management</h2>
        </div>
        
        {/* Tabs */}
        <div className="border-b border-slate-100 mt-6 mb-6">
          <nav className="-mb-px flex space-x-6">
            {["assets", "open-issues", "repair-logs"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 py-3 px-1 text-xs font-bold tracking-wide transition-all duration-200 ${
                  activeTab === tab
                    ? "border-violet-600 text-violet-700"
                    : "border-transparent text-slate-400 hover:border-slate-200 hover:text-slate-600"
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
          <div className="rounded-xl bg-white p-8 text-center text-xs font-bold text-slate-400 shadow-sm border border-slate-100">Loading directory...</div>
        ) : (
          <div className="rounded-xl bg-white shadow-sm border border-slate-100 overflow-hidden">
            
            {/* ASSETS TAB */}
            {activeTab === "assets" && (
              <AssetTable assets={allAssets} onDelete={deleteAsset} />
            )}

            {/* OPEN ISSUES TAB */}
            {activeTab === "open-issues" && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/75">
                    <tr>
                      {["Asset", "Issue Description", "Location", "Reported By", "Status", "Date"].map((heading) => (
                        <th key={heading} className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {openIssues.map((issue) => (
                      <tr key={issue.issue_id} className="hover:bg-slate-50/50 transition-colors duration-150">
                        <td className="px-6 py-4 text-xs font-bold text-slate-900">{issue.asset_name || issue.asset_id}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-600 max-w-xs break-words whitespace-normal">{issue.issue_description}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">{issue.lab_location}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">{issue.reported_by}</td>
                        <td className="px-6 py-4 text-xs"><StatusBadge status={issue.status === "Accepted" ? "Under Maintenance" : "Damaged"} /></td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">{new Date(issue.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!openIssues.length && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">No open requests found.</div>}
              </div>
            )}

            {/* REPAIR LOGS TAB */}
            {activeTab === "repair-logs" && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/75">
                    <tr>
                      {["Log ID", "Asset", "Issue Action Details", "Technician", "Status Code", "Date & Time"].map((heading) => (
                        <th key={heading} className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {repairLogs.map((log) => (
                      <tr key={log.log_id} className="hover:bg-slate-50/50 transition-colors duration-150">
                        <td className="px-6 py-4 text-xs font-bold text-slate-900">#{log.log_id}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-700">{log.asset_name || log.asset_id}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-600 max-w-xs break-words whitespace-normal">{log.issue_description}</td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-500">{log.technician_name || "Unassigned"}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">{log.action}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">{new Date(log.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!repairLogs.length && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">No historic records found.</div>}
              </div>
            )}
            
          </div>
        )}
      </div>

    </section>
  );
}

export default Dashboard;

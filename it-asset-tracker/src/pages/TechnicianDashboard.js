import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { StatusBadge } from "../components/AssetTable";
import { useAuth } from "../context/AuthContext";

function TechnicianDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadIssues = () => {
    setLoading(true);
    setError("");
    api.get("/issues/open")
      .then((response) => {
        const openOnly = response.data.filter(i => i.status === 'Open');
        setIssues(openOnly);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const acceptRepair = async (issue) => {
    try {
      await api.put(`/issues/${issue.issue_id}/accept`);
      loadIssues();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">WORKBENCH</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Technician Dashboard</h1>
        <p className="text-xs text-slate-500">Accept open repairs and close resolved issues.</p>
      </div>

      {error && <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-600">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/75 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              {["Asset", "Issue Description", "Location", "Reported By", "Status"].map((heading) => (
                <th key={heading} className="px-6 py-3.5 text-left">{heading}</th>
              ))}
              {user?.role !== "Admin" && <th className="px-6 py-3.5 text-left">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {issues.map((issue) => (
              <tr key={issue.issue_id} className="hover:bg-slate-50/50 transition-colors duration-150">
                <td className="px-6 py-4 text-xs font-bold text-slate-900">{issue.asset_name || issue.asset_id}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-600 max-w-xs break-words whitespace-normal">{issue.issue_description}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{issue.lab_location}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{issue.reported_by}</td>
                <td className="px-6 py-4 text-xs"><StatusBadge status={issue.status === "Accepted" ? "Under Maintenance" : "Damaged"} /></td>
                {user?.role !== "Admin" && (
                  <td className="px-6 py-4 text-xs">
                    <div className="flex flex-wrap gap-2">
                      <button 
                        className="rounded-lg border border-slate-200 px-3.5 py-1.5 font-bold text-slate-600 transition-all duration-200 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50" 
                        onClick={() => acceptRepair(issue)} 
                        disabled={issue.status === "Accepted"}
                      >
                        Accept
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {loading && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">Loading issues...</div>}
        {!loading && !issues.length && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">No open repairs found.</div>}
      </div>
    </section>
  );
}

export default TechnicianDashboard;

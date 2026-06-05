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
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-950">Technician Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Accept open repairs and close resolved issues.</p>
      </div>

      {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {["Asset", "Issue", "Location", "Reported By", "Status"].map((heading) => (
                <th key={heading} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>
              ))}
              {user?.role !== "Admin" && <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {issues.map((issue) => (
              <tr key={issue.issue_id} className="hover:bg-slate-50">
                <td className="px-4 py-4 text-sm font-medium text-slate-950">{issue.asset_name || issue.asset_id}</td>
                <td className="px-4 py-4 text-sm text-slate-700 max-w-xs break-words whitespace-normal">{issue.issue_description}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{issue.lab_location}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{issue.reported_by}</td>
                <td className="px-4 py-4 text-sm"><StatusBadge status={issue.status === "Accepted" ? "Under Maintenance" : "Damaged"} /></td>
                {user?.role !== "Admin" && (
                  <td className="px-4 py-4 text-sm">
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-md border border-yellow-300 px-3 py-1.5 font-medium text-yellow-800 hover:bg-yellow-50 disabled:opacity-50" onClick={() => acceptRepair(issue)} disabled={issue.status === "Accepted"}>
                        Accept
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {loading && <div className="px-4 py-10 text-center text-sm text-slate-500">Loading issues...</div>}
        {!loading && !issues.length && <div className="px-4 py-10 text-center text-sm text-slate-500">No open repairs.</div>}
      </div>
    </section>
  );
}

export default TechnicianDashboard;

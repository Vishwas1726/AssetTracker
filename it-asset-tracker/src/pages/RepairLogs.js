import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";

function RepairLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/issues/repair-logs")
      .then((response) => setLogs(response.data))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-950">Repair Logs</h1>
        <p className="mt-1 text-sm text-slate-600">Resolved issue history with technician accountability.</p>
      </div>

      {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {["Log", "Asset", "Issue", "Technician", "Action", "Date"].map((heading) => (
                <th key={heading} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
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

        {loading && <div className="px-4 py-10 text-center text-sm text-slate-500">Loading repair logs...</div>}
        {!loading && !logs.length && <div className="px-4 py-10 text-center text-sm text-slate-500">No repair logs yet.</div>}
      </div>
    </section>
  );
}

export default RepairLogs;

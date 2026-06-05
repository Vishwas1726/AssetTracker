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
    <section className="space-y-6 animate-fadeIn">
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">HISTORIC MAINTENANCE</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Repair Logs</h1>
        <p className="text-xs text-slate-500">Resolved issue history with technician accountability details.</p>
      </div>

      {error && <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-600">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/75 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              {["Log ID", "Asset", "Issue Description", "Technician", "Action Taken", "Date & Time"].map((heading) => (
                <th key={heading} className="px-6 py-3.5 text-left">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {logs.map((log) => (
              <tr key={log.log_id} className="hover:bg-slate-50/50 transition-colors duration-150">
                <td className="px-6 py-4 text-xs font-bold text-slate-900">#{log.log_id}</td>
                <td className="px-6 py-4 text-xs font-bold text-slate-700">{log.asset_name || log.asset_id}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-600 max-w-xs break-words whitespace-normal">{log.issue_description}</td>
                <td className="px-6 py-4 text-xs font-bold text-slate-500">{log.technician_name || "Unassigned"}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{log.action}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">Loading repair logs...</div>}
        {!loading && !logs.length && <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">No repair logs found in the archive.</div>}
      </div>
    </section>
  );
}

export default RepairLogs;

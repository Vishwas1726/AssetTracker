import { useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const initialIssue = {
  asset_id: "",
  issue_description: "",
  lab_location: "",
  reported_by: ""
};

function ReportIssue() {
  const { user } = useAuth();
  const [issue, setIssue] = useState({ ...initialIssue, reported_by: user?.name || "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setIssue({ ...issue, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.post("/issues", issue);
      setMessage("Issue reported successfully.");
      setIssue({ ...initialIssue, reported_by: user?.name || "" });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-950">Faculty Report Issue</h1>
        <p className="mt-1 text-sm text-slate-600">Log damaged or unavailable equipment for technician review.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        {message && <div className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
        {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-md border border-slate-300 px-3 py-2" name="asset_id" placeholder="Asset ID" value={issue.asset_id} onChange={handleChange} required />
          <input className="rounded-md border border-slate-300 px-3 py-2" name="lab_location" placeholder="Lab Location" value={issue.lab_location} onChange={handleChange} required />
          <input className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2" name="reported_by" placeholder="Reported By" value={issue.reported_by} onChange={handleChange} required />
          <textarea className="min-h-32 rounded-md border border-slate-300 px-3 py-2 sm:col-span-2" name="issue_description" placeholder="Issue Description" value={issue.issue_description} onChange={handleChange} required />
        </div>

        <button className="mt-6 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-400" type="submit" disabled={loading}>
          {loading ? "Reporting..." : "Report Issue"}
        </button>
      </form>
    </section>
  );
}

export default ReportIssue;

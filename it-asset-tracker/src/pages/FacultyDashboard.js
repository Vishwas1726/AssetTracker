import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { StatusBadge } from "../components/AssetTable";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

function FacultyDashboard() {
  const { user } = useAuth();
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [editingId, setEditingId] = useState(null);
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      const res = await api.get("/issues/my-requests");
      setMyRequests(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEditSave = async (id) => {
    try {
      await api.put(`/issues/${id}/edit`, { issue_description: editDesc });
      setEditingId(null);
      fetchMyRequests();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const markFixed = async (issue) => {
    try {
      await api.put(`/issues/${issue.issue_id}/resolve`, { notes: "Resolved from My Requests section" });
      fetchMyRequests();
    } catch (requestError) {
      alert(getErrorMessage(requestError));
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Loading requests...</div>;

  return (
    <section className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">REQUEST DIRECTORY</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">My Requests</h1>
          <p className="mt-1 text-xs text-slate-500">
            {user?.role === 'Technician' ? 'Manage your accepted repairs.' : 'Track and manage your reported issues.'}
          </p>
        </div>
        {user?.role !== 'Technician' && (
          <Link 
            to="/report-issue"
            className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-600/15 transition-all duration-200 hover:bg-violet-700 hover:shadow-xl hover:shadow-violet-600/25 active:scale-[0.99]"
          >
            + Report New Issue
          </Link>
        )}
      </div>

      {error && <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs font-semibold text-rose-600">{error}</div>}

      <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left">
            <thead className="bg-slate-50/75 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Asset</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {myRequests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
                    No requests found in your log.
                  </td>
                </tr>
              ) : myRequests.map((req) => (
                <tr key={req.issue_id} className="hover:bg-slate-50/50 transition-colors duration-150">
                  <td className="px-6 py-4 text-xs font-bold text-slate-900">{req.asset_name || req.asset_id}</td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-600 max-w-xs break-words whitespace-normal">
                    {editingId === req.issue_id ? (
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 p-3 outline-none transition-all duration-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 text-xs font-semibold"
                        rows="3"
                      />
                    ) : (
                      req.issue_description
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-500">{new Date(req.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-xs"><StatusBadge status={req.status === "Accepted" ? "Under Maintenance" : req.status === "Open" ? "Damaged" : "Working"} /></td>
                  <td className="px-6 py-4 text-xs">
                    {user?.role === 'Technician' ? (
                      <button 
                        className="rounded-lg border border-slate-200 px-3.5 py-1.5 font-bold text-slate-600 transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700" 
                        onClick={() => markFixed(req)}
                      >
                        Resolve
                      </button>
                    ) : (
                      req.status === "Open" && (
                        editingId === req.issue_id ? (
                          <div className="flex items-center gap-3">
                            <button onClick={() => handleEditSave(req.issue_id)} className="text-violet-600 hover:text-violet-800 font-bold transition-colors">Save</button>
                            <span className="text-slate-300">|</span>
                            <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600 font-bold transition-colors">Cancel</button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => { setEditingId(req.issue_id); setEditDesc(req.issue_description); }}
                            className="text-violet-600 hover:text-violet-800 font-bold transition-colors"
                          >
                            Edit
                          </button>
                        )
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default FacultyDashboard;

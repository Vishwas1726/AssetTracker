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
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">My Requests</h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.role === 'Technician' ? 'Manage your accepted repairs.' : 'Track and manage your reported issues.'}
          </p>
        </div>
        {user?.role !== 'Technician' && (
          <Link 
            to="/report-issue"
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
          >
            + Report New Issue
          </Link>
        )}
      </div>

      {error && <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {myRequests.length === 0 ? (
                <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-500">No requests found.</td></tr>
              ) : myRequests.map((req) => (
                <tr key={req.issue_id} className="hover:bg-slate-50">
                  <td className="px-4 py-4 text-sm font-medium text-slate-950">{req.asset_name || req.asset_id}</td>
                  <td className="px-4 py-4 text-sm text-slate-700 max-w-xs break-words whitespace-normal">
                    {editingId === req.issue_id ? (
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 text-sm p-2"
                        rows="3"
                      />
                    ) : (
                      req.issue_description
                    )}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">{new Date(req.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-4 text-sm"><StatusBadge status={req.status === "Accepted" ? "Under Maintenance" : req.status === "Open" ? "Damaged" : "Working"} /></td>
                  <td className="px-4 py-4 text-sm">
                    {user?.role === 'Technician' ? (
                      <button 
                        className="rounded-md border border-green-300 px-3 py-1.5 font-medium text-green-800 hover:bg-green-50" 
                        onClick={() => markFixed(req)}
                      >
                        Resolve
                      </button>
                    ) : (
                      req.status === "Open" && (
                        editingId === req.issue_id ? (
                          <div className="flex gap-2">
                            <button onClick={() => handleEditSave(req.issue_id)} className="text-teal-600 hover:text-teal-900 font-medium">Save</button>
                            <button onClick={() => setEditingId(null)} className="text-slate-500 hover:text-slate-700">Cancel</button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => { setEditingId(req.issue_id); setEditDesc(req.issue_description); }}
                            className="text-teal-600 hover:text-teal-900 font-medium"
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

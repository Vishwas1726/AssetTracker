const statusClasses = {
  Working: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  Damaged: "bg-rose-50 text-rose-700 ring-rose-600/10",
  "Under Maintenance": "bg-amber-50 text-amber-800 ring-amber-600/10"
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${statusClasses[status] || "bg-slate-50 text-slate-700 ring-slate-600/10"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        status === "Working" ? "bg-emerald-500" : status === "Damaged" ? "bg-rose-500" : "bg-amber-500"
      }`} />
      {status}
    </span>
  );
}

function AssetTable({ assets, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/75">
            <tr>
              {["Asset ID", "Name", "Category", "Lab Location", "Status", "Actions"].map((heading) => (
                <th key={heading} className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">{heading}</th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {assets.map((asset) => (
              <tr key={asset.asset_id} className="group hover:bg-slate-50/50 transition-colors duration-150">
                <td className="px-6 py-4 text-xs font-bold text-slate-900">{asset.asset_id}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-700">{asset.asset_name}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{asset.category}</td>
                <td className="px-6 py-4 text-xs font-semibold text-slate-500">{asset.lab_location}</td>
                <td className="px-6 py-4 text-xs"><StatusBadge status={asset.status} /></td>
                <td className="px-6 py-4 text-xs">
                  <button 
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-500 opacity-60 transition-all duration-150 hover:opacity-100 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" 
                    onClick={() => onDelete?.(asset.asset_id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!assets.length && (
        <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
          No assets registered in the system.
        </div>
      )}
    </div>
  );
}

export { StatusBadge };
export default AssetTable;

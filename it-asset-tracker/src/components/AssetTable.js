const statusClasses = {
  Working: "bg-green-50 text-green-700 ring-green-600/20",
  Damaged: "bg-red-50 text-red-700 ring-red-600/20",
  "Under Maintenance": "bg-yellow-50 text-yellow-800 ring-yellow-600/20"
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses[status] || "bg-slate-50 text-slate-700 ring-slate-600/20"}`}>
      {status}
    </span>
  );
}

function AssetTable({ assets, onDelete }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            {["Asset ID", "Name", "Category", "Lab", "Status", "Actions"].map((heading) => (
              <th key={heading} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {assets.map((asset) => (
            <tr key={asset.asset_id} className="hover:bg-slate-50">
              <td className="px-4 py-4 text-sm font-medium text-slate-950">{asset.asset_id}</td>
              <td className="px-4 py-4 text-sm text-slate-700">{asset.asset_name}</td>
              <td className="px-4 py-4 text-sm text-slate-700">{asset.category}</td>
              <td className="px-4 py-4 text-sm text-slate-700">{asset.lab_location}</td>
              <td className="px-4 py-4 text-sm"><StatusBadge status={asset.status} /></td>
              <td className="px-4 py-4 text-sm">
                <button className="rounded-md border border-red-200 px-3 py-1.5 font-medium text-red-700 hover:bg-red-50" onClick={() => onDelete?.(asset.asset_id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!assets.length && <div className="px-4 py-10 text-center text-sm text-slate-500">No assets found.</div>}
    </div>
  );
}

export { StatusBadge };
export default AssetTable;

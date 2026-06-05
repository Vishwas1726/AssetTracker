import { useCallback, useEffect, useMemo, useState } from "react";
import AssetTable from "../components/AssetTable";
import api, { getErrorMessage } from "../api/client";

function Assets() {
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const params = useMemo(() => ({
    ...(search ? { search } : {}),
    ...(status ? { status } : {})
  }), [search, status]);

  const loadAssets = useCallback(() => {
    setLoading(true);
    setError("");
    api.get("/assets", { params })
      .then((response) => setAssets(response.data))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [params]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const deleteAsset = async (assetId) => {
    setError("");
    try {
      await api.delete(`/assets/${assetId}`);
      loadAssets();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">INVENTORY ARCHIVE</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Assets Directory</h1>
          <p className="text-xs text-slate-500">Search, filter, and manage registered IT assets.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input 
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" 
            placeholder="Search assets..." 
            value={search} 
            onChange={(event) => setSearch(event.target.value)} 
          />
          <select 
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 outline-none transition-all duration-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" 
            value={status} 
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Working">Working</option>
            <option value="Damaged">Damaged</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>
        </div>
      </div>

      {error && <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-600">{error}</div>}
      {loading ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center text-xs font-semibold text-slate-400">
          Querying assets from inventory...
        </div>
      ) : (
        <AssetTable assets={assets} onDelete={deleteAsset} />
      )}
    </section>
  );
}

export default Assets;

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
    <section>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Assets</h1>
          <p className="mt-1 text-sm text-slate-600">Search, filter, and manage registered IT assets.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" placeholder="Search assets" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="Working">Working</option>
            <option value="Damaged">Damaged</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>
        </div>
      </div>

      {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? <div className="rounded-lg bg-white p-8 text-center text-sm text-slate-500">Loading assets...</div> : <AssetTable assets={assets} onDelete={deleteAsset} />}
    </section>
  );
}

export default Assets;

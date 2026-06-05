import { useState } from "react";
import api, { getErrorMessage } from "../api/client";

const initialAsset = {
  asset_id: "",
  asset_name: "",
  category: "",
  lab_location: "",
  status: "Working"
};

function AddAsset() {
  const [asset, setAsset] = useState(initialAsset);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setAsset({ ...asset, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.post("/assets", asset);
      setMessage("Asset added successfully.");
      setAsset(initialAsset);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 animate-fadeIn">
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">INVENTORY LOG</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Add Asset</h1>
        <p className="text-xs text-slate-500">Register a device or lab resource in the inventory system.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
        {message && <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3 text-xs font-semibold text-emerald-700">{message}</div>}
        {error && <div className="mb-6 rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-700">{error}</div>}

        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Asset ID
            <input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-4 py-3 text-xs font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" name="asset_id" placeholder="e.g. PC-LAB1-01" value={asset.asset_id} onChange={handleChange} required />
          </label>
          
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Asset Name
            <input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-4 py-3 text-xs font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" name="asset_name" placeholder="e.g. Dell OptiPlex" value={asset.asset_name} onChange={handleChange} required />
          </label>

          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Category
            <input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-4 py-3 text-xs font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" name="category" placeholder="e.g. Workstation" value={asset.category} onChange={handleChange} required />
          </label>

          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Lab Location
            <input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-4 py-3 text-xs font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" name="lab_location" placeholder="e.g. Lab 404" value={asset.lab_location} onChange={handleChange} required />
          </label>

          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:col-span-2">
            Asset Operational Status
            <select className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-4 py-3 text-xs font-bold text-slate-700 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" name="status" value={asset.status} onChange={handleChange}>
              <option value="Working">Working</option>
              <option value="Damaged">Damaged</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>
          </label>
        </div>

        <button className="mt-8 rounded-xl bg-violet-600 px-5 py-3 text-xs font-bold tracking-wide text-white shadow-lg shadow-violet-600/15 transition-all duration-200 hover:bg-violet-700 hover:shadow-xl hover:shadow-violet-600/25 active:scale-[0.99] disabled:bg-slate-300 disabled:shadow-none" type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Asset"}
        </button>
      </form>
    </section>
  );
}

export default AddAsset;

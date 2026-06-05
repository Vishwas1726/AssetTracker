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
    <section className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-950">Add Asset</h1>
        <p className="mt-1 text-sm text-slate-600">Register a device or lab resource in inventory.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        {message && <div className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
        {error && <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-md border border-slate-300 px-3 py-2" name="asset_id" placeholder="Asset ID" value={asset.asset_id} onChange={handleChange} required />
          <input className="rounded-md border border-slate-300 px-3 py-2" name="asset_name" placeholder="Asset Name" value={asset.asset_name} onChange={handleChange} required />
          <input className="rounded-md border border-slate-300 px-3 py-2" name="category" placeholder="Category" value={asset.category} onChange={handleChange} required />
          <input className="rounded-md border border-slate-300 px-3 py-2" name="lab_location" placeholder="Lab Location" value={asset.lab_location} onChange={handleChange} required />
          <select className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2" name="status" value={asset.status} onChange={handleChange}>
            <option value="Working">Working</option>
            <option value="Damaged">Damaged</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>
        </div>

        <button className="mt-6 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-400" type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Asset"}
        </button>
      </form>
    </section>
  );
}

export default AddAsset;

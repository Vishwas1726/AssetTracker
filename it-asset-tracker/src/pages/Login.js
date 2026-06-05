import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleQuickFill = (email) => {
    setForm({ email, password: "123" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form);
      navigate("/");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-tr from-slate-50 via-zinc-100 to-violet-50/50 px-4 overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-violet-300/20 blur-[100px] pointer-events-none" />
      <div className="absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-fuchsia-300/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md rounded-2xl bg-white p-8 sm:p-10 shadow-xl shadow-violet-900/5 border border-slate-100 relative z-10 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-900/10">
        <form onSubmit={handleSubmit}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">SYSTEM GATEWAY</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Sign in</h1>
          <p className="mt-2 text-xs text-slate-500">Access the IT Asset Tracking & Management dashboard.</p>

          {error && <div className="mt-5 rounded-lg bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-semibold text-rose-600">{error}</div>}

          <div className="mt-6 space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Email Address
              <input 
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/30 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" 
                name="email" 
                type="email" 
                value={form.email} 
                onChange={handleChange} 
                placeholder="name@company.com"
                required 
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Password
              <input 
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/30 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition-all duration-200 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10" 
                name="password" 
                type="password" 
                value={form.password} 
                onChange={handleChange} 
                placeholder="••••••••"
                required 
              />
            </label>
          </div>

          <button 
            className="mt-6 w-full rounded-xl bg-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition-all duration-200 hover:bg-violet-700 hover:shadow-xl hover:shadow-violet-600/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none" 
            type="submit" 
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Quick Fill section for testers */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3">Quick Sign-in (Password: 123)</p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "Admin", email: "admin@gmail.com", class: "hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200" },
              { label: "Faculty", email: "faculty@gmail.com", class: "hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200" },
              { label: "Technician", email: "technician@gmail.com", class: "hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200" }
            ].map((role) => (
              <button 
                key={role.label} 
                onClick={() => handleQuickFill(role.email)}
                className={`rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 transition-all duration-200 ${role.class}`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

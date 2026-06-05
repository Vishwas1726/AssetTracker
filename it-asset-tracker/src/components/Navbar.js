import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/70 px-6 py-4 backdrop-blur-md sm:px-8 lg:px-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">MANAGEMENT CONSOLE</p>
          <h2 className="mt-0.5 text-base font-extrabold tracking-tight text-slate-900">Operations Panel</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-slate-800">{user?.name || "User"}</p>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{user?.role || "Role"}</p>
          </div>
          
          <button 
            className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" 
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

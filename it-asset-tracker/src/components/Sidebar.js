import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const allNavItems = [
  { label: "Dashboard", to: "/", roles: ["Admin"] },
  { label: "Assets", to: "/assets", roles: ["Admin"] },
  { label: "Add Asset", to: "/add-asset", roles: ["Admin"] },
  { label: "My Requests", to: "/faculty", roles: ["Admin", "Faculty", "Technician"] },
  { label: "Technician", to: "/technician", roles: ["Admin", "Technician"] },
  { label: "Repair Logs", to: "/repair-logs", roles: ["Admin", "Technician"] }
];

function Sidebar() {
  const { user } = useAuth();

  const navItems = allNavItems.filter((item) => !user || item.roles.includes(user.role));

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-zinc-900 bg-zinc-950 px-6 py-8 lg:flex lg:flex-col lg:justify-between">
      <div>
        <div className="px-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">SYSTEM HUB</p>
          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-500 animate-pulse"></span>
            IT Asset Tracker
          </h1>
        </div>

        <nav className="mt-10 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `group flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`mr-2.5 h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                    isActive ? "bg-white scale-125" : "bg-zinc-600 group-hover:bg-violet-400 group-hover:scale-125"
                  }`} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Sidebar Footer / User Info Pin */}
      {user && (
        <div className="rounded-xl bg-zinc-900/50 border border-zinc-900 p-4 mt-auto">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white uppercase">
              {user.name ? user.name[0] : "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-zinc-500 truncate">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;

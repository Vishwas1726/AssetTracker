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
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white px-5 py-6 lg:block">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Portfolio System</p>
        <h1 className="mt-2 text-xl font-bold text-slate-950">IT Asset Tracker</h1>
      </div>

      <nav className="mt-8 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;

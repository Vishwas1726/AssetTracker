import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Assets from "./pages/assets";
import AddAsset from "./pages/AddAsset";
import FacultyDashboard from "./pages/FacultyDashboard";
import ReportIssue from "./pages/ReportIssue";
import TechnicianDashboard from "./pages/TechnicianDashboard";
import RepairLogs from "./pages/RepairLogs";
import Login from "./pages/Login";
import { useAuth } from "./context/AuthContext";

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Sidebar />
      <div className="min-h-screen lg:pl-72">
        <Navbar />
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (user.role === "Technician") return <Navigate to="/technician" replace />;
    if (user.role === "Faculty") return <Navigate to="/faculty" replace />;
    return <Navigate to="/" replace />;
  }

  return <AppLayout>{children}</AppLayout>;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute allowedRoles={['Admin']}><Dashboard /></ProtectedRoute>} />
        <Route path="/assets" element={<ProtectedRoute allowedRoles={['Admin']}><Assets /></ProtectedRoute>} />
        <Route path="/add-asset" element={<ProtectedRoute allowedRoles={['Admin']}><AddAsset /></ProtectedRoute>} />
        <Route path="/faculty" element={<ProtectedRoute allowedRoles={['Admin', 'Faculty', 'Technician']}><FacultyDashboard /></ProtectedRoute>} />
        <Route path="/report-issue" element={<ProtectedRoute allowedRoles={['Admin', 'Faculty', 'Technician']}><ReportIssue /></ProtectedRoute>} />
        <Route path="/technician" element={<ProtectedRoute allowedRoles={['Admin', 'Technician']}><TechnicianDashboard /></ProtectedRoute>} />
        <Route path="/repair-logs" element={<ProtectedRoute allowedRoles={['Admin', 'Technician']}><RepairLogs /></ProtectedRoute>} />
      </Routes>

    </Router>
  );
}

export default App;

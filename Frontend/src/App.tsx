import { Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/SideBar";
import Topbar from "./components/TopBar";
import Dashboard from "./pages/dashboard/Dashboard";
import Projects from "./pages/projects/Projects";
import AllBugs from "./pages/allBugs/AllBugs";
import Reports from "./pages/reports/Reports";
import Settings from "./pages/settings/Settings";
import Notifications from "./pages/notifications/Notifications";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import NotFound from "./pages/notFound/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";
import VerifyEmail from "./components/VerifyEmail";

export default function App() {
  const location = useLocation();

  const authPaths = ["/login", "/register"];
  const isAuthPage = authPaths.includes(location.pathname) || location.pathname.startsWith('/verify-email/');

  return (
    <div className="app">
      {!isAuthPage && <Sidebar />}
      
      <div className={isAuthPage ? "auth-main" : "main"}>
        {!isAuthPage && <Topbar />}
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />

          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/projects" element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          } />
          
          <Route path="/allbugs" element={
            <ProtectedRoute>
              <AllBugs />
            </ProtectedRoute>
          } />
          
          <Route path="/reports" element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          } />
          
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          
          <Route path="/notification" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />

          {/* 404 Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}

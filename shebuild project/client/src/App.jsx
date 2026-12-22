import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "./api.js";
import Dashboard from "./pages/Dashboard.jsx";
import SessionForm from "./pages/SessionForm.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Layout from "./components/Layout.jsx";
import CalendarPage from "./pages/CalendarPage.jsx";
import SubjectsPage from "./pages/SubjectsPage.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import FocusTimerPage from "./pages/FocusTimerPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function ProtectedRoute({ children }) {
  const { token, ready } = useAuth();
  if (!ready) return <div className="loading-screen">Loading your planner…</div>;
  return token ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { token, setSession, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (token && ["/login", "/register"].includes(location.pathname)) navigate("/", { replace: true });
  }, [location.pathname, navigate, token]);

  async function submitAuth(mode, values) {
    const data = await apiRequest(`/auth/${mode}`, {
      method: "POST",
      body: JSON.stringify(values),
    });
    setSession(data);
    navigate("/", { replace: true });
  }

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" onSubmit={(values) => submitAuth("login", values)} />} />
      <Route path="/register" element={<AuthPage mode="register" onSubmit={(values) => submitAuth("register", values)} />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout onLogout={logout} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="focus" element={<FocusTimerPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="sessions/new" element={<SessionForm />} />
        <Route path="sessions/:id/edit" element={<SessionForm />} />
      </Route>
      <Route path="*" element={<Navigate to={token ? "/" : "/login"} replace />} />
    </Routes>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("study-planner-token"));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-planner-user") || "null");
    } catch {
      return null;
    }
  });
  const [ready] = useState(true);

  const setSession = useCallback((data) => {
    localStorage.setItem("study-planner-token", data.token);
    localStorage.setItem("study-planner-user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }, []);

  const updateUser = useCallback((nextUser) => {
    localStorage.setItem("study-planner-user", JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("study-planner-token");
    localStorage.removeItem("study-planner-user");
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ token, user, ready, setSession, updateUser, logout }), [token, user, ready, setSession, updateUser, logout]);
  return (
    <AuthContext.Provider value={value}>
      <AppRoutes />
    </AuthContext.Provider>
  );
}

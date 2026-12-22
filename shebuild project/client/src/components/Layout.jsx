import { BarChart3, BookOpen, BookOpenCheck, CalendarDays, LayoutDashboard, LogOut, Menu, Plus, Timer, UserRound, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../App.jsx";

export default function Layout({ onLogout }) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "S";
  const navigation = [
    { to: "/", label: "My Planner", icon: LayoutDashboard, end: true },
    { to: "/calendar", label: "Calendar", icon: CalendarDays },
    { to: "/subjects", label: "My Subjects", icon: BookOpen },
    { to: "/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/focus", label: "Focus Timer", icon: Timer },
  ];

  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)} aria-label="Smart Study Planner home">
            <span className="brand-mark"><BookOpenCheck size={21} /></span>
            <span>Study<span className="brand-light">Flow</span></span>
          </NavLink>
          <button className="mobile-close icon-button" onClick={(event) => { event.preventDefault(); setMenuOpen(false); }} aria-label="Close menu"><X size={19} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={18} /> <span>{label}</span>
            </NavLink>
          ))}
          <NavLink to="/sessions/new" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item nav-add ${isActive ? "active" : ""}`}>
            <Plus size={18} /> <span>Add a Session</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <UserRound size={18} /> <span>My Profile</span>
          </NavLink>
          <div className="profile-row">
            <div className="avatar">{initial}</div>
            <div className="profile-copy"><strong>{user?.name || "Learner"}</strong><span>{user?.email || "StudyFlow account"}</span></div>
          </div>
          <button className="nav-item logout-link" onClick={onLogout}><LogOut size={18} /> <span>Logout</span></button>
        </div>
      </aside>
      <main className="main-area">
        <button className="mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
        <Outlet />
      </main>
    </div>
  );
}

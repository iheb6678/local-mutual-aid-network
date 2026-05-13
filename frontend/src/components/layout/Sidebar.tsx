import { NavLink } from "react-router-dom";
import {
  HandHeart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageCircle,
  Shield,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.scss";

const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="brand">
        <div>🤝</div>
        <span>Local Aid</span>
      </div>

      <nav>
        <NavLink to="/">
          <LayoutDashboard />
          Dashboard
        </NavLink>

        {user?.role !== "ADMIN" && (
          <NavLink to="/missions">
            <HandHeart />
            Missions
          </NavLink>
        )}

        <NavLink to="/applications">
          <ListChecks />
          Applications
        </NavLink>

        {user?.role !== "ADMIN" && (
          <NavLink to="/messages">
            <MessageCircle />
            Messages
          </NavLink>
        )}

        {user?.role === "ADMIN" && (
          <>
            <NavLink to="/admin/users">
              <Users />
              Users
            </NavLink>

            <NavLink to="/admin/missions">
              <Shield />
              Moderation
            </NavLink>
          </>
        )}
      </nav>

      <section>
        <strong>{user?.fullName}</strong>
        <small>{user?.role}</small>

        <button onClick={logout}>
          <LogOut />
          Logout
        </button>
      </section>
    </aside>
  );
};

export default Sidebar;

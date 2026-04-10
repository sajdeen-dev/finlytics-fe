import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface SidebarItem {
  icon: ReactNode;
  label: string;
  path: string;
  matches: string[];
  roles?: Array<"viewer" | "analyst" | "admin">;
}

const sidebarItems: SidebarItem[] = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    ),
    label: "Dashboard",
    path: "/dashboard",
    matches: ["/dashboard"],
    roles: ["analyst", "admin"],
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="3" width="14" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M1 6.5h14" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M5 1v2.5M11 1v2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M4 9.5h3M4 11.5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
    label: "Records",
    path: "/records",
    matches: ["/records"],
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M2 14c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
    label: "Users",
    path: "/users",
    matches: ["/users"],
    roles: ["admin"],
  },
];

function NavItem({ icon, label, active }: { icon: ReactNode; label: string; active: boolean }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "9px 14px", borderRadius: 10,
      background: active ? "rgba(255,255,255,0.07)" : "transparent",
      borderLeft: active ? "2px solid #4ade80" : "2px solid transparent",
      cursor: "pointer",
      transition: "all .15s",
    }}>
      <span style={{ color: active ? "#4ade80" : "#52525b", flexShrink: 0 }}>{icon}</span>
      <span style={{
        fontSize: 13.5, fontWeight: active ? 600 : 400,
        color: active ? "#f4f4f5" : "#71717a",
        fontFamily: "'DM Sans', sans-serif",
        letterSpacing: "0.01em",
      }}>{label}</span>
    </div>
  );
}

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const visibleItems = sidebarItems.filter((item) =>
    !item.roles || (user?.role && item.roles.includes(user.role))
  );

  const isActive = (item: SidebarItem) =>
    item.matches.includes(location.pathname) ||
    location.pathname.startsWith(item.path + "/");

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : "??";

  const displayName = user?.email?.split("@")[0] ?? "User";
  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{
      width: 220, flexShrink: 0,
      background: "#111113",
      borderRadius: 20,
      padding: "18px 12px",
      display: "flex", flexDirection: "column",
      border: "1px solid #1f1f23",
      height: "fit-content",
      position: "sticky", top: 24,
    }}>

      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 22px" }}>
        <div style={{
          width: 34, height: 34, borderRadius: 10,
          background: "linear-gradient(135deg, #4ade80, #22c55e)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 15, fontWeight: 800, color: "#052e16",
        }}>F</div>
        <span style={{ fontWeight: 700, fontSize: 15, color: "#f4f4f5", letterSpacing: "-0.01em" }}>
          Finlytics
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {visibleItems.map((item) => (
          <div key={item.label} onClick={() => navigate(item.path)}>
            <NavItem icon={item.icon} label={item.label} active={isActive(item)} />
          </div>
        ))}
      </div>

      <div style={{ margin: "20px 0 16px", height: 1, background: "#1f1f23" }} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 700, fontSize: 11,
        }}>{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 12, fontWeight: 600, color: "#e4e4e7",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{displayName}</div>
          <div style={{ fontSize: 11, color: "#52525b" }}>{roleLabel}</div>
        </div>
        <button
          onClick={handleLogout}
          title="Logout"
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "#52525b", padding: 4, borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "color .15s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#52525b")}
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M6 2H3a1 1 0 00-1 1v9a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            <path d="M10 10l3-2.5L10 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M13 7.5H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

import React, { useState, useEffect, useRef } from "react";
import { Bell, User, SignOut, CaretDown, List, X } from "phosphor-react";
import { NavLink, useNavigate } from "react-router-dom";
import { notificationService } from "../services/notification.service";
import "./header.css";

function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
}

export default function Header() {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuMobileOpen, setIsMenuMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [pendingData, setPendingData] = useState(null);
  const notifyRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = decodeToken(token);
      const isExpired = decoded?.exp && Date.now() >= decoded.exp * 1000;
      if (isExpired) {
        handleLogout();
      } else if (decoded?.sub) {
        setUser({
          name: decoded.sub,
          role: decoded.role || "user",
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(decoded.sub)}&background=aa3bff&color=fff`,
        });
      }
    }
    setIsLoading(false);
  }, []);
  useEffect(() => {
    if (user) {
      notificationService
        .checkTasks()
        .then((res) => {
          setPendingData(res.data);
          if (res.data.has_pending) {
            notificationService.sendReminder();
          }
        })
        .catch((e) => console.error("Lỗi đồng bộ thông báo"));
      if ("serviceWorker" in navigator) {
        notificationService.subscribeUser();
      }
    }
  }, [user]);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
      // Đóng popup thông báo
      if (notifyRef.current && !notifyRef.current.contains(e.target)) {
        setIsNotifyOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setIsDropdownOpen(false);
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) return null;

  const NavItems =
    user?.role === "admin"
      ? [
          { path: "/dashboardAD", label: "Dashboard" },
          { path: "/users", label: "Users" },
          { path: "/contentKM", label: "Content" },
          { path: "/deck", label: "Decks" },
          { path: "/analytics", label: "Analytics" },
        ]
      : [
          { path: "/", label: "Home" },
          { path: "/study", label: "Study" },
          { path: "/quiz", label: "Quiz" },
          { path: "/planner", label: "Planning" },
          { path: "/social", label: "Social" },
          { path: "/dashboard", label: "Dashboard" },
        ];

  return (
    <header className="main-header">
      <div className="header-container">
        <div className="logo" onClick={() => navigate("/")}>
          S E F Q S<span></span>
        </div>
        <nav className={`nav-menu ${isMenuMobileOpen ? "mobile-active" : ""}`}>
          {NavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
              onClick={() => setIsMenuMobileOpen(false)}
              style={{color:'white', fontSize:"22px"}}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <div
                className="notification-wrap"
                ref={notifyRef}
                style={{ position: "relative" }}
              >
                <button
                  className="action-icon-btn"
                  onClick={() => setIsNotifyOpen(!isNotifyOpen)}
                >
                  <Bell size={22} />
                  {pendingData?.has_pending && (
                    <span className="notification-badge"></span>
                  )}
                </button>

                {isNotifyOpen && (
                  <div
                    className="user-dropdown notify-dropdown"
                    style={{
                      width: "280px",
                      right: 0,
                      position: "absolute",
                      top: "130%",
                      zIndex: 100,
                    }}
                  >
                    <div className="dropdown-info">
                      <p className="info-name" style={{ color: "#fff" }}>
                        Task Notification
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#aaa" }}>
                        Today: {pendingData?.date}
                      </p>
                    </div>
                    <hr />
                    {pendingData?.has_pending ? (
                      <div
                        className="dropdown-item"
                        style={{
                          cursor: "default",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          gap: "8px",
                        }}
                      >
                        <p style={{ fontSize: "0.85rem", lineHeight: "1.4" }}>
                          You have <b>{pendingData.pending_count}</b> unfinished tasks.
                        </p>
                        <button
                          onClick={() => notificationService.sendReminder()}
                          style={{
                            width: "100%",
                            background: "#aa3bff",
                            border: "none",
                            color: "#fff",
                            padding: "8px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          Gửi lại nhắc nhở Push
                        </button>
                      </div>
                    ) : (
                      <div
                        className="dropdown-item"
                        style={{ color: "#10b981" }}
                      >
                         Congratulations! You have completed all the exercises.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="user-profile-wrap" ref={dropdownRef}>
                <div
                  className="profile-trigger"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <img
                    src={user.avatar}
                    alt="avatar"
                    className="user-avatar"
                    width={30}
                    height={30}
                  />
                  <span className="user-name">{user.name}</span>
                  <CaretDown size={14} weight="bold" color="#ffffff" />
                </div>

                {isDropdownOpen && (
                  <div className="user-dropdown">
                    <div className="dropdown-info">
                      <p className="info-name" style={{ color: "#ffffff" }}>
                        {user.name}
                      </p>
                      <p className="info-role" style={{ color: "#ffffff" }}>
                        {user.role}
                      </p>
                    </div>
                    <hr />
                    <div
                      className="dropdown-item"
                      onClick={() => {
                        navigate("/profile");
                        setIsDropdownOpen(false);
                      }}
                    >
                      <User size={18} /> Profile
                    </div>
                    <div
                      className="dropdown-item logout"
                      onClick={handleLogout}
                    >
                      <SignOut size={18} /> Logout
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              className="btn-login-nav"
              onClick={() => navigate("/login")}
            >
              Sign In
            </button>
          )}
          <button
            className="mobile-toggle"
            onClick={() => setIsMenuMobileOpen(!isMenuMobileOpen)}
          >
            {isMenuMobileOpen ? <X size={28} /> : <List size={28} />}
          </button>
        </div>
      </div>
    </header>
  );
}

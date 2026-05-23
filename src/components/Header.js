import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useNavigate } from "react-router-dom";
import defaultAvatar from "../images/default_avatar.png";
import {
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  UserCircle,
  Bell,
  Target,
  Users,
  Phone,
  Flag,
  Shield,
  LogIn,
} from "lucide-react";
import { fetchNotifications } from "../rtk/slices/NotificationSlice";
import "../css/Header.css";
import logo from "../images/risala.jpg";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../rtk/slices/AuthSlices";
import { uploadUrl } from "../api/axios";
import { isStaff } from "./ProtectedRoute";
import { useLanguage } from "../context/LanguageContext";
import { nav as navI18n } from "../i18n/translations";

const navItems = [
  { id: "activities", textAr: "الأنشطة", textEn: "Activities", Icon: Target, path: "/activities" },
  { id: "team", textAr: "الفريق", textEn: "Team", Icon: Users, path: "/team" },
  { id: "groups", textAr: "الفرق", textEn: "Groups", Icon: Flag, path: "/groups" },
  { id: "leaders", textAr: "القادة", textEn: "Leaders", Icon: Shield, path: "/leaders" },
  { id: "contact", textAr: "انضم إلينا", textEn: "Join us", Icon: Phone, path: "/contact" },
];

const roleLabels = {
  superadmin: { ar: "مشرف عام", en: "Super Admin" },
  moderator: { ar: "مشرف", en: "Moderator" },
  leader: { ar: "قائد", en: "Leader" },
  member: { ar: "عضو", en: "Member" },
};

const getPhotoSrc = (photo) => {
  
  if (!photo) return defaultAvatar;

  if (photo.startsWith("http")) {
    return photo;
  }

  return uploadUrl(photo);
};

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const { summary } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const notifCount = summary?.pendingContacts || 0;
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const profileBtnRef = useRef(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 220 });

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkMode") === "true");
  const { language, setLanguage, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (user && isStaff(user)) {
      dispatch(fetchNotifications());
      const interval = setInterval(() => dispatch(fetchNotifications()), 60000);
      return () => clearInterval(interval);
    }
  }, [user, dispatch]);

  useLayoutEffect(() => {
    if (!dropdownOpen || !profileBtnRef.current) return;

    const updatePosition = () => {
      const rect = profileBtnRef.current.getBoundingClientRect();
      const menuWidth = 240;
      const isRtl = document.documentElement.dir === "rtl";
      let left = isRtl ? rect.left : rect.right - menuWidth;
      left = Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8));
      setMenuPos({
        top: rect.bottom + 8,
        left,
        width: menuWidth,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (!dropdownOpen) return undefined;

    const handlePointerDown = (event) => {
      const inTrigger = profileBtnRef.current?.contains(event.target);
      const inMenu = dropdownRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dropdownOpen]);

  useEffect(() => () => {
    document.body.style.overflow = "auto";
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setDropdownOpen(false);
    closeMenu();
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
    document.body.style.overflow = "auto";
  };

  const handleMenuToggle = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      document.body.style.overflow = next ? "hidden" : "auto";
      return next;
    });
  };

  const avatarFallback = user
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "U")}&background=16a34a&color=fff`
    : null;

  const dropdownMenu =
    user &&
    dropdownOpen &&
    createPortal(
      <div
        id="profile-menu"
        ref={dropdownRef}
        className="profile-dropdown-menu"
        role="menu"
        style={{
          position: "fixed",
          top: menuPos.top,
          left: menuPos.left,
          width: menuPos.width,
          zIndex: 100000,
        }}
      >
        <div className="dropdown-menu-header">
          <strong>{user.name}</strong>
          <small>{user.email}</small>
          <span className="dropdown-role-badge">
            {roleLabels[user.role] ? t(roleLabels[user.role].ar, roleLabels[user.role].en) : user.role}
          </span>
        </div>

        {isStaff(user) && (
          <Link
            to="/dashboard"
            className="dropdown-item"
            role="menuitem"
            onClick={() => setDropdownOpen(false)}
          >
            <LayoutDashboard size={16} className="me-2" />
            {t(navI18n.dashboard.ar, navI18n.dashboard.en)}
          </Link>
        )}

        {user?.role === "member" && (
          <Link
            to="/member-hub"
            className="dropdown-item"
            role="menuitem"
            onClick={() => setDropdownOpen(false)}
          >
            <UserCircle size={16} className="me-2" />
            {t(navI18n.memberHubShort.ar, navI18n.memberHubShort.en)}
          </Link>
        )}
        {user?.role === "leader" && (
          <Link
            to="/my-space"
            className="dropdown-item"
            role="menuitem"
            onClick={() => setDropdownOpen(false)}
          >
            <UserCircle size={16} className="me-2" />
            {t(navI18n.leaderHubShort.ar, navI18n.leaderHubShort.en)}
          </Link>
        )}
        {(user?.role === "leader" || user?.role === "member") && (
          <>
            <Link
              to="/profile"
              className="dropdown-item"
              role="menuitem"
              onClick={() => setDropdownOpen(false)}
            >
              <UserCircle size={16} className="me-2" />
              {t(navI18n.myProfile.ar, navI18n.myProfile.en)}
            </Link>
          </>
        )}

        <button type="button" className="dropdown-item logout" role="menuitem" onClick={handleLogout}>
          <LogOut size={16} className="me-2" />
          {t(navI18n.logout.ar, navI18n.logout.en)}
        </button>
      </div>,
      document.body
    );

  return (
    <header className={`header ${darkMode ? "dark" : ""} ${scrolled ? "scrolled" : ""}`}>
      <div className="container cont">
        <Link to="/" className="brand" onClick={closeMenu}>
          <img src={logo} alt="" className="logo-img" />
          <div className="brand-text">
            <span className="brand-title">
              {language === "ar" ? "كشاف لبنان": "Lebanon Scout"}
            </span>
            <span className="brand-sub">
              {language === "ar" ? "الفرقة الكشفية" : "Scout Troop"}
            </span>
          </div>
        </Link>

        {menuOpen && <div className="overlay active" onClick={closeMenu} aria-hidden="true" />}

        <nav className={`nav ${menuOpen ? "open" : ""}`}>
          <div className="nav-header">
            <button type="button" className="close-menu-btn" onClick={closeMenu} aria-label="إغلاق">
              <X size={24} />
            </button>
          </div>

          <div className="nav-content">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                onClick={closeMenu}
              >
                <item.Icon size={17} strokeWidth={1.75} className="nav-icon" />
                <span className="nav-text">{language === "ar" ? item.textAr : item.textEn}</span>
              </NavLink>
            ))}
            {user && isStaff(user) && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                onClick={closeMenu}
              >
                <LayoutDashboard size={17} strokeWidth={1.75} className="nav-icon" />
                <span className="nav-text">{t(navI18n.dashboard.ar, navI18n.dashboard.en)}</span>
              </NavLink>
            )}
            {user?.role === "member" && (
              <NavLink
                to="/member-hub"
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                onClick={closeMenu}
              >
                <UserCircle size={17} strokeWidth={1.75} className="nav-icon" />
                <span className="nav-text">{t(navI18n.memberHubShort.ar, navI18n.memberHubShort.en)}</span>
              </NavLink>
            )}
            {user?.role === "leader" && (
              <NavLink
                to="/my-space"
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                onClick={closeMenu}
              >
                <UserCircle size={17} strokeWidth={1.75} className="nav-icon" />
                <span className="nav-text">{t(navI18n.leaderHubShort.ar, navI18n.leaderHubShort.en)}</span>
              </NavLink>
            )}
          </div>

          <div className="mobile-actions">
            <button
              type="button"
              className="mobile-action-btn"
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            >
              <span>{language === "ar" ? "EN" : "عربي"}</span>
            </button>
            <button type="button" onClick={() => setDarkMode((p) => { localStorage.setItem("darkMode", !p); return !p; })} className="mobile-action-btn">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span>{darkMode ? (language === "ar" ? "وضع النهار" : "Light mode") : (language === "ar" ? "وضع الليل" : "Dark mode")}</span>
            </button>

            {user ? (
              <>
                <div className="mobile-action-btn user-btn">
                  <img src={getPhotoSrc(user.photo)} alt="" className="mobile-user-photo" />
                  <span>{user.name}</span>
                </div>
                {isStaff(user) && (
                  <Link to="/dashboard" className="mobile-action-btn" onClick={closeMenu}>
                    <LayoutDashboard size={18} />
                    <span>لوحة التحكم</span>
                  </Link>
                )}
                {user.role === "member" && (
                  <Link to="/member-hub" className="mobile-action-btn" onClick={closeMenu}>
                    <UserCircle size={18} />
                    <span>{t(navI18n.memberHubShort.ar, navI18n.memberHubShort.en)}</span>
                  </Link>
                )}
                {user.role === "leader" && (
                  <Link to="/my-space" className="mobile-action-btn" onClick={closeMenu}>
                    <UserCircle size={18} />
                    <span>{t(navI18n.leaderHubShort.ar, navI18n.leaderHubShort.en)}</span>
                  </Link>
                )}
                <button type="button" className="mobile-logout-btn" onClick={handleLogout}>
                  <LogOut size={18} className="me-2" />
                  {t(navI18n.logout.ar, navI18n.logout.en)}
                </button>
              </>
            ) : (
              <Link to="/login" className="mobile-action-btn" onClick={closeMenu}>
                <LogIn size={18} />
                <span>{t(navI18n.login.ar, navI18n.login.en)}</span>
              </Link>
            )}
          </div>
        </nav>

        <div className="actions">
          {user && isStaff(user) && notifCount > 0 && (
            <Link to="/dashboard" className="icon-btn header-notif-btn" title="إشعارات">
              <Bell size={20} />
              <span className="header-notif-badge">{notifCount}</span>
            </Link>
          )}
          {/* <button type="button" onClick={() => setDarkMode((p) => { localStorage.setItem("darkMode", !p); return !p; })} className="icon-btn" aria-label="الوضع">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button> */}

          <button type="button" onClick={() => setLanguage(language === "ar" ? "en" : "ar")} className="lang-btn">
            {language === "ar" ? "EN" : "عربي"}
          </button>

          {user ? (
            <div className={`profile-dropdown ${dropdownOpen ? "is-open" : ""}`}>
              <button
                ref={profileBtnRef}
                type="button"
                className="profile-btn"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-controls="profile-menu"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDropdownOpen((prev) => !prev);
                }}
              >
                <img
                  src={getPhotoSrc(user.photo) || avatarFallback}
                  alt={user.name}
                  className="user-photo"
                />
                <span className="user-name">{user.name}</span>
                <ChevronDown size={16} className={`dropdown-icon ${dropdownOpen ? "rotated" : ""}`} />
              </button>
              {dropdownMenu}
            </div>
          ) : (
            <Link to="/login" className="login-btn">
              {t(navI18n.login.ar, navI18n.login.en)}
            </Link>
          )}

          {!menuOpen && (
            <button type="button" onClick={handleMenuToggle} className="menu-btn" aria-label="القائمة">
              <Menu size={24} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

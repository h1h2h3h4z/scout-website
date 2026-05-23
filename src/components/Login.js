import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Flame, Mountain, Shield, Crown, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { login, clearLoginError } from "../rtk/slices/AuthSlices";
import { useDispatch, useSelector } from "react-redux";
import FormAlert from "./FormAlert";
import { getErrorMessage } from "../utils/apiError";
import { AppButton } from "./ui/PageLayout";
import "../css/Login.css";

const ROLE_OPTIONS = [
  { value: "member", label: "عضو", icon: Flame },
  { value: "leader", label: "قائد", icon: Mountain },
  { value: "moderator", label: "مشرف", icon: Shield },
  { value: "superadmin", label: "مشرف عام", icon: Crown },
];

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loginError } = useSelector((state) => state.auth);

  const activeRole = ROLE_OPTIONS.find((r) => r.value === role) || ROLE_OPTIONS[0];
  const RoleIcon = activeRole.icon;

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await dispatch(login({ email, password, role }));
      if (result.meta.requestStatus !== "fulfilled") return;

      if (role === "superadmin" || role === "moderator") {
        navigate("/dashboard");
      } else if (role === "member") {
        navigate("/member-hub");
      } else if (role === "leader") {
        navigate("/my-space");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page app-page" dir="rtl">
      <div className="login-page__mesh" aria-hidden />

      <AppButton
        variant="ghost"
        size="sm"
        className="login-back"
        icon={ArrowRight}
        onClick={() => navigate(-1)}
      >
        رجوع
      </AppButton>

      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="login-header">
          <div className="logo-container">
            <RoleIcon size={32} />
          </div>
          <h1 className="login-title">تسجيل الدخول</h1>
          <p className="login-subtitle">مرحباً بعودتك — أدخل بياناتك للمتابعة</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <FormAlert
            variant="danger"
            message={loginError ? getErrorMessage(loginError, "فشل تسجيل الدخول") : null}
            onClose={() => dispatch(clearLoginError())}
          />

          <div className="login-role-grid">
            {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`login-role-btn ${role === value ? "is-active" : ""}`}
                onClick={() => setRole(value)}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="email">
              <Mail size={16} />
              البريد الإلكتروني
            </label>
            <input
              type="email"
              id="email"
              className="form-control form-control-lg"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (loginError) dispatch(clearLoginError());
              }}
              placeholder="example@domain.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="password">
              <Shield size={16} />
              كلمة المرور
            </label>
            <div className="login-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                className="form-control form-control-lg"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (loginError) dispatch(clearLoginError());
                }}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "إخفاء" : "إظهار"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            className="login-submit"
            disabled={isLoading}
          >
            {isLoading ? "جاري الدخول..." : "تسجيل الدخول"}
          </AppButton>
        </form>

        <div className="login-footer-links">
          <Link to="/forgot-password">نسيت كلمة المرور؟</Link>
          <p>
            <Link to="/contact">ليس لديك حساب؟ تواصل معنا للانضمام</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;

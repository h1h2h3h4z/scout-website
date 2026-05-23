import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import "../../css/ui.css";

const pageVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

export function PageLayout({
  title,
  subtitle,
  badge,
  actions,
  children,
  className = "",
  narrow = false,
  hero = false,
}) {
  const { isAr } = useLanguage();
  return (
    <motion.div
      className={`app-page ui-page ${hero ? "ui-page--hero" : ""} ${className}`}
      dir={isAr ? "rtl" : "ltr"}
      initial="hidden"
      animate="visible"
      variants={pageVariants}
    >
      <div className={`container ${narrow ? "ui-container--narrow" : ""}`}>
        {(title || subtitle || actions) && (
          <header className="ui-page-header">
            <div className="ui-page-header__text">
              {badge && <span className="ui-badge">{badge}</span>}
              {title && <h1 className="ui-page-title">{title}</h1>}
              {subtitle && <p className="ui-page-subtitle">{subtitle}</p>}
            </div>
            {actions && <div className="ui-page-actions">{actions}</div>}
          </header>
        )}
        {children}
      </div>
    </motion.div>
  );
}

export function AppButton({
  to,
  href,
  variant = "primary",
  size = "md",
  icon: Icon,
  children,
  className = "",
  ...props
}) {
  const cls = `ui-btn ui-btn--${variant} ui-btn--${size} ${className}`.trim();
  const content = (
    <>
      {Icon && <Icon size={size === "sm" ? 16 : 18} />}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cls} {...props}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} target="_blank" rel="noreferrer" {...props}>
        {content}
      </a>
    );
  }
  return (
    <button type={props.type || "button"} className={cls} {...props}>
      {content}
    </button>
  );
}

export function GlassCard({ className = "", children, glow = false, padding = true }) {
  return (
    <div className={`ui-glass-card ${glow ? "ui-glass-card--glow" : ""} ${padding ? "" : "ui-glass-card--flat"} ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ title, value, icon: Icon, color = "green", trend }) {
  return (
    <div className={`ui-stat-card ui-stat-card--${color}`}>
      <div className="ui-stat-card__icon">
        {Icon ? <Icon size={22} /> : null}
      </div>
      <div className="ui-stat-card__body">
        <span className="ui-stat-card__label">{title}</span>
        <strong className="ui-stat-card__value">{value}</strong>
        {trend != null && <small className="ui-stat-card__trend">{trend}</small>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="ui-empty">
      {Icon && (
        <div className="ui-empty__icon">
          <Icon size={40} />
        </div>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function FeatureTile({ to, icon: Icon, title, description, color = "green" }) {
  return (
    <Link to={to} className={`ui-feature-tile ui-feature-tile--${color}`}>
      <div className="ui-feature-tile__glow" />
      <div className="ui-feature-tile__icon">
        <Icon size={28} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="ui-feature-tile__cta">اكتشف المزيد ←</span>
    </Link>
  );
}

export function SectionLabel({ children }) {
  return <span className="ui-section-label">{children}</span>;
}

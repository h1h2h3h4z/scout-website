import { Alert } from 'react-bootstrap';
import { FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

const icons = {
  danger: FiAlertCircle,
  success: FiCheckCircle,
  info: FiInfo,
  warning: FiAlertCircle,
};

export default function FormAlert({ variant = 'danger', message, onClose, className = '' }) {
  if (!message) return null;

  const Icon = icons[variant] || FiAlertCircle;
  const text = typeof message === 'string' ? message : String(message);

  return (
    <Alert
      variant={variant}
      dismissible={!!onClose}
      onClose={onClose}
      className={`form-alert-banner d-flex align-items-center gap-2 mb-3 ${className}`}
      dir="rtl"
    >
      <Icon size={20} className="flex-shrink-0" />
      <span className="mb-0">{text}</span>
    </Alert>
  );
}

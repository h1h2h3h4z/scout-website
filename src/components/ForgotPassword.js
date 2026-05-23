import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { PageLayout, AppButton, GlassCard } from './ui/PageLayout';
import FormAlert from './FormAlert';
import { Flame, Mountain, Shield, Crown } from 'lucide-react';

const ROLES = [
  { value: 'member', label: 'عضو', icon: Flame },
  { value: 'leader', label: 'قائد', icon: Mountain },
  { value: 'moderator', label: 'مشرف', icon: Shield },
  { value: 'superadmin', label: 'مشرف عام', icon: Crown },
];

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetToken(null);
    try {
      const res = await api.post('/Auth/forgot-password', { email, role });
      setResetToken(res.data.resetToken);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="نسيت كلمة المرور" subtitle="أدخل بريدك ودورك لاستلام رمز الاستعادة" narrow>
      <GlassCard>
        <FormAlert variant="danger" message={error} onClose={() => setError(null)} />
        {resetToken ? (
          <div>
            <p className="alert alert-success">
              تم إنشاء رمز الاستعادة (صالح ساعة واحدة). انسخه واستخدمه في صفحة إعادة التعيين.
            </p>
            <code className="d-block p-3 mb-3 user-select-all" style={{ wordBreak: 'break-all' }}>
              {resetToken}
            </code>
            <AppButton
              variant="primary"
              onClick={() =>
                navigate(`/reset-password?email=${encodeURIComponent(email)}&role=${role}&token=${resetToken}`)
              }
            >
              متابعة لإعادة التعيين
            </AppButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="login-role-grid mb-3">
              {ROLES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={`login-role-btn ${role === value ? 'is-active' : ''}`}
                  onClick={() => setRole(value)}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
            <div className="mb-3">
              <label className="form-label">البريد الإلكتروني</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <AppButton type="submit" variant="primary" className="w-100 mb-2" disabled={loading}>
              {loading ? 'جاري الإرسال...' : 'إرسال رمز الاستعادة'}
            </AppButton>
          </form>
        )}
        <Link to="/login" className="d-block text-center mt-3">
          العودة لتسجيل الدخول
        </Link>
      </GlassCard>
    </PageLayout>
  );
}

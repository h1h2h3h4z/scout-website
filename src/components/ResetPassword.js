import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { PageLayout, AppButton, GlassCard } from './ui/PageLayout';
import FormAlert from './FormAlert';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: params.get('email') || '',
    role: params.get('role') || 'member',
    token: params.get('token') || '',
    newPassword: '',
    confirm: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/Auth/reset-password', {
        email: form.email,
        role: form.role,
        token: form.token,
        newPassword: form.newPassword,
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'فشل إعادة التعيين');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="إعادة تعيين كلمة المرور" narrow>
      <GlassCard>
        <FormAlert variant="danger" message={error} onClose={() => setError(null)} />
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">البريد</label>
            <input
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">الدور</label>
            <select
              className="form-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="member">عضو</option>
              <option value="leader">قائد</option>
              <option value="moderator">مشرف</option>
              <option value="superadmin">مشرف عام</option>
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label">رمز الاستعادة</label>
            <input
              className="form-control"
              value={form.token}
              onChange={(e) => setForm({ ...form, token: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">كلمة المرور الجديدة</label>
            <input
              type="password"
              className="form-control"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              minLength={6}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">تأكيد كلمة المرور</label>
            <input
              type="password"
              className="form-control"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              required
            />
          </div>
          <AppButton type="submit" variant="primary" className="w-100" disabled={loading}>
            {loading ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
          </AppButton>
        </form>
        <Link to="/login" className="d-block text-center mt-3">
          تسجيل الدخول
        </Link>
      </GlassCard>
    </PageLayout>
  );
}

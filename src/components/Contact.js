import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Send, CheckCircle, Users, Shield, Heart } from 'lucide-react';
import { submitContact, clearContactMessage } from '../rtk/slices/ContactSlice';
import { PageLayout, GlassCard, AppButton } from './ui/PageLayout';
import FormAlert from './FormAlert';
import { getErrorMessage } from '../utils/apiError';

const GROUPS = ['كشافة', 'دفاع مدني', 'مرشدات', 'جوالة'];

const PERKS = [
  { icon: Users, text: 'فرق متخصصة: كشافة، مرشدات، جوالة، دفاع مدني' },
  { icon: Shield, text: 'بيئة آمنة تحت إشراف قادة مؤهلين' },
  { icon: Heart, text: 'أنشطة تربوية تبني الشخصية والانتماء' },
];

export default function Contact() {
  const dispatch = useDispatch();
  const { loading, error, successMessage } = useSelector((state) => state.contact);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    preferred_group: '',
    message: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(
      submitContact({
        ...form,
        age: form.age ? parseInt(form.age, 10) : null,
      })
    ).then((result) => {
      if (result.meta.requestStatus === 'fulfilled') {
        setForm({
          name: '',
          phone: '',
          email: '',
          age: '',
          preferred_group: '',
          message: '',
        });
      }
    });
  };

  return (
    <PageLayout
      title="انضم إلينا"
      subtitle="املأ النموذج وسيتواصل معك أحد قادة الفرقة"
      badge="التسجيل"
      narrow
    >
      <div className="ui-contact-layout">
        <GlassCard className="ui-contact-info" glow>
          <h2>لماذا تنضم؟</h2>
          <p className="text-muted mb-0">
            انضم إلى عائلة كشفية تبني قيم الانتماء والعمل الجماعي والقيادة الإيجابية.
          </p>
          <ul className="ui-contact-perks">
            {PERKS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={18} />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard>
            {successMessage && (
              <FormAlert
                variant="success"
                message={successMessage}
                onClose={() => dispatch(clearContactMessage())}
              />
            )}
            {error && (
              <FormAlert
                variant="danger"
                message={getErrorMessage(error, 'حدث خطأ')}
                onClose={() => dispatch(clearContactMessage())}
              />
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-medium">الاسم الكامل *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control form-control-lg"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">رقم الهاتف *</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control form-control-lg"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">البريد الإلكتروني</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control form-control-lg"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">العمر</label>
                  <input
                    type="number"
                    name="age"
                    min="6"
                    max="25"
                    className="form-control form-control-lg"
                    value={form.age}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-medium">الفرقة المفضلة</label>
                  <select
                    name="preferred_group"
                    className="form-select form-select-lg"
                    value={form.preferred_group}
                    onChange={handleChange}
                  >
                    <option value="">اختر فرقة...</option>
                    {GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label fw-medium">رسالة (اختياري)</label>
                  <textarea
                    name="message"
                    rows={4}
                    className="form-control form-control-lg"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="لماذا تريد الانضمام؟"
                  />
                </div>
                <div className="col-12 text-center mt-2">
                  <AppButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    icon={successMessage ? CheckCircle : Send}
                    disabled={loading}
                  >
                    {loading ? 'جاري الإرسال...' : 'إرسال الطلب'}
                  </AppButton>
                </div>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </PageLayout>
  );
}

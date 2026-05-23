import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyProfile, updateMyProfile } from '../rtk/slices/MemberSlice';
import { setUserFromLocalStorage } from '../rtk/slices/AuthSlices';
import { PageLayout, AppButton, GlassCard } from './ui/PageLayout';
import FormAlert from './FormAlert';
import { uploadUrl } from '../api/axios';
import profile from '../images/imageprofile.jpg';
import { Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

export default function MemberProfile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', birthdate: '', password: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    dispatch(fetchMyProfile())
      .unwrap()
      .then((data) => {
        setProfileData(data);
        setForm({
          name: data.name || '',
          phone: data.phone || '',
          birthdate: data.birthdate ? String(data.birthdate).slice(0, 10) : '',
          password: '',
        });
        setPreview(data.photo ? uploadUrl(data.photo) : null);
      })
      .catch((e) => setError(e))
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const fd = new FormData();
    if (form.name) fd.append('name', form.name);
    if (form.phone) fd.append('phone', form.phone);
    if (form.birthdate) fd.append('birthdate', form.birthdate);
    if (form.password) fd.append('password', form.password);
    if (file) fd.append('file', file);

    try {
      const updated = await dispatch(updateMyProfile(fd)).unwrap();
      setProfileData(updated);
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      const next = {
        ...stored,
        name: updated.name,
        photo: updated.photo,
      };
      localStorage.setItem('user', JSON.stringify(next));
      dispatch(setUserFromLocalStorage(next));
      toast.success('تم حفظ التعديلات');
      setForm((f) => ({ ...f, password: '' }));
    } catch (err) {
      setError(typeof err === 'string' ? err : 'فشل الحفظ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageLayout title="ملفي الشخصي" badge="حسابي">
        <Loader2 className="spin-icon" size={36} />
      </PageLayout>
    );
  }

  const isLeader = user?.role === 'leader';

  return (
    <PageLayout
      title="ملفي الشخصي"
      subtitle={isLeader ? 'بيانات القائد وفرقتك' : 'بياناتك في الفرقة'}
      badge="حسابي"
    >
      <div className="row g-4">
        <div className="col-lg-4">
          <GlassCard>
            <div className="text-center">
              <img
                src={preview || uploadUrl(profileData?.photo) || profile}
                alt=""
                className="rounded-circle mb-3"
                style={{ width: 120, height: 120, objectFit: 'cover' }}
              />
              <h4 className="mb-1">{profileData?.name}</h4>
              <p className="text-muted mb-0">{user?.email}</p>
              {profileData?.group_name && (
                <span className="ui-badge mt-2 d-inline-block">فرقة {profileData.group_name}</span>
              )}
              {isLeader && profileData?.group_name && (
                <p className="small text-muted mt-2">قائد فرقة {profileData.group_name}</p>
              )}
              {!isLeader && profileData?.leader_name && (
                <p className="small text-muted mt-2">القائد: {profileData.leader_name}</p>
              )}
            </div>
          </GlassCard>
        </div>

        <div className="col-lg-8">
          <GlassCard>
            <FormAlert variant="danger" message={error} onClose={() => setError(null)} />
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">الاسم</label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">الهاتف</label>
                  <input
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">تاريخ الميلاد</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.birthdate}
                    onChange={(e) => setForm({ ...form, birthdate: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">صورة جديدة</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => {
                      const f = e.target.files[0];
                      if (f) {
                        setFile(f);
                        setPreview(URL.createObjectURL(f));
                      }
                    }}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">كلمة مرور جديدة (اختياري)</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    minLength={6}
                    placeholder="اتركه فارغاً إن لم تُرد التغيير"
                  />
                </div>
                <div className="col-12">
                  <AppButton type="submit" variant="primary" disabled={saving}>
                    {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                  </AppButton>
                </div>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </PageLayout>
  );
}

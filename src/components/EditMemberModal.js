import { useEffect, useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { fetchMemberById, updateMember } from '../rtk/slices/MemberSlice';
import FormAlert from './FormAlert';
import { toast } from 'react-toastify';

export default function EditMemberModal({ memberId, groupName, show, onClose, onSaved }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    birthdate: '',
    category: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!show || !memberId) return;
    setLoading(true);
    dispatch(fetchMemberById(memberId))
      .unwrap()
      .then((m) => {
        setForm({
          name: m.name || '',
          phone: m.phone || '',
          email: m.email || '',
          birthdate: m.birthdate ? String(m.birthdate).slice(0, 10) : '',
          category: m.group_name || groupName || '',
        });
      })
      .catch((e) => setError(e))
      .finally(() => setLoading(false));
  }, [show, memberId, dispatch, groupName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('phone', form.phone);
    fd.append('email', form.email);
    fd.append('birthdate', form.birthdate);
    fd.append('category', form.category);
    if (file) fd.append('file', file);

    try {
      await dispatch(updateMember({ id: memberId, formData: fd })).unwrap();
      toast.success('تم تحديث العضو');
      onSaved?.();
      onClose();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'فشل التحديث');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered dir="rtl">
      <Modal.Header closeButton>
        <Modal.Title>تعديل عضو</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <p className="text-muted">جاري التحميل...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <FormAlert variant="danger" message={error} onClose={() => setError(null)} />
            <div className="mb-3">
              <label className="form-label">الاسم</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">الهاتف</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">البريد</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">تاريخ الميلاد</label>
              <input
                type="date"
                className="form-control"
                value={form.birthdate}
                onChange={(e) => setForm({ ...form, birthdate: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">الفرقة</label>
              <input className="form-control" value={form.category} readOnly />
            </div>
            <div className="mb-3">
              <label className="form-label">صورة (اختياري)</label>
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
            <Button type="submit" variant="success" disabled={saving}>
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
}

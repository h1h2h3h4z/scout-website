import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAnnouncements,
  postAnnouncement,
  removeAnnouncement,
} from '../rtk/slices/AnnouncementSlice';
import { GlassCard, AppButton } from './ui/PageLayout';
import FormAlert from './FormAlert';
import { formatDateAr, formatDateTimeAr } from '../utils/formatDate';
import { toast } from 'react-toastify';
import { useLanguage } from '../context/LanguageContext';
import { leaderAnnouncements as la } from '../i18n/translations';

export default function LeaderAnnouncements() {
  const dispatch = useDispatch();
  const { list } = useSelector((state) => state.announcements);
  const { t, isAr } = useLanguage();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatDateTime = (date) => {
    if (!date) return '';
    if (isAr) return formatDateTimeAr(date);
    return new Date(date).toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  useEffect(() => {
    dispatch(fetchAnnouncements());
  }, [dispatch]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError(t(la.required.ar, la.required.en));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await dispatch(postAnnouncement({ title, body, is_pinned: pinned })).unwrap();
      toast.success(t(la.published.ar, la.published.en));
      setTitle('');
      setBody('');
      setPinned(false);
    } catch (err) {
      setError(typeof err === 'string' ? err : t(la.publishFailed.ar, la.publishFailed.en));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm(t(la.confirmDelete.ar, la.confirmDelete.en))) {
      dispatch(removeAnnouncement(id));
    }
  };

  return (
    <GlassCard className="mb-4">
      <div className="ui-glass-card__header">
        <h5>{t(la.title.ar, la.title.en)}</h5>
      </div>
      <div className="ui-glass-card__body">
        <FormAlert variant="danger" message={error} onClose={() => setError(null)} />
        <form onSubmit={handlePost} className="mb-4">
          <div className="mb-2">
            <input
              className="form-control"
              placeholder={t(la.titlePlaceholder.ar, la.titlePlaceholder.en)}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="mb-2">
            <textarea
              className="form-control"
              rows={3}
              placeholder={t(la.bodyPlaceholder.ar, la.bodyPlaceholder.en)}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <label className="d-flex align-items-center gap-2 mb-2 small text-muted">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            {t(la.pinLabel.ar, la.pinLabel.en)}
          </label>
          <AppButton type="submit" variant="primary" size="sm" disabled={loading}>
            {loading
              ? t(la.publishing.ar, la.publishing.en)
              : t(la.publish.ar, la.publish.en)}
          </AppButton>
        </form>

        {list?.length > 0 && (
          <div>
            <h6 className="text-muted mb-2">{t(la.previous.ar, la.previous.en)}</h6>
            {list.map((ann) => (
              <article key={ann.id} className={`ann-card ${ann.is_pinned ? 'is-pinned' : ''}`}>
                <div className="d-flex justify-content-between align-items-start">
                  <h6 className="mb-1">{ann.title}</h6>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(ann.id)}
                  >
                    {t(la.delete.ar, la.delete.en)}
                  </button>
                </div>
                <p>{ann.body}</p>
                <time>{formatDateTime(ann.created_at)}</time>
              </article>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getActivityById,
  getActivities,
  getActivityCards,
  deleteActivity,
  updateActivity,
  clearCurrentActivity,
} from '../rtk/slices/ActivitieSlices';
import { uploadUrl } from '../api/axios';
import { isStaff, canManageActivities } from './ProtectedRoute';
import { Spinner, Modal, Button, Form } from 'react-bootstrap';
import {
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiArrowRight,
  FiClock,
  FiShare2,
  FiDownload,
  FiPrinter,
  FiExternalLink,
} from 'react-icons/fi';
import { formatDateAr, formatDateTimeAr } from '../utils/formatDate';
import { getErrorMessage } from '../utils/apiError';
import FormAlert from './FormAlert';
import ActivityCardPanel from './ActivityCardPanel';
import ActivityGallery from './ActivityGallery';
import { useLanguage } from '../context/LanguageContext';
import { activitiesI18n as act } from '../i18n/translations';
import {
  getActivityStatus,
  daysUntil,
  mapsUrl,
  downloadIcs,
  shareActivity,
  getRelatedActivities,
} from '../utils/activityHelpers';
import { toast } from 'react-toastify';
import '../css/ActivityPages.css';

export default function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentActivity, activities, activityCards, activityLoading, activityError } =
    useSelector((state) => state.activity);
  const { t, isAr } = useLanguage();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editError, setEditError] = useState(null);

  useEffect(() => {
    dispatch(getActivityById(id));
    dispatch(getActivities());
    return () => dispatch(clearCurrentActivity());
  }, [dispatch, id]);

  useEffect(() => {
    if (currentActivity) {
      setEditForm({
        title: currentActivity.title,
        description: currentActivity.description,
        date: currentActivity.date?.split('T')[0] || currentActivity.date,
        location: currentActivity.location,
        participants_count: currentActivity.participants_count,
        activity_card_id: currentActivity.activity_card_id
          ? String(currentActivity.activity_card_id)
          : '',
      });
      setPhotoIndex(0);
    }
  }, [currentActivity]);

  useEffect(() => {
    if (showEdit && canManageActivities(user)) {
      dispatch(getActivityCards());
    }
  }, [showEdit, dispatch, user]);

  const formatDate = (date) => {
    if (!date) return '';
    if (isAr) return formatDateAr(date);
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (date) => {
    if (!date) return '';
    if (isAr) return formatDateTimeAr(date);
    return new Date(date).toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const statusLabels = useMemo(
    () => ({
      upcoming: t(act.statusUpcoming.ar, act.statusUpcoming.en),
      today: t(act.statusToday.ar, act.statusToday.en),
      past: t(act.statusPast.ar, act.statusPast.en),
    }),
    [t]
  );

  const related = useMemo(
    () => getRelatedActivities(activities, currentActivity, 3),
    [activities, currentActivity]
  );

  const handleDelete = () => {
    if (window.confirm(t(act.deleteConfirm.ar, act.deleteConfirm.en))) {
      dispatch(deleteActivity(id)).then(() => navigate('/activities'));
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editForm.activity_card_id) {
      setEditError(t(act.cardRequired.ar, act.cardRequired.en));
      return;
    }
    setEditError(null);
    dispatch(
      updateActivity({
        id,
        data: {
          ...editForm,
          activity_card_id: editForm.activity_card_id,
          participants_count: Number(editForm.participants_count) || 0,
        },
      })
    ).then((res) => {
      if (res.meta.requestStatus === 'fulfilled') {
        setShowEdit(false);
      } else {
        setEditError(getErrorMessage(res.payload, 'فشل التحديث'));
      }
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    const result = await shareActivity(currentActivity, url);
    if (result === 'copied') toast.success(t(act.linkCopied.ar, act.linkCopied.en));
    else if (result === 'failed') toast.error(t(act.shareFailed.ar, act.shareFailed.en));
  };

  const handleCalendar = () => {
    if (!downloadIcs(currentActivity)) {
      toast.error(t(act.shareFailed.ar, act.shareFailed.en));
    }
  };

  const handleMaps = () => {
    const url = mapsUrl(currentActivity?.location);
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  const status = currentActivity ? getActivityStatus(currentActivity.date) : null;
  const days = currentActivity ? daysUntil(currentActivity.date) : null;

  const statusHint = () => {
    if (status === 'today') return statusLabels.today;
    if (status === 'upcoming' && days != null && days > 0) {
      return `${t(act.inDays.ar, act.inDays.en)} ${days} ${t(act.days.ar, act.days.en)}`;
    }
    if (status === 'past' && days != null && days < 0) {
      return `${Math.abs(days)} ${t(act.days.ar, act.days.en)} ${t(act.ago.ar, act.ago.en)}`;
    }
    return statusLabels[status] || '';
  };

  if (activityLoading && !currentActivity) {
    return (
      <div className="activity-detail-page text-center py-5" dir={isAr ? 'rtl' : 'ltr'}>
        <Spinner animation="border" style={{ color: '#16a34a' }} />
        <p className="mt-3 text-muted">{t(act.loading.ar, act.loading.en)}</p>
      </div>
    );
  }

  if (!currentActivity && !activityLoading) {
    return (
      <div className="activity-detail-page container py-5" dir={isAr ? 'rtl' : 'ltr'}>
        <FormAlert
          variant="danger"
          message={getErrorMessage(activityError, t(act.notFound.ar, act.notFound.en))}
        />
        <Link to="/activities" className="activity-detail-page__back">
          <FiArrowRight /> {t(act.back.ar, act.back.en)}
        </Link>
      </div>
    );
  }

  const photos = currentActivity.photos || [];
  const mainPhoto =
    photos.length > 0
      ? uploadUrl(photos[photoIndex])
      : 'https://via.placeholder.com/800x400?text=Scout+Activity';

  return (
    <div
      className="activity-detail-page app-page activity-detail-page--printable"
      dir={isAr ? 'rtl' : 'ltr'}
      id="activity-print-area"
    >
      <div className="container">
        <Link to="/activities" className="activity-detail-page__back no-print">
          <FiArrowRight /> {t(act.back.ar, act.back.en)}
        </Link>

        <FormAlert variant="danger" message={activityError ? getErrorMessage(activityError) : null} />

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="activity-detail-card">
              <button
                type="button"
                className="activity-detail-card__image-btn"
                onClick={() => photos.length && setLightboxOpen(true)}
                disabled={!photos.length}
              >
                <img src={mainPhoto} alt={currentActivity.title} className="activity-detail-card__image" />
              </button>
              {photos.length > 0 && (
                <ActivityGallery
                  photos={photos}
                  title={currentActivity.title}
                  index={photoIndex}
                  onIndexChange={setPhotoIndex}
                  lightboxOpen={lightboxOpen}
                  onLightboxOpen={() => setLightboxOpen(true)}
                  onLightboxClose={() => setLightboxOpen(false)}
                  expandLabel={t(act.galleryExpand.ar, act.galleryExpand.en)}
                />
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="activity-detail-sidebar">
              <div className="activity-detail-badges">
                {status && (
                  <span className={`activity-status-pill activity-status-pill--${status}`}>
                    {statusLabels[status]}
                  </span>
                )}
                {currentActivity.category && (
                  <span className="badge bg-success">{currentActivity.category}</span>
                )}
              </div>
              {statusHint() && status !== 'today' && (
                <p className="activity-status-hint text-muted small mb-2">{statusHint()}</p>
              )}

              <h1>{currentActivity.title}</h1>
              <p className="text-secondary lh-lg activity-detail-description">
                {currentActivity.description}
              </p>

              <ul className="activity-meta-list">
                <li>
                  <FiCalendar className="text-success" />
                  {formatDate(currentActivity.date)}
                </li>
                {currentActivity.created_at && (
                  <li>
                    <FiClock />
                    {t(act.added.ar, act.added.en)}: {formatDateTime(currentActivity.created_at)}
                  </li>
                )}
                <li>
                  <FiMapPin className="text-danger" />
                  {currentActivity.location}
                </li>
                <li>
                  <FiUsers className="text-primary" />
                  {currentActivity.participants_count}{' '}
                  {t(act.participants.ar, act.participants.en)}
                </li>
              </ul>

              {!isStaff(user) && currentActivity.card_title && (
                <p className="small text-muted mt-3 mb-0">
                  {t(act.linkedCard.ar, act.linkedCard.en)}:{' '}
                  <strong>{currentActivity.card_title}</strong>
                </p>
              )}

              <div className="activity-action-bar no-print">
                <button type="button" className="activity-action-btn" onClick={handleShare}>
                  <FiShare2 /> {t(act.share.ar, act.share.en)}
                </button>
                <button type="button" className="activity-action-btn" onClick={handleCalendar}>
                  <FiDownload /> {t(act.addCalendar.ar, act.addCalendar.en)}
                </button>
                {mapsUrl(currentActivity.location) && (
                  <button type="button" className="activity-action-btn" onClick={handleMaps}>
                    <FiExternalLink /> {t(act.openMaps.ar, act.openMaps.en)}
                  </button>
                )}
                <button type="button" className="activity-action-btn" onClick={() => window.print()}>
                  <FiPrinter /> {t(act.print.ar, act.print.en)}
                </button>
              </div>

              {canManageActivities(user) && (
                <div className="d-flex gap-2 mt-4 flex-wrap no-print">
                  <Button variant="success" onClick={() => setShowEdit(true)}>
                    {t(act.edit.ar, act.edit.en)}
                  </Button>
                  {isStaff(user) && (
                    <Button variant="outline-danger" onClick={handleDelete}>
                      {t(act.delete.ar, act.delete.en)}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {isStaff(user) && currentActivity.activity_card && (
          <div className="col-12 mt-4">
            <h2 className="h5 fw-bold mb-3" style={{ color: 'var(--app-text)' }}>
              {t(act.fullCard.ar, act.fullCard.en)}
            </h2>
            <ActivityCardPanel card={currentActivity.activity_card} />
          </div>
        )}

        {related.length > 0 && (
          <section className="activity-related mt-5 no-print">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0" style={{ color: 'var(--app-text)' }}>
                {t(act.related.ar, act.related.en)}
              </h2>
              <Link to="/activities" className="activity-detail-page__back mb-0">
                {t(act.viewAll.ar, act.viewAll.en)}
              </Link>
            </div>
            <div className="activity-related-grid">
              {related.map((a) => {
                const relPhotos = a.photos || [];
                const thumb = relPhotos[0] ? uploadUrl(relPhotos[0]) : mainPhoto;
                const relStatus = getActivityStatus(a.date);
                return (
                  <Link key={a.id} to={`/activities/${a.id}`} className="activity-related-card">
                    <img src={thumb} alt="" />
                    <div className="activity-related-card__body">
                      <span className={`activity-status-pill activity-status-pill--${relStatus} activity-status-pill--sm`}>
                        {statusLabels[relStatus] || relStatus}
                      </span>
                      <h3>{a.title}</h3>
                      <p>
                        <FiCalendar size={12} /> {formatDate(a.date)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <Modal show={showEdit} onHide={() => setShowEdit(false)} centered dir={isAr ? 'rtl' : 'ltr'}>
        <Modal.Header closeButton>
          <Modal.Title>{t(act.edit.ar, act.edit.en)}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdate}>
          <Modal.Body>
            <FormAlert variant="danger" message={editError} onClose={() => setEditError(null)} />
            <Form.Group className="mb-3">
              <Form.Label>العنوان</Form.Label>
              <Form.Control
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>الوصف</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>التاريخ</Form.Label>
              <Form.Control
                type="date"
                value={editForm.date}
                onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>المكان</Form.Label>
              <Form.Control
                value={editForm.location}
                onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>عدد المشاركين</Form.Label>
              <Form.Control
                type="number"
                value={editForm.participants_count}
                onChange={(e) =>
                  setEditForm({ ...editForm, participants_count: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>{t(act.activityCard.ar, act.activityCard.en)} *</Form.Label>
              <Form.Select
                value={editForm.activity_card_id || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, activity_card_id: e.target.value })
                }
                required
              >
                <option value="">{t(act.selectCard.ar, act.selectCard.en)}</option>
                {activityCards?.map((card) => (
                  <option key={card.id} value={String(card.id)}>
                    {card.activity_title} (#{card.id})
                  </option>
                ))}
              </Form.Select>
              {!activityCards?.length && (
                <small className="text-warning d-block mt-1">
                  <Link to="/activity-card">{t(act.createCard.ar, act.createCard.en)}</Link>
                </small>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEdit(false)}>
              إلغاء
            </Button>
            <Button variant="success" type="submit">
              حفظ
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

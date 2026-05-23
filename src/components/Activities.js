import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getActivities } from '../rtk/slices/ActivitieSlices';
import { uploadUrl } from '../api/axios';
import { canManageActivities, isStaff } from './ProtectedRoute';
import ActivityCardPanel from './ActivityCardPanel';
import { formatDateAr, formatDateTimeAr } from '../utils/formatDate';
import { getErrorMessage } from '../utils/apiError';
import FormAlert from './FormAlert';
import {
  FiSearch,
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiFilter,
  FiPlus,
  FiFileText,
  FiGrid,
  FiList,
  FiStar,
} from 'react-icons/fi';
import { getActivityStatus } from '../utils/activityHelpers';
import { useLanguage } from '../context/LanguageContext';
import { activitiesI18n as act } from '../i18n/translations';
import '../css/Activities.css';

function ActivityCard({ activity, photoUrl, photoCount, photoIndex, onPrev, onNext, size = 'normal', showStaffCard, statusLabel }) {
  const actStatus = getActivityStatus(activity.date);
  const sizeClass =
    size === 'wide' ? 'act-bento__item--wide' : size === 'tall' ? 'act-bento__item--tall' : 'act-bento__item';

  return (
    <article className={`act-bento__item ${sizeClass}`}>
      <div className="act-card">
        <Link to={`/activities/${activity.id}`} className="act-card__link" aria-label={activity.title} />
        <div className="act-card__media">
          <img src={photoUrl} alt="" loading="lazy" />
          <div className="act-card__gradient" />
          <div className="act-card__top-badges">
            {actStatus && statusLabel?.[actStatus] && (
              <span className={`act-card__pill act-card__pill--status act-card__pill--${actStatus}`}>
                {statusLabel[actStatus]}
              </span>
            )}
            {activity.category && (
              <span className="act-card__pill act-card__pill--accent">{activity.category}</span>
            )}
            <span className="act-card__pill">
              <FiUsers size={12} /> {activity.participants_count}
            </span>
          </div>
          {photoCount > 1 && (
            <>
              <button
                type="button"
                className="act-card__nav act-card__nav--prev"
                onClick={onPrev}
                aria-label="السابق"
              >
                <FiChevronRight />
              </button>
              <button
                type="button"
                className="act-card__nav act-card__nav--next"
                onClick={onNext}
                aria-label="التالي"
              >
                <FiChevronLeft />
              </button>
            </>
          )}
        </div>
        <div className="act-card__body">
          <h2 className="act-card__title">{activity.title}</h2>
          <p className="act-card__desc">{activity.description}</p>
          <div className="act-card__row">
            <span className="act-card__location">
              <FiMapPin size={12} /> {activity.location}
            </span>
            <div className="act-card__actions">
              <span className="act-btn act-btn--ghost act-btn--sm">
                <FiEye size={14} /> عرض
              </span>
            </div>
          </div>
          {showStaffCard && activity.activity_card && (
            <span className="act-card-staff-badge">
              <FiFileText size={12} /> {activity.activity_card.activity_title}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ActivitiesComponent() {
  const dispatch = useDispatch();
  const { activities, activityLoading, activityError } = useSelector((state) => state.activity);
  const { user } = useSelector((state) => state.auth);
  const staffView = isStaff(user);
  const [filter, setFilter] = useState('');
  const [activePhoto, setActivePhoto] = useState({});
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [viewMode, setViewMode] = useState('grid');
  const [showSort, setShowSort] = useState(false);
  const [timeFilter, setTimeFilter] = useState('all');
  const { t, isAr } = useLanguage();

  const statusLabel = {
    upcoming: t(act.statusUpcoming.ar, act.statusUpcoming.en),
    today: t(act.statusToday.ar, act.statusToday.en),
    past: t(act.statusPast.ar, act.statusPast.en),
  };

  useEffect(() => {
    dispatch(getActivities());
  }, [dispatch]);

  useEffect(() => {
    if (activities.length > 0) {
      const initial = {};
      activities.forEach((a) => {
        if (a.photos?.length) initial[a.id] = 0;
      });
      setActivePhoto(initial);
    }
  }, [activities]);

  const categories = useMemo(
    () => ['all', ...new Set(activities.map((a) => a.category || 'عام'))],
    [activities]
  );

  const filteredActivities = useMemo(() => {
    let result = [...activities];
    const q = filter.toLowerCase();
    result = result.filter(
      (a) =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.location?.toLowerCase().includes(q)
    );
    if (categoryFilter !== 'all') {
      result = result.filter((a) => (a.category || 'عام') === categoryFilter);
    }
    if (timeFilter === 'upcoming') {
      result = result.filter((a) => ['upcoming', 'today'].includes(getActivityStatus(a.date)));
    } else if (timeFilter === 'past') {
      result = result.filter((a) => getActivityStatus(a.date) === 'past');
    }
    switch (sortBy) {
      case 'created':
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'participants':
        result.sort((a, b) => b.participants_count - a.participants_count);
        break;
      case 'title':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        result.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return result;
  }, [activities, filter, categoryFilter, sortBy, timeFilter]);

  const totalParticipants = useMemo(
    () => filteredActivities.reduce((s, a) => s + (Number(a.participants_count) || 0), 0),
    [filteredActivities]
  );

  const featured = filteredActivities[0];
  const gridItems = filteredActivities.slice(1);

  const getPhoto = (activity) => {
    if (!activity.photos?.length) return '/placeholder-image.jpg';
    const idx = activePhoto[activity.id] || 0;
    return uploadUrl(activity.photos[idx]) || '/placeholder-image.jpg';
  };

  const cyclePhoto = (id, dir, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActivePhoto((prev) => {
      const act = activities.find((a) => a.id === id);
      if (!act?.photos?.length) return prev;
      const len = act.photos.length;
      const cur = prev[id] || 0;
      const next = dir === 1 ? (cur + 1) % len : (cur - 1 + len) % len;
      return { ...prev, [id]: next };
    });
  };

  if (activityLoading && !activities.length) {
    return (
      <div className="activities-page app-page" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="container activities-loading">
          <div className="spinner-border" role="status" />
          <p>جاري تحميل الأنشطة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="activities-page app-page" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="container">
        <header className="act-hero">
          <div className="act-hero__top">
            <div>
              <h1 className="act-hero__title">أنشطتنا الكشفية</h1>
              <p className="act-hero__sub">معرض تفاعلي لفعاليات وبرامج الفرقة</p>
            </div>
            {canManageActivities(user) && (
              <div className="act-hero__actions">
                <Link to="/activity-card" className="act-btn act-btn--ghost">
                  <FiFileText /> بطاقة نشاط
                </Link>
                <Link to="/addactivites" className="act-btn act-btn--primary">
                  <FiPlus /> نشاط جديد
                </Link>
              </div>
            )}
          </div>

          <div className="act-stats">
            <div className="act-stat">
              <div className="act-stat__value">{filteredActivities.length}</div>
              <div className="act-stat__label">نشاط معروض</div>
            </div>
            <div className="act-stat">
              <div className="act-stat__value">{totalParticipants}</div>
              <div className="act-stat__label">إجمالي المشاركين</div>
            </div>
            <div className="act-stat">
              <div className="act-stat__value">{categories.length - 1}</div>
              <div className="act-stat__label">مجالات</div>
            </div>
          </div>

          <FormAlert
            variant="danger"
            message={activityError ? getErrorMessage(activityError, 'تعذّر تحميل الأنشطة') : null}
          />

          <div className="act-toolbar">
            <div className="act-toolbar__search">
              <FiSearch color="#94a3b8" />
              <input
                type="search"
                placeholder="ابحث بالعنوان، الوصف، المكان..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className="act-view-toggle">
              <button
                type="button"
                className={viewMode === 'grid' ? 'active' : ''}
                onClick={() => setViewMode('grid')}
                title="شبكة"
              >
                <FiGrid />
              </button>
              <button
                type="button"
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => setViewMode('list')}
                title="قائمة"
              >
                <FiList />
              </button>
            </div>
            <button type="button" className="act-btn act-btn--ghost act-btn--sm" onClick={() => setShowSort(!showSort)}>
              <FiFilter /> ترتيب
            </button>
          </div>

          {showSort && (
            <div className="act-filters-row glass-panel" style={{ padding: '1rem' }}>
              <select className="form-select form-select-sm" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="date">تاريخ النشاط</option>
                <option value="created">تاريخ الإضافة</option>
                <option value="participants">الأكثر مشاركة</option>
                <option value="title">الاسم</option>
              </select>
            </div>
          )}

          <div className="act-chips">
            {[
              { id: 'all', label: t(act.filterAll.ar, act.filterAll.en) },
              { id: 'upcoming', label: t(act.filterUpcoming.ar, act.filterUpcoming.en) },
              { id: 'past', label: t(act.filterPast.ar, act.filterPast.en) },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`act-chip ${timeFilter === id ? 'active' : ''}`}
                onClick={() => setTimeFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="act-chips act-chips--categories">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`act-chip ${categoryFilter === c ? 'active' : ''}`}
                onClick={() => setCategoryFilter(c)}
              >
                {c === 'all' ? 'الكل' : c}
              </button>
            ))}
          </div>
        </header>

        {filteredActivities.length === 0 ? (
          <div className="activities-empty">
            <h3>لا توجد أنشطة</h3>
            <p className="text-muted small mb-3">جرّب تغيير البحث أو الفئة</p>
            <button
              type="button"
              className="act-btn act-btn--ghost"
              onClick={() => {
                setFilter('');
                setCategoryFilter('all');
                setSortBy('date');
                setTimeFilter('all');
              }}
            >
              مسح الفلاتر
            </button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="act-list">
            {filteredActivities.map((activity) => (
              <div key={activity.id} className="act-list-item-wrapper">
              <div className="act-list-item">
                <div className="act-list-item__thumb">
                  <img src={getPhoto(activity)} alt="" loading="lazy" />
                </div>
                <div className="act-list-item__info">
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                  {staffView && activity.activity_card && (
                    <span className="act-card-staff-badge d-inline-flex mb-2">
                      <FiFileText size={12} /> بطاقة: {activity.activity_card.activity_title}
                    </span>
                  )}
                  <div className="act-list-item__meta">
                    <span>
                      <FiCalendar /> {formatDateAr(activity.date)}
                    </span>
                    <span>
                      <FiMapPin /> {activity.location}
                    </span>
                    <span>
                      <FiUsers /> {activity.participants_count}
                    </span>
                  </div>
                </div>
                <div className="act-list-item__cta">
                  <Link to={`/activities/${activity.id}`} className="act-btn act-btn--primary act-btn--sm">
                    التفاصيل
                  </Link>
                </div>
              </div>
              {staffView && activity.activity_card && (
                <ActivityCardPanel card={activity.activity_card} compact />
              )}
              </div>
            ))}
          </div>
        ) : (
          <>
            {featured && (
              <Link to={`/activities/${featured.id}`} className="act-featured">
                <div className="act-featured__visual">
                  <span className="act-featured__badge">
                    <FiStar size={12} /> نشاط مميز
                  </span>
                  <img src={getPhoto(featured)} alt="" />
                </div>
                <div className="act-featured__content">
                  <h2>{featured.title}</h2>
                  <p>{featured.description}</p>
                  <div className="act-featured__meta">
                    <span>
                      <FiCalendar /> {formatDateAr(featured.date)}
                    </span>
                    <span>
                      <FiMapPin /> {featured.location}
                    </span>
                    <span>
                      <FiUsers /> {featured.participants_count} مشارك
                    </span>
                    {featured.created_at && (
                      <span>{formatDateTimeAr(featured.created_at)}</span>
                    )}
                  </div>
                  <span className="act-btn act-btn--primary act-btn--sm" style={{ width: 'fit-content' }}>
                    <FiEye /> استكشف النشاط
                  </span>
                  {staffView && featured.activity_card && (
                    <span className="act-card-staff-badge d-inline-flex mt-2">
                      <FiFileText size={12} /> بطاقة: {featured.activity_card.activity_title}
                    </span>
                  )}
                </div>
              </Link>
            )}

            {gridItems.length > 0 && (
              <div className="act-bento">
                {gridItems.map((activity, index) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    photoUrl={getPhoto(activity)}
                    photoCount={activity.photos?.length || 0}
                    photoIndex={activePhoto[activity.id] || 0}
                    onPrev={(e) => cyclePhoto(activity.id, -1, e)}
                    onNext={(e) => cyclePhoto(activity.id, 1, e)}
                    size={index % 5 === 0 ? 'wide' : 'normal'}
                    showStaffCard={staffView}
                    statusLabel={statusLabel}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

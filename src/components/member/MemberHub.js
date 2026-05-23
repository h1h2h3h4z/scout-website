import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Award,
  Bell,
  Calendar,
  CreditCard,
  Globe,
  Home,
  Loader2,
  Target,
  Users,
} from 'lucide-react';
import { fetchMyPortal } from '../../rtk/slices/PortalSlice';
import { fetchAnnouncements } from '../../rtk/slices/AnnouncementSlice';
import { PageLayout, AppButton, GlassCard, StatCard, EmptyState } from '../ui/PageLayout';
import MemberScoutCard from './MemberScoutCard';
import { formatDateAr, formatDateTimeAr } from '../../utils/formatDate';
import { uploadUrl } from '../../api/axios';
import profile from '../../images/imageprofile.jpg';
import { useLanguage } from '../../context/LanguageContext';
import {
  memberHub as mh,
  translateRank,
  translateBadge,
} from '../../i18n/translations';
import '../../css/MemberHub.css';

export default function MemberHub() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { data, loading, error } = useSelector((state) => state.portal);
  const { list: announcements } = useSelector((state) => state.announcements);
  const [tab, setTab] = useState('home');
  const { t, isAr } = useLanguage();

  const tabs = useMemo(
    () => [
      { id: 'home', label: t(mh.tabs.home.ar, mh.tabs.home.en), icon: Home },
      { id: 'card', label: t(mh.tabs.card.ar, mh.tabs.card.en), icon: CreditCard },
      { id: 'activities', label: t(mh.tabs.activities.ar, mh.tabs.activities.en), icon: Target },
      { id: 'team', label: t(mh.tabs.team.ar, mh.tabs.team.en), icon: Users },
      { id: 'news', label: t(mh.tabs.news.ar, mh.tabs.news.en), icon: Bell },
      { id: 'explore', label: t(mh.tabs.explore.ar, mh.tabs.explore.en), icon: Globe },
    ],
    [t]
  );

  useEffect(() => {
    dispatch(fetchMyPortal());
    dispatch(fetchAnnouncements());
  }, [dispatch]);

  const mine = data?.mine;
  const explore = data?.explore;
  const p = mine?.profile;
  const group = mine?.group;

  const formatDate = (date) => {
    if (!date) return '';
    if (isAr) return formatDateAr(date);
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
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

  const handlePrintCard = () => {
    window.print();
  };

  const pageTitle = t(mh.pageTitle.ar, mh.pageTitle.en);
  const badge = t(mh.badge.ar, mh.badge.en);

  if (loading && !data) {
    return (
      <PageLayout title={pageTitle} badge={badge}>
        <Loader2 className="spin-icon" size={36} />
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout title={pageTitle}>
        <GlassCard>
          <p className="text-danger mb-0">{error}</p>
        </GlassCard>
      </PageLayout>
    );
  }

  if (!group) {
    return (
      <PageLayout
        title={pageTitle}
        subtitle={t(mh.welcomeSubtitle.ar, mh.welcomeSubtitle.en)}
      >
        <EmptyState
          title={t(mh.notInTroop.ar, mh.notInTroop.en)}
          description={t(mh.notInTroopDesc.ar, mh.notInTroopDesc.en)}
          action={
            <AppButton to="/contact" variant="primary">
              {t(mh.joinRequest.ar, mh.joinRequest.en)}
            </AppButton>
          }
        />
      </PageLayout>
    );
  }

  const displayRank = translateRank(p?.scoutRank, t);
  const displayBadges = (p?.badges || []).map((b) => translateBadge(b, t));

  return (
    <PageLayout
      className="member-hub-page"
      title={`${t(mh.hello.ar, mh.hello.en)} ${p?.name || user?.name}`}
      subtitle={t(mh.subtitle.ar, mh.subtitle.en)}
      badge={group.name}
      actions={
        <>
          <AppButton to="/profile" variant="outline" size="sm">
            {t(mh.editProfile.ar, mh.editProfile.en)}
          </AppButton>
          <AppButton to={`/groups/${group.id}`} variant="primary" size="sm">
            {t(mh.troopMembers.ar, mh.troopMembers.en)}
          </AppButton>
        </>
      }
    >
      <div className="member-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`member-tab ${tab === id ? 'is-active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={16} />
            {label}
            {id === 'news' && (announcements?.length || mine?.announcements?.length) > 0 && (
              <span
                className="header-notif-badge"
                style={{ position: 'static', minWidth: 16, height: 16 }}
              >
                {announcements?.length || mine?.announcements?.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'home' && (
        <>
          <div className="member-hub-hero">
            <div className="member-welcome">
              <span className="member-rank-pill">
                <Award size={16} />
                {displayRank}
              </span>
              <h2>{p?.name}</h2>
              <p className="text-muted mb-0">
                {t(mh.memberOf.ar, mh.memberOf.en)} <strong>{group.name}</strong>
                {p?.memberSinceDays != null && (
                  <>
                    {' '}
                    · {t(mh.sinceDays.ar, mh.sinceDays.en)} {p.memberSinceDays}{' '}
                    {t(mh.days.ar, mh.days.en)}
                  </>
                )}
              </p>
              {displayBadges.length > 0 && (
                <div className="member-badges">
                  {displayBadges.map((b) => (
                    <span key={b.id} className="member-badge">
                      {b.icon} {b.label}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-3 d-flex flex-wrap gap-2">
                <AppButton variant="primary" size="sm" onClick={() => setTab('card')}>
                  {t(mh.viewCard.ar, mh.viewCard.en)}
                </AppButton>
                <AppButton variant="ghost" size="sm" onClick={() => setTab('news')}>
                  {t(mh.announcements.ar, mh.announcements.en)}
                </AppButton>
              </div>
            </div>
            <MemberScoutCard profile={{ ...p, scoutRank: displayRank }} group={group} onPrint={handlePrintCard} />
          </div>

          <div className="ui-stats-grid">
            <StatCard
              title={t(mh.teammates.ar, mh.teammates.en)}
              value={mine.stats?.teammates ?? 0}
              icon={Users}
              color="blue"
            />
            <StatCard
              title={t(mh.troopActivities.ar, mh.troopActivities.en)}
              value={mine.stats?.groupActivities ?? 0}
              icon={Target}
              color="purple"
            />
            <StatCard
              title={t(mh.upcoming.ar, mh.upcoming.en)}
              value={mine.stats?.upcoming ?? 0}
              icon={Calendar}
              color="green"
            />
          </div>

          {mine.upcomingActivities?.length > 0 && (
            <GlassCard className="mb-4">
              <div className="ui-glass-card__header">
                <h5>{t(mh.upcomingTitle.ar, mh.upcomingTitle.en)}</h5>
                <AppButton variant="ghost" size="sm" onClick={() => setTab('activities')}>
                  {t(mh.all.ar, mh.all.en)}
                </AppButton>
              </div>
              <div className="ui-glass-card__body">
                {mine.upcomingActivities.map((a) => (
                  <div key={a.id} className="upcoming-chip">
                    <div>
                      <Link to={`/activities/${a.id}`}>{a.title}</Link>
                      {a.location && <small className="d-block text-muted">{a.location}</small>}
                    </div>
                    <strong>{formatDate(a.date)}</strong>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          <GlassCard>
            <div className="ui-glass-card__body">
              <h5 className="mb-2">{t(mh.yourLeader.ar, mh.yourLeader.en)}</h5>
              <div className="d-flex align-items-center gap-3">
                <img
                  src={uploadUrl(group.leaderPhoto) || profile}
                  alt=""
                  style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = profile;
                  }}
                />
                <div>
                  <strong>{group.leaderName}</strong>
                  {group.leaderPhone && (
                    <p className="mb-0 text-muted small">📞 {group.leaderPhone}</p>
                  )}
                </div>
              </div>
            </div>
          </GlassCard>
        </>
      )}

      {tab === 'card' && (
        <div className="d-flex justify-content-center py-3">
          <MemberScoutCard profile={{ ...p, scoutRank: displayRank }} group={group} onPrint={handlePrintCard} />
        </div>
      )}

      {tab === 'activities' && (
        <GlassCard>
          <div className="ui-glass-card__body">
            {mine.groupActivities?.length ? (
              mine.groupActivities.map((a) => (
                <div key={a.id} className="ui-list-item">
                  <div>
                    <Link to={`/activities/${a.id}`}>{a.title}</Link>
                    {a.card_title && (
                      <small className="d-block text-muted">{a.card_title}</small>
                    )}
                    {a.location && (
                      <small className="d-block text-muted">📍 {a.location}</small>
                    )}
                  </div>
                  <small className="text-muted">{formatDate(a.date)}</small>
                </div>
              ))
            ) : (
              <EmptyState title={t(mh.noActivities.ar, mh.noActivities.en)} />
            )}
          </div>
        </GlassCard>
      )}

      {tab === 'team' && (
        <GlassCard>
          <div className="ui-glass-card__body">
            <div className="portal-teammates">
              {mine.teammates?.map((tm) => (
                <div key={tm.id} className="portal-teammate">
                  <img
                    src={uploadUrl(tm.photo) || profile}
                    alt=""
                    onError={(e) => {
                      e.target.src = profile;
                    }}
                  />
                  <span>{tm.name}</span>
                </div>
              ))}
            </div>
            {!mine.teammates?.length && (
              <p className="text-muted text-center mb-0">
                {t(mh.onlyMember.ar, mh.onlyMember.en)}
              </p>
            )}
          </div>
        </GlassCard>
      )}

      {tab === 'news' && (
        <GlassCard>
          <div className="ui-glass-card__header">
            <h5>{t(mh.leaderAnnouncements.ar, mh.leaderAnnouncements.en)}</h5>
          </div>
          <div className="ui-glass-card__body">
            {(announcements?.length ? announcements : mine.announcements)?.length ? (
              (announcements?.length ? announcements : mine.announcements).map((ann) => (
                <article
                  key={ann.id}
                  className={`ann-card ${ann.is_pinned ? 'is-pinned' : ''}`}
                >
                  {ann.is_pinned && (
                    <small className="text-success">📌 {t(mh.pinned.ar, mh.pinned.en)}</small>
                  )}
                  <h6>{ann.title}</h6>
                  <p>{ann.body}</p>
                  <time>{formatDateTime(ann.created_at)}</time>
                </article>
              ))
            ) : (
              <EmptyState
                title={t(mh.noAnnouncements.ar, mh.noAnnouncements.en)}
                description={t(mh.announcementsHint.ar, mh.announcementsHint.en)}
              />
            )}
          </div>
        </GlassCard>
      )}

      {tab === 'explore' && (
        <div className="portal-explore">
          <h4 className="portal-section-title">{t(mh.otherTroops.ar, mh.otherTroops.en)}</h4>
          <div className="ui-groups-grid mb-4">
            {explore?.groups
              ?.filter((g) => String(g.GROUPID) !== String(group.id))
              .map((g) => (
                <article key={g.GROUPID} className="ui-group-card">
                  <div className="ui-group-card__body">
                    <h3>{g.GROUPNAME}</h3>
                    <div className="ui-group-card__meta">
                      <Users size={16} />
                      <span>
                        {g.MEMBERS_COUNT ?? 0} {t(mh.membersCount.ar, mh.membersCount.en)}
                      </span>
                    </div>
                    <AppButton to={`/groups/${g.GROUPID}`} variant="outline" size="sm">
                      {t(mh.view.ar, mh.view.en)}
                    </AppButton>
                  </div>
                </article>
              ))}
          </div>
          <h4 className="portal-section-title">{t(mh.allTroopActivities.ar, mh.allTroopActivities.en)}</h4>
          <GlassCard>
            <div className="ui-glass-card__body">
              {explore?.activities?.slice(0, 12).map((a) => (
                <div key={a.id} className="ui-list-item">
                  <Link to={`/activities/${a.id}`}>{a.title}</Link>
                  <small className="text-muted">{formatDate(a.date)}</small>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </PageLayout>
  );
}

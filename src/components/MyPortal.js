import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users,
  Target,
  ClipboardList,
  Loader2,
  Lock,
  Globe,
} from 'lucide-react';
import { fetchMyPortal } from '../rtk/slices/PortalSlice';
import { PageLayout, AppButton, GlassCard, StatCard, EmptyState } from './ui/PageLayout';
import { formatDateAr } from '../utils/formatDate';
import MemberHub from './member/MemberHub';
import LeaderAnnouncements from './LeaderAnnouncements';
import { useLanguage } from '../context/LanguageContext';
import { nav as navI18n, leaderPortal as lp } from '../i18n/translations';

export default function MyPortal() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { data, loading, error } = useSelector((state) => state.portal);
  const [tab, setTab] = useState('mine');
  const { t, isAr } = useLanguage();

  const formatDate = (date) => {
    if (!date) return '';
    if (isAr) return formatDateAr(date);
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  useEffect(() => {
    dispatch(fetchMyPortal());
  }, [dispatch]);

  if (user?.role === 'member') {
    return <MemberHub />;
  }

  const mine = data?.mine;
  const explore = data?.explore;

  const title = t(navI18n.leaderHub.ar, navI18n.leaderHub.en);
  const subtitle = t(lp.subtitle.ar, lp.subtitle.en);

  if (loading && !data) {
    return (
      <PageLayout title={title} badge={t(lp.badgePrivate.ar, lp.badgePrivate.en)}>
        <div className="ui-empty">
          <Loader2 size={36} className="spin-icon" />
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout title={title}>
        <GlassCard>
          <p className="mb-0 text-danger">{error}</p>
        </GlassCard>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={title}
      subtitle={subtitle}
      badge={user?.groupName || t(lp.badgeLeader.ar, lp.badgeLeader.en)}
      actions={
        <>
          <AppButton to="/profile" variant="ghost" size="sm">
            {t(lp.myProfile.ar, lp.myProfile.en)}
          </AppButton>
          <AppButton to="/groups/newmember" variant="primary" size="sm">
            {t(lp.addMember.ar, lp.addMember.en)}
          </AppButton>
          <AppButton to="/addactivites" variant="outline" size="sm">
            {t(lp.newActivity.ar, lp.newActivity.en)}
          </AppButton>
        </>
      }
    >
      <div className="portal-tabs">
        <button
          type="button"
          className={`portal-tab ${tab === 'mine' ? 'is-active' : ''}`}
          onClick={() => setTab('mine')}
        >
          <Lock size={16} />
          {t(lp.tabMine.ar, lp.tabMine.en)}
        </button>
        <button
          type="button"
          className={`portal-tab ${tab === 'explore' ? 'is-active' : ''}`}
          onClick={() => setTab('explore')}
        >
          <Globe size={16} />
          {t(lp.tabExplore.ar, lp.tabExplore.en)}
        </button>
      </div>

      {tab === 'mine' && (
        <div className="portal-mine">
          {!mine?.group ? (
            <EmptyState
              title={t(lp.noGroup.ar, lp.noGroup.en)}
              description={t(lp.noGroupDesc.ar, lp.noGroupDesc.en)}
            />
          ) : (
            <>
              <div className="ui-stats-grid">
                <StatCard
                  title={t(lp.myMembers.ar, lp.myMembers.en)}
                  value={mine.stats?.members ?? 0}
                  icon={Users}
                  color="green"
                />
                <StatCard
                  title={t(lp.activityCards.ar, lp.activityCards.en)}
                  value={mine.stats?.activityCards ?? 0}
                  icon={ClipboardList}
                  color="teal"
                />
                <StatCard
                  title={t(lp.myActivities.ar, lp.myActivities.en)}
                  value={mine.stats?.activities ?? 0}
                  icon={Target}
                  color="purple"
                />
              </div>

              <GlassCard className="mb-4">
                <div className="ui-glass-card__header">
                  <h5>
                    {t(lp.myTroop.ar, lp.myTroop.en)}: {mine.group.name}
                  </h5>
                  <AppButton to={`/groups/${mine.group.id}`} variant="outline" size="sm">
                    {t(lp.viewMembers.ar, lp.viewMembers.en)}
                  </AppButton>
                </div>
              </GlassCard>

              <LeaderAnnouncements />

              <div className="ui-dash-grid">
                <GlassCard>
                  <div className="ui-glass-card__header">
                    <h5>{t(lp.myActivities.ar, lp.myActivities.en)}</h5>
                    <AppButton to="/activities" variant="ghost" size="sm">
                      {t(lp.all.ar, lp.all.en)}
                    </AppButton>
                  </div>
                  <div className="ui-glass-card__body">
                    {mine.activities?.length ? (
                      mine.activities.map((a) => (
                        <div key={a.id} className="ui-list-item">
                          <Link to={`/activities/${a.id}`}>{a.title}</Link>
                          <small className="text-muted">{formatDate(a.date)}</small>
                        </div>
                      ))
                    ) : (
                      <EmptyState title={t(lp.noActivities.ar, lp.noActivities.en)} />
                    )}
                  </div>
                </GlassCard>

                <GlassCard>
                  <div className="ui-glass-card__header">
                    <h5>{t(lp.activityCardsTitle.ar, lp.activityCardsTitle.en)}</h5>
                    <AppButton to="/activity-card" variant="ghost" size="sm">
                      {t(lp.manage.ar, lp.manage.en)}
                    </AppButton>
                  </div>
                  <div className="ui-glass-card__body">
                    {mine.activityCards?.length ? (
                      mine.activityCards.map((c) => (
                        <div key={c.id} className="ui-list-item">
                          <span>{c.activity_title}</span>
                          <small className="text-muted">{c.domain}</small>
                        </div>
                      ))
                    ) : (
                      <EmptyState title={t(lp.noCards.ar, lp.noCards.en)} />
                    )}
                  </div>
                </GlassCard>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'explore' && (
        <div className="portal-explore">
          <h4 className="portal-section-title">{t(lp.allGroups.ar, lp.allGroups.en)}</h4>
          <div className="ui-groups-grid mb-4">
            {explore?.groups?.map((g) => (
              <article key={g.GROUPID} className="ui-group-card">
                <div className="ui-group-card__body">
                  <h3>{g.GROUPNAME}</h3>
                  <div className="ui-group-card__meta">
                    <Users size={16} />
                    <span>
                      {g.MEMBERS_COUNT ?? 0} {t(lp.membersCount.ar, lp.membersCount.en)}
                    </span>
                    {g.LEADERNAME && (
                      <span>
                        {' '}
                        · {t(lp.leaderLabel.ar, lp.leaderLabel.en)}: {g.LEADERNAME}
                      </span>
                    )}
                  </div>
                  <div className="ui-group-card__actions">
                    <AppButton to={`/groups/${g.GROUPID}`} variant="outline" size="sm">
                      {t(lp.viewMembers.ar, lp.viewMembers.en)}
                    </AppButton>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <h4 className="portal-section-title">
            {t(lp.publicActivities.ar, lp.publicActivities.en)}
          </h4>
          <GlassCard>
            <div className="ui-glass-card__body">
              {explore?.activities?.length ? (
                explore.activities.map((a) => (
                  <div key={a.id} className="ui-list-item">
                    <div>
                      <Link to={`/activities/${a.id}`}>{a.title}</Link>
                      {a.group_name && (
                        <small className="d-block text-muted">
                          {t(lp.troopPrefix.ar, lp.troopPrefix.en)}: {a.group_name}
                        </small>
                      )}
                    </div>
                    <small className="text-muted">{formatDate(a.date)}</small>
                  </div>
                ))
              ) : (
                <EmptyState title={t(lp.noActivitiesPublic.ar, lp.noActivitiesPublic.en)} />
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </PageLayout>
  );
}

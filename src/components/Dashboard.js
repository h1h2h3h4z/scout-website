import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Users,
  Crown,
  Building2,
  Target,
  Mail,
  ClipboardList,
  Plus,
  Loader2,
} from 'lucide-react';
import { fetchDashboardStats } from '../rtk/slices/DashboardSlice';
import {
  fetchContacts,
  updateContactStatus,
} from '../rtk/slices/ContactSlice';
import {
  PageLayout,
  AppButton,
  GlassCard,
  StatCard,
  EmptyState,
} from './ui/PageLayout';
import { formatDateAr, formatDateTimeAr } from '../utils/formatDate';

const STATUS_LABELS = {
  pending: 'قيد الانتظار',
  accepted: 'مقبول',
  rejected: 'مرفوض',
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats, loading, error } = useSelector((state) => state.dashboard);
  const { requests } = useSelector((state) => state.contact);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchContacts());
  }, [dispatch]);

  const handleStatus = (id, status) => {
    dispatch(updateContactStatus({ id, status }));
  };

  const handleAccept = async (r) => {
    const result = await dispatch(updateContactStatus({ id: r.id, status: 'accepted' }));
    if (result.meta.requestStatus !== 'fulfilled') return;

    toast.info(
      'تم قبول الطلب. أكمل تسجيل العضو بإضافة الصورة وكلمة المرور في النموذج التالي.',
      { autoClose: 6000 }
    );

    navigate('/members/addmember', {
      state: {
        fromContact: true,
        contactId: r.id,
        name: r.name,
        phone: r.phone,
        email: r.email || '',
        category: r.preferred_group || '',
      },
    });
  };

  if (loading && !stats) {
    return (
      <PageLayout title="لوحة التحكم" badge="إدارة">
        <div className="ui-empty">
          <Loader2 size={40} className="spin-icon" style={{ animation: 'spin 1s linear infinite' }} />
          <p>جاري التحميل...</p>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout title="لوحة التحكم">
        <GlassCard>
          <p className="text-danger mb-0">{error}</p>
        </GlassCard>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="لوحة التحكم"
      subtitle="نظرة شاملة على الفرقة والأنشطة وطلبات الانضمام"
      badge="إدارة"
      actions={
        <>
          <AppButton to="/activity-card" variant="outline" size="sm" icon={Plus}>
            بطاقة نشاط
          </AppButton>
          <AppButton to="/addactivites" variant="primary" size="sm" icon={Plus}>
            نشاط
          </AppButton>
          <AppButton to="/groups/newmember" variant="ghost" size="sm" icon={Plus}>
            عضو
          </AppButton>
        </>
      }
    >
      <div className="ui-stats-grid">
        <StatCard title="الأعضاء" value={stats?.members ?? 0} icon={Users} color="green" />
        <StatCard title="القادة" value={stats?.leaders ?? 0} icon={Crown} color="blue" />
        <StatCard title="الفرق" value={stats?.groups ?? 0} icon={Building2} color="orange" />
        <StatCard title="الأنشطة" value={stats?.activities ?? 0} icon={Target} color="purple" />
        <StatCard
          title="طلبات انضمام"
          value={stats?.pendingContacts ?? 0}
          icon={Mail}
          color="red"
        />
        <StatCard
          title="بطاقات أنشطة"
          value={stats?.activityCards ?? 0}
          icon={ClipboardList}
          color="teal"
        />
      </div>

      <div className="ui-dash-grid">
        <GlassCard>
          <div className="ui-glass-card__header">
            <h5>آخر الأنشطة</h5>
            <AppButton to="/activities" variant="ghost" size="sm">
              الكل
            </AppButton>
          </div>
          <div className="ui-glass-card__body">
            {stats?.recentActivities?.length ? (
              stats.recentActivities.map((a) => (
                <div key={a.id} className="ui-list-item">
                  <div>
                    <Link to={`/activities/${a.id}`}>{a.title}</Link>
                    <small className="d-block text-muted">{formatDateAr(a.date)}</small>
                  </div>
                  {a.created_at && (
                    <small className="text-muted">{formatDateTimeAr(a.created_at)}</small>
                  )}
                </div>
              ))
            ) : (
              <EmptyState title="لا توجد أنشطة" description="أضف نشاطاً جديداً من الزر أعلاه" />
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="ui-glass-card__header">
            <h5>توزيع الأعضاء على الفرق</h5>
          </div>
          <div className="ui-glass-card__body">
            {stats?.groupsBreakdown?.map((g) => (
              <div key={g.group_name} className="ui-progress-row">
                <div className="ui-progress-row__head">
                  <span>{g.group_name}</span>
                  <span>{g.member_count}</span>
                </div>
                <div className="ui-progress-bar">
                  <div
                    className="ui-progress-bar__fill"
                    style={{
                      width: `${Math.min(100, (g.member_count / (stats.members || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="mt-4">
        <div className="ui-glass-card__header">
          <h5>طلبات الانضمام</h5>
          <AppButton to="/contact" variant="outline" size="sm">
            صفحة التواصل
          </AppButton>
        </div>
        <div className="ui-glass-card__body ui-table-wrap">
          {requests.length === 0 ? (
            <EmptyState title="لا توجد طلبات" description="ستظهر الطلبات الجديدة هنا" />
          ) : (
            <table className="ui-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الهاتف</th>
                  <th>الفرقة</th>
                  <th>التاريخ</th>
                  <th>الحالة</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.phone}</td>
                    <td>{r.preferred_group || '—'}</td>
                    <td>
                      <small>{formatDateTimeAr(r.created_at)}</small>
                    </td>
                    <td>
                      <span className={`ui-status ui-status--${r.status}`}>
                        {STATUS_LABELS[r.status] || r.status}
                      </span>
                    </td>
                    <td>
                      {r.status === 'pending' && (
                        <div className="d-flex gap-1 flex-wrap">
                          <AppButton
                            variant="primary"
                            size="sm"
                            onClick={() => handleAccept(r)}
                          >
                            قبول وإضافة عضو
                          </AppButton>
                          <AppButton
                            variant="danger"
                            size="sm"
                            onClick={() => handleStatus(r.id, 'rejected')}
                          >
                            رفض
                          </AppButton>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </GlassCard>
    </PageLayout>
  );
}

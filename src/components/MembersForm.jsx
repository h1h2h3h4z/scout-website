import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getGroups } from "../rtk/slices/GroupSlices";
import { Users, FileSpreadsheet, UserPlus, Loader2 } from "lucide-react";
import { uploadUrl, exportExcelUrl } from "../api/axios";
import { canAddMember } from "./ProtectedRoute";
import { PageLayout, AppButton, EmptyState } from "./ui/PageLayout";
import profile from "../images/imageprofile.jpg";
import "../css/MembersForm.css";

const MembersForm = () => {
  const dispatch = useDispatch();
  const { groups, isLoading } = useSelector((state) => state.groups);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getGroups());
  }, [dispatch]);

  return (
    <PageLayout
      className="members-form-page"
      title="الفرق الكشفية"
      subtitle="اختر فرقة لعرض الأعضاء أو إدارة التسجيل"
      badge="الفرق"
      actions={
        <>
          {canAddMember(user) && (
            <AppButton to="/groups/newmember" variant="primary" size="sm" icon={UserPlus}>
              إضافة عضو
            </AppButton>
          )}
          <AppButton
            variant="outline"
            size="sm"
            icon={FileSpreadsheet}
            href={exportExcelUrl()}
          >
            تصدير الكل
          </AppButton>
        </>
      }
    >
      {isLoading ? (
        <div className="ui-empty">
          <Loader2 size={36} className="spin-icon" />
          <p>جاري تحميل الفرق...</p>
        </div>
      ) : !groups?.length ? (
        <EmptyState
          icon={Users}
          title="لا توجد فرق"
          description="تحقق من الاتصال بالخادم"
        />
      ) : (
        <div className="ui-groups-grid">
          {groups.map((group) => (
            <article key={group.GROUPID} className="ui-group-card">
              <div className="ui-group-card__media">
                {group.LEADERPHOTO ? (
                  <img
                    src={uploadUrl(group.LEADERPHOTO)}
                    alt={group.GROUPNAME}
                    onError={(e) => {
                      e.target.src = profile;
                    }}
                  />
                ) : (
                  <div className="ui-group-card__placeholder">
                    <Users size={48} />
                  </div>
                )}
              </div>
              <div className="ui-group-card__body">
                <h3>{group.GROUPNAME}</h3>
                <div className="ui-group-card__meta">
                  <Users size={16} />
                  <span>{group.MEMBERS_COUNT ?? 0} عضو</span>
                </div>
                <div className="ui-group-card__actions">
                  <AppButton to={`/groups/${group.GROUPID}`} variant="primary" size="sm">
                    عرض الأعضاء
                  </AppButton>
                  <AppButton
                    variant="ghost"
                    size="sm"
                    icon={FileSpreadsheet}
                    href={exportExcelUrl(group.GROUPID)}
                  >
                    إكسل
                  </AppButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageLayout>
  );
};

export default MembersForm;

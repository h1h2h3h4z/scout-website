import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { getGroup, getGroups } from "../rtk/slices/GroupSlices";
import { deleteMember } from "../rtk/slices/MemberSlice";
import { uploadUrl } from "../api/axios";
import { isStaff, canAddMemberToGroup } from "./ProtectedRoute";
import defaultPhoto from "../images/imageprofile.jpg";
import { formatDateAr } from "../utils/formatDate";
import "../css/GroupMember.css";
import { PageLayout, AppButton, EmptyState } from "./ui/PageLayout";
import { Users } from "lucide-react";
import EditMemberModal from "./EditMemberModal";

const GroupMember = () => {
  const dispatch = useDispatch();
  const { id } = useParams();

  const { group, groups } = useSelector((state) => state.groups);
  const groupName = groups?.find((g) => String(g.GROUPID) === String(id))?.GROUPNAME;
  const { user } = useSelector((state) => state.auth);
  const [editId, setEditId] = useState(null);

  const handleDelete = (memberId) => {
    if (window.confirm('حذف هذا العضو؟')) {
      dispatch(deleteMember(memberId)).then(() => dispatch(getGroup(id)));
    }
  };

  useEffect(() => {
    if (id) {
      dispatch(getGroup(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (!groups?.length) {
      dispatch(getGroups());
    }
  }, [dispatch, groups?.length]);

  const members = group || [];

  const calculateAge = (birthdate) => {
    const dob = new Date(birthdate);
    const diff = Date.now() - dob.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("ar-EG", options);
  };

  return (
    <PageLayout
      className="group-members-page"
      title={`أعضاء ${groupName || "الفرقة"}`}
      subtitle="قائمة الأعضاء المسجلين في هذه الفرقة"
      badge="الفرق"
      actions={
        canAddMemberToGroup(user, id) ? (
          <AppButton to="/groups/newmember" variant="primary" size="sm">
            إضافة عضو
          </AppButton>
        ) : null
      }
    >
    <div className="group-members-container">

      {members.length > 0 ? (
        <div className="members-grid">
          {members.map((member) => (
            <div className="member-card" key={member.MEMBERID}>
              <div className="card-glass-layer"></div>
              <div className="card-particle-effect"></div>

              <div className="member-photo-container">
                <img
                  src={uploadUrl(member.MEMBERPHOTO) || defaultPhoto}
                  alt={member.MEMBERNAME}
                  className="member-photo"
                  onError={(e) => {
                    e.target.src = defaultPhoto;
                  }}
                />
                <div className="photo-glow"></div>
              </div>

              <div className="member-info">
                <h3 className="member-name">{member.MEMBERNAME}</h3>

                <div className="info-item">
                  <span className="info-icon">📞</span>
                  <span className="info-value">{member.MEMBERPHONE}</span>
                </div>

                <div className="info-item">
                  <span className="info-icon">🎂</span>
                  <span className="info-value">
                    {formatDate(member.MEMBERBIRTHDATE)}
                    <span className="age-badge">{calculateAge(member.MEMBERBIRTHDATE)} سنة</span>
                  </span>
                </div>

                {member.MEMBERCREATEDAT && (
                  <div className="info-item">
                    <span className="info-icon">📅</span>
                    <span className="info-value">
                      تاريخ التسجيل: {formatDateAr(member.MEMBERCREATEDAT)}
                    </span>
                  </div>
                )}
              </div>

              {(isStaff(user) || canAddMemberToGroup(user, id)) && (
                <div className="member-actions d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => setEditId(member.MEMBERID)}
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="action-btn delete-btn"
                    onClick={() => handleDelete(member.MEMBERID)}
                  >
                    حذف
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="لا يوجد أعضاء في هذه الفرقة"
          description="يمكنك إضافة أعضاء جدد باستخدام زر الإضافة بالأعلى"
        />
      )}
    </div>

      <EditMemberModal
        memberId={editId}
        groupName={groupName}
        show={!!editId}
        onClose={() => setEditId(null)}
        onSaved={() => dispatch(getGroup(id))}
      />
    </PageLayout>
  );
};

export default GroupMember;

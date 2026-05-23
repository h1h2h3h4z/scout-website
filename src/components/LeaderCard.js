import React, { useState } from "react";
import { FaPhone, FaEnvelope, FaCalendar, FaUsers, FaPencilAlt, FaTrash, FaInfoCircle } from "react-icons/fa";
import { Modal, Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { deleteLeader } from "../rtk/slices/MemberSlice";
import placeholder from "../images/imageprofile.jpg";
import { uploadUrl } from "../api/axios";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const LeaderCard = ({ leader, onDeleteSuccess }) => {
  const dispatch = useDispatch();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user } = useSelector(state => state.auth);

  const handleDelete = () => {
    setIsDeleting(true);
    dispatch(deleteLeader(leader.id))
      .then(() => {
        setShowDeleteModal(false);
        onDeleteSuccess?.();
      })
      .finally(() => setIsDeleting(false));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "غير متوفر";
    try {
      return format(new Date(dateString), "dd MMMM yyyy", { locale: ar });
    } catch {
      return dateString;
    }
  };

  const canModify = user?.role === "superadmin";

  return (
    <div className="leader-card-wrapper">
      <div className="leader-card-main">
        {/* Image Section */}
        <div className="leader-image-container">
          <img
            src={uploadUrl(leader.photo) || placeholder}
            alt={`صورة القائد ${leader.name}`}
            className="leader-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = placeholder;
            }}
          />
          
          {canModify && (
            <div className="leader-actions">
              <button className="action-btn edit-btn" aria-label="تعديل">
                <FaPencilAlt size={16} />
              </button>
              <button 
                className="action-btn delete-btn"
                onClick={() => setShowDeleteModal(true)}
                aria-label="حذف"
              >
                <FaTrash size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="leader-card-content">
          <h3 className="leader-name">{leader.name}</h3>
          
          <div className="leader-badge">
            <FaUsers className="me-1" />
            قائد فرقة {leader.teamName}
          </div>

          <div className="leader-detail">
            <FaPhone className="icon" />
            <span dir="ltr">{leader.phone || "غير متوفر"}</span>
          </div>

          <div className="leader-detail">
            <FaEnvelope className="icon" />
            {leader.email}
          </div>

          <div className="leader-detail">
            <FaCalendar className="icon" />
            {formatDate(leader.birthdate)}
          </div>

          {/* Always visible additional info */}
          <div className="leader-additional-info">
            <div className="info-section">
              <h4>
                <FaInfoCircle className="me-2" />
                معلومات إضافية
              </h4>
              <p>{leader.additionalInfo || `قائد متميز يشرف على فرقة ${leader.teamName}`}</p>
            </div>

            <div className="info-section">
              <h4>
                <FaUsers className="me-2" />
                مسؤوليات القائد
              </h4>
              <p>
                {leader.responsibilities || `
                  الإشراف على أنشطة الفرقة، تنظيم اللقاءات الأسبوعية،
                  متابعة تطور أعضاء الفرقة، المشاركة في الفعاليات والمخيمات،
                  تنمية مهارات القيادة لدى الأعضاء.
                `}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
        aria-labelledby="delete-leader-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FaTrash className="me-2 text-danger" />
            تأكيد حذف القائد
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          هل أنت متأكد من رغبتك في حذف القائد
          <strong className="mx-1">{leader.name}</strong>؟
          <br />
          هذا الإجراء لا يمكن التراجع عنه.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowDeleteModal(false)}>
            إلغاء
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "جاري الحذف..." : "تأكيد الحذف"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default LeaderCard;
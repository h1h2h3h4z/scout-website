import React, { useState, useEffect } from "react";
import LeaderCard from "./LeaderCard";
import { FaPlus, FaTimes, FaUser, FaPhone, FaCalendar, FaEnvelope, FaUsers, FaLock } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { addLeader, getLeaders, clearMembermessage } from "../rtk/slices/MemberSlice";
import FormAlert from "./FormAlert";
import { getErrorMessage } from "../utils/apiError";
import { Spinner, Toast } from "react-bootstrap";
import { PageLayout, AppButton } from "./ui/PageLayout";
import { Plus } from "lucide-react";
import profile from "../images/imageprofile.jpg";
import "../css/Leaders.css";

const Leaders = () => {
  const dispatch = useDispatch();
  const { leaders, getleadersloading, getleaderserror, leaderError, leaderLoading } = useSelector(
    (state) => state.members
  );
  const { user } = useSelector(state => state.auth);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    dispatch(getLeaders());
  }, [dispatch]);

  const [selectedImage, setSelectedImage] = useState(null);
  const [file, setFile] = useState(null);
  const [Err, setErr] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    leaderName: "",
    leaderphone: "",
    leaderBirthdate: "",
    leaderemail: "",
    leaderTeam: "",
    leaderPassword: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when typing
    if (Err) setErr(false);
  };

  const handleImageChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setSelectedImage(URL.createObjectURL(selected));
    }
  };

  const resetImage = () => {
    setFile(null);
    setSelectedImage(null);
  };
  
  const resetForm = () => {
    setFormData({
      leaderName: "",
      leaderphone: "",
      leaderBirthdate: "",
      leaderemail: "",
      leaderTeam: "",
      leaderPassword: ""
    });
    resetImage();
    setErr(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const {
      leaderName,
      leaderphone,
      leaderBirthdate,
      leaderemail,
      leaderTeam,
      leaderPassword
    } = formData;

    if (
      !leaderName ||
      !leaderphone ||
      !leaderBirthdate ||
      !leaderemail ||
      !leaderTeam ||
      !leaderPassword ||
      !file
    ) {
      setErr(true);
      return;
    }

    const data = new FormData();
    data.append("leaderName", leaderName);
    data.append("leaderphone", leaderphone);
    data.append("leaderBirthdate", leaderBirthdate);
    data.append("leaderemail", leaderemail);
    data.append("leaderTeam", leaderTeam);
    data.append("leaderPassword", leaderPassword);
    if (file) {
      data.append("file", file);
    }
    
    dispatch(addLeader(data))
      .unwrap()
      .then(() => {
        setShowForm(false);
        setToastMessage("تم إضافة القائد بنجاح");
        setShowSuccessToast(true);
        resetForm();
        dispatch(getLeaders());
      })
      .catch((err) => {
        setToastMessage(getErrorMessage(err, "فشل إضافة القائد"));
        setShowSuccessToast(true);
      });
  };

  const teamOptions = [
    "أشبال",
    "زهرات",
    "كشافة",
    "دليلات",
    "جوالة",
    "مرشدات",
    "دفاع مدني",
  ];

  const reservedTeams = leaders.map((leader) => leader.teamName);
  const availableTeams = teamOptions.filter(
    (team) => !reservedTeams.includes(team)
  );

  const canAddLeader = user?.role === "superadmin";

  return (
    <>
      {/* Toast notification */}
      <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
        <Toast 
          show={showSuccessToast} 
          onClose={() => setShowSuccessToast(false)}
          autohide
          delay={3000}
          className="custom-toast"
        >
          <Toast.Header closeButton={true}>
            <strong className="me-auto">إشعار</strong>
          </Toast.Header>
          <Toast.Body>{toastMessage}</Toast.Body>
        </Toast>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content modal-form" onClick={(e) => e.stopPropagation()}>
            <div className="bg-cover py-4 d-flex justify-content-center align-items-center">
              <div className="form-container p-4 shadow-lg rounded-4 glass-panel">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="fw-bold mb-0">تسجيل قائد فرقة</h4>
                  <button
                    className="btn-close-custom"
                    onClick={() => setShowForm(false)}
                    aria-label="Close"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="d-flex flex-column align-items-center mb-4">
                  <div className="image-upload-container">
                    <img
                      src={selectedImage || profile}
                      alt="صورة القائد"
                      className="profile-preview"
                    />
                    <div className="image-upload-overlay">
                      <label className="image-upload-button">
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={handleImageChange}
                        />
                        <FaPlus size={24} />
                      </label>
                    </div>
                  </div>
                  {selectedImage && (
                    <button onClick={resetImage} className="btn btn-sm btn-outline-danger mt-2">
                      إزالة الصورة
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="leader-form">
                  <div className="form-group">
                    <label className="form-label">
                      <FaUser className="form-icon" /> الاسم
                    </label>
                    <input
                      name="leaderName"
                      value={formData.leaderName}
                      onChange={handleChange}
                      type="text"
                      className="form-control custom-input"
                      placeholder="أدخل الاسم"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <FaPhone className="form-icon" /> رقم الهاتف
                    </label>
                    <input
                      name="leaderphone"
                      value={formData.leaderphone}
                      onChange={handleChange}
                      type="tel"
                      className="form-control custom-input"
                      placeholder="أدخل رقم الهاتف"
                      pattern="[0-9]{8,15}"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <FaCalendar className="form-icon" /> تاريخ الميلاد
                    </label>
                    <input
                      name="leaderBirthdate"
                      value={formData.leaderBirthdate}
                      onChange={handleChange}
                      type="date"
                      className="form-control custom-input"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <FaUsers className="form-icon" /> قائد فرقة
                    </label>
                    <select
                      name="leaderTeam"
                      value={formData.leaderTeam}
                      onChange={handleChange}
                      className="form-select custom-input"
                      required
                    >
                      <option value="">-- اختر الفرقة --</option>
                      {availableTeams.map((team, index) => (
                        <option key={index} value={team}>
                          {team}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <FaEnvelope className="form-icon" /> البريد الالكتروني
                    </label>
                    <input
                      name="leaderemail"
                      value={formData.leaderemail}
                      onChange={handleChange}
                      type="email"
                      className="form-control custom-input"
                      placeholder="ادخل البريد الالكتروني"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <FaLock className="form-icon" /> كلمة المرور
                    </label>
                    <input
                      name="leaderPassword"
                      value={formData.leaderPassword}
                      onChange={handleChange}
                      type="password"
                      className="form-control custom-input"
                      placeholder="••••••••"
                      minLength="6"
                      required
                    />
                  </div>
                  
                  {Err && (
                    <FormAlert variant="danger" message="يرجى ملء جميع الحقول بما في ذلك صورة القائد" />
                  )}
                  <FormAlert
                    variant="danger"
                    message={leaderError ? getErrorMessage(leaderError) : null}
                    onClose={() => dispatch(clearMembermessage())}
                  />
                  
                  <div className="form-actions">
                    <button type="submit" className="btn-custom btn-primary-custom" disabled={leaderLoading}>
                      {leaderLoading ? 'جاري الحفظ...' : 'تسجيل القائد'}
                    </button>
                    <button 
                      type="button" 
                      className="btn-custom btn-secondary-custom"
                      onClick={() => setShowForm(false)}
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <PageLayout
        className="leaders-page"
        title="قادة الفرق"
        subtitle="فريق القادة المتميزين الذين يقودون فرقنا الكشفية"
        badge="القيادة"
        actions={
          canAddLeader ? (
            <AppButton variant="primary" size="sm" icon={Plus} onClick={() => setShowForm(true)}>
              إضافة قائد
            </AppButton>
          ) : null
        }
      >
          {getleadersloading ? (
            <div className="loader-container">
              <Spinner animation="border" role="status" className="custom-spinner" />
              <span className="loading-text">جاري تحميل البيانات...</span>
            </div>
          ) : getleaderserror ? (
            <div className="error-container">
              <p className="error-message">حدث خطأ: {getleaderserror}</p>
              <button 
                className="btn-retry" 
                onClick={() => dispatch(getLeaders())}
              >
                إعادة المحاولة
              </button>
            </div>
          ) : (
            <div className="row g-4 justify-content-center leaders-grid">
              {leaders.map((leader) => (
                <div key={leader.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                  <LeaderCard 
                    leader={leader} 
                    onDeleteSuccess={() => {
                      setToastMessage("تم حذف القائد بنجاح");
                      setShowSuccessToast(true);
                    }}
                  />
                </div>
              ))}
              
              {canAddLeader && (
                <div className="col-12 col-sm-6 col-lg-4 col-xl-3 add-leader-container">
                  <div 
                    className="add-leader-card" 
                    onClick={() => setShowForm(true)}
                  >
                    <div className="add-icon-container">
                      <FaPlus className="add-icon" />
                    </div>
                    <h4 className="add-leader-title">إضافة قائد جديد</h4>
                    <p className="add-leader-text">
                      انقر لإضافة قائد جديد للفريق
                    </p>
                  </div>
                </div>
              )}
              
              {leaders.length === 0 && !canAddLeader && (
                <div className="empty-state">
                  <p>لا يوجد قادة حاليًا</p>
                </div>
              )}
            </div>
          )}
      </PageLayout>
    </>
  );
};

export default Leaders;
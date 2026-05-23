import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../css/addmember.css";
import logo from "../images/imageprofile.jpg";
import { Alert, Spinner, Toast } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { AddMember, clearMembermessage } from "../rtk/slices/MemberSlice";
import { linkContactMember } from "../rtk/slices/ContactSlice";
import { canAddMember } from "./ProtectedRoute";
import FormAlert from "./FormAlert";
import { getErrorMessage } from "../utils/apiError";

const AddMembers = () => {
  const location = useLocation();
  const contactPrefill = location.state?.fromContact ? location.state : null;
  const { user } = useSelector((state) => state.auth);
  const isLeader = user?.role === "leader";
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [Err, SetErr] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("weak");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { Addmembermessage } = useSelector((state) => state.members);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    birthdate: "",
    category: user?.groupName || "",
  });

  useEffect(() => {
    if (user?.groupName) {
      setFormData((prev) => ({ ...prev, category: user.groupName }));
    }
  }, [user?.groupName]);

  useEffect(() => {
    if (contactPrefill) {
      setFormData((prev) => ({
        ...prev,
        name: contactPrefill.name || prev.name,
        phone: contactPrefill.phone || prev.phone,
        email: contactPrefill.email || prev.email,
        category: contactPrefill.category || prev.category,
      }));
    }
  }, [contactPrefill]);

  useEffect(() => {
    return () => {
      dispatch(clearMembermessage());
    };
  }, [dispatch]);

  useEffect(() => {
    const message = Addmembermessage?.message || Addmembermessage;
    if (message && message.includes("successfully")) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
        dispatch(clearMembermessage());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [Addmembermessage, dispatch]);

  const checkPasswordStrength = (password) => {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/;
    const mediumRegex = /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;

    if (strongRegex.test(password)) return "strong";
    if (mediumRegex.test(password)) return "fair";
    return "weak";
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === "password") {
      setPasswordStrength(checkPasswordStrength(e.target.value));
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      birthdate: "",
      category: "",
    });
    setFile(null);
    setPreview(null);
    document.getElementById("photoInput").value = "";
    setPasswordStrength("weak");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, birthdate, phone, category } = formData;

    if (!name || !email || !password || !birthdate || !phone || !category || file == null) {
      SetErr(true);
    } else {
      SetErr(false);
      const data = new FormData();
      data.append("name", name);
      data.append("email", email);
      data.append("password", password);
      data.append("phone", phone);
      data.append("birthdate", birthdate);
      data.append("category", category);
      data.append("file", file);

      try {
        const result = await dispatch(AddMember(data));
        if (result.meta.requestStatus === 'fulfilled') {
          const payload = result.payload;
          const memberId = payload?.memberId;
          if (contactPrefill?.contactId && memberId) {
            await dispatch(
              linkContactMember({ contactId: contactPrefill.contactId, memberId })
            );
          }
          resetForm();
        }
      } catch (error) {
        console.error("Error adding member:", error);
      }
    }
  };

  const handlePhotoChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setLoadingImage(true);
      const objectUrl = URL.createObjectURL(selectedFile);
      setFile(selectedFile);

      const img = new Image();
      img.src = objectUrl;
      img.onload = () => {
        setPreview(objectUrl);
        setLoadingImage(false);
      };
    }
  };

  const handlePhotoDelete = () => {
    setFile(null);
    setPreview(null);
    document.getElementById("photoInput").value = "";
  };

  const displayMessage = Addmembermessage?.message || Addmembermessage;

  if (!canAddMember(user)) {
    return (
      <div className="container py-5 text-center text-danger" dir="rtl">
        ليس لديك صلاحية لإضافة أعضاء
      </div>
    );
  }

  return (
    <header className="member-form-bg d-flex align-items-center justify-content-center min-vh-100 text-end py-5">
      <Toast
        show={showSuccess}
        onClose={() => setShowSuccess(false)}
        delay={2000}
        autohide
        className="position-fixed top-0 end-0 m-3"
        bg="success"
      >
        <Toast.Header closeButton={false}>
          <strong className="me-auto">نجاح</strong>
        </Toast.Header>
        <Toast.Body className="text-white">تمت الإضافة بنجاح</Toast.Body>
      </Toast>

      <div
        className="glass-card p-5 rounded-4 shadow-lg"
        style={{ maxWidth: "500px", width: "100%" }}
      >
        <h3 className="text-white fw-bold mb-4 text-center">تسجيل عنصر كشفي</h3>

        {contactPrefill && (
          <div className="alert alert-success mb-3" role="alert">
            طلب انضمام مقبول — أكمل الصورة وكلمة المرور ثم احفظ لإضافة العضو إلى الفرقة
            {contactPrefill.category ? ` (${contactPrefill.category})` : ''}.
          </div>
        )}

        <div className="text-center mb-4">
          <label htmlFor="photoInput" className="d-block position-relative">
            {loadingImage ? (
              <Spinner animation="border" variant="light" />
            ) : (
              <img
                src={preview || logo}
                alt="Profile"
                className="rounded-circle shadow"
                style={{
                  width: "130px",
                  height: "130px",
                  objectFit: "cover",
                  cursor: "pointer",
                  border: "4px solid rgba(255,255,255,0.5)",
                  boxShadow: "0 0 15px rgba(255,255,255,0.2)",
                  transition: "transform 0.3s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.transform = "scale(1.05)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              />
            )}
          </label>
          <input
            type="file"
            id="photoInput"
            hidden
            accept="image/*"
            onChange={handlePhotoChange}
          />
          <small className="text-light d-block mt-2">اضغط لتحديد صورة</small>
          {file && (
            <button
              className="btn btn-danger mt-2 rounded-pill btn-sm glow-danger"
              onClick={handlePhotoDelete}
            >
              حذف الصورة
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <FormAlert
            variant="danger"
            message={
              Err
                ? "يرجى ملء جميع الحقول"
                : displayMessage && !showSuccess && !String(displayMessage).includes("successfully")
                ? getErrorMessage(displayMessage)
                : null
            }
            onClose={() => dispatch(clearMembermessage())}
          />

          <div className="mb-3">
            <label className="form-label text-white">الاسم الكامل</label>
            <input
              type="text"
              className="form-control text-end glass-input"
              placeholder="أدخل الاسم الكامل"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-white">البريد الإلكتروني</label>
            <input
              type="email"
              className="form-control text-end glass-input"
              placeholder="example@domain.com"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <div className="email-valid">✓</div>
          </div>

          <div className="mb-3">
            <label className="form-label text-white">كلمة المرور</label>
            <input
              type="password"
              className="form-control text-end glass-input"
              placeholder="••••••••"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength="6"
            />
            <div className={`password-strength ${passwordStrength}`} />
          </div>

          <div className="mb-3">
            <label className="form-label text-white">رقم الهاتف</label>
            <input
              type="tel"
              className="form-control text-end glass-input"
              placeholder="مثال: 961xxxxxxxx"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-white">تاريخ الميلاد</label>
            <input
              type="date"
              className="form-control text-end glass-input"
              name="birthdate"
              value={formData.birthdate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-white">الفرقة</label>
            {isLeader ? (
              <input
                type="text"
                className="form-control text-end glass-input"
                value={formData.category}
                readOnly
              />
            ) : (
              <select
                className="form-select text-end glass-input"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">اختر الفرقة</option>
                <option value="كشافة">كشافة</option>
                <option value="دفاع مدني">دفاع مدني</option>
                <option value="مرشدات">مرشدات</option>
                <option value="جوالة">جوالة</option>
                <option value="أشبال">أشبال</option>
                <option value="زهرات">زهرات</option>
                <option value="دليلات">دليلات</option>
              </select>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-outline-light w-100 rounded-pill fw-bold glow-button mb-3"
          >
            تسجيل
          </button>

          <button
            type="button"
            className="btn btn-outline-warning w-100 rounded-pill fw-bold glow-warning"
            onClick={() => navigate("/groups")}
          >
            رجوع
          </button>

        </form>
      </div>
    </header>
  );
};

export default AddMembers;
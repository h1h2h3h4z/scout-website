import { useState } from "react";
import profile from "../images/imageprofile.jpg";
import { useDispatch } from "react-redux";
import { addLeader } from "../rtk/slices/MemberSlice";
import { Alert } from "react-bootstrap";

const AddLeader = () => {
  const dispatch = useDispatch();
  const [selectedImage, setSelectedImage] = useState(null);
  const [file, setFile] = useState(null);
  const [Err, setErr] = useState(false);
  const [formData, setFormData] = useState({
    leaderName: "",
    leaderphone: "",
    leaderBirthdate: "",
    leaderemail: "",
    leaderTeam: "",
    leaderPassword: "" // Added password field
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const {
      leaderName,
      leaderphone,
      leaderBirthdate,
      leaderemail,
      leaderTeam,
      leaderPassword // Added password
    } = formData;

    if (
      !leaderName ||
      !leaderphone ||
      !leaderBirthdate ||
      !leaderemail ||
      !leaderTeam ||
      !leaderPassword || // Added password validation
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
    data.append("leaderPassword", leaderPassword); // Added password
    if (file) {
      data.append("file", file);
    }

    dispatch(addLeader(data));
  };

  return (
    <div
      className="bg-cover py-5 d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div
        className="form-container p-4 shadow-lg rounded-4 bg-white"
        style={{ width: "100%", maxWidth: "500px" }}
      >
        <h4 className="mb-4 text-center fw-bold">تسجيل قائد فرقة</h4>

        {/* صورة القائد */}
        <div className="d-flex flex-column align-items-center mb-4">
          <div
            className="rounded-circle overflow-hidden border"
            style={{ width: "120px", height: "120px" }}
          >
            <img
              src={selectedImage || profile}
              alt="صورة العضو"
              className="w-100 h-100 object-fit-cover"
            />
          </div>
          <div className="d-flex gap-2 mt-2">
            <label className="btn btn-sm btn-outline-secondary">
              اختر صورة القائد
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />
            </label>
            {selectedImage && (
              <button
                onClick={resetImage}
                className="btn btn-sm btn-outline-danger"
              >
                إزالة
              </button>
            )}
          </div>
        </div>

        {/* نموذج البيانات */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">الاسم</label>
            <input
              name="leaderName"
              value={formData.leaderName}
              onChange={handleChange}
              type="text"
              className="form-control"
              placeholder="أدخل الاسم"
              required
            />
          </div>
          
          <div className="mb-3">
            <label className="form-label">رقم الهاتف</label>
            <input
              name="leaderphone"
              value={formData.leaderphone}
              onChange={handleChange}
              type="tel"
              className="form-control"
              placeholder="أدخل رقم الهاتف"
              pattern="[0-9]{8,15}"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">تاريخ الميلاد</label>
            <input
              name="leaderBirthdate"
              value={formData.leaderBirthdate}
              onChange={handleChange}
              type="date"
              className="form-control"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">قائد فرقة</label>
            <select
              name="leaderTeam"
              value={formData.leaderTeam}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">-- اختر الفرقة --</option>
              <option value="أشبال">أشبال</option>
              <option value="زهرات">زهرات</option>
              <option value="كشافة">كشافة</option>
              <option value="دليلات">دليلات</option>
              <option value="جوالة">جوالة</option>
              <option value="مرشدات">مرشدات</option>
              <option value="دفاع مدني">دفاع مدني</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">البريد الالكتروني</label>
            <input
              name="leaderemail"
              value={formData.leaderemail}
              onChange={handleChange}
              type="email"
              className="form-control"
              placeholder="ادخل البريد الالكتروني"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">كلمة المرور</label>
            <input
              name="leaderPassword"
              value={formData.leaderPassword}
              onChange={handleChange}
              type="password"
              className="form-control"
              placeholder="••••••••"
              minLength="6"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            تسجيل
          </button>
          
          {Err && (
            <Alert variant="danger" className="mt-3">
              يرجى ملء جميع الحقول
            </Alert>
          )}
        </form>
      </div>
    </div>
  );
};

export default AddLeader;
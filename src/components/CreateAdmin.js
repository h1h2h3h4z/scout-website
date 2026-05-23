import React, { useState, useRef, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { addAdmin } from "../rtk/slices/MemberSlice";
import { useDispatch } from "react-redux";
import { 
  FaUser, FaEnvelope, FaPhone, FaLock, FaCalendarAlt, 
  FaUserShield, FaImage, FaEye, FaEyeSlash, FaTrash, FaCheckCircle, 
  FaExclamationTriangle, FaCheckDouble
} from "react-icons/fa";

const CreateAdmin = () => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    birthDate: null,
    role: "moderator", // Default role
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  // Auto-hide alert after 5 seconds
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (submitAttempted) {
      validateField(name, value);
    }
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    switch (name) {
      case "name":
        if (!value.trim()) newErrors.name = "Name is required";
        else if (value.trim().length < 2) newErrors.name = "Name must be at least 2 characters";
        else delete newErrors.name;
        break;
      case "email":
        if (!value.trim()) newErrors.email = "Email is required";
        else if (!emailRegex.test(value)) newErrors.email = "Invalid email format";
        else delete newErrors.email;
        break;
      case "phone":
        if (!value.trim()) newErrors.phone = "Phone is required";
        else if (!phoneRegex.test(value)) newErrors.phone = "Invalid phone number format";
        else delete newErrors.phone;
        break;
      case "password":
        if (!value) newErrors.password = "Password is required";
        else if (value.length < 8) newErrors.password = "Password must be at least 8 characters";
        else if (!passwordRegex.test(value)) newErrors.password = "Password must include uppercase, lowercase, number and special character";
        else delete newErrors.password;
        
        // Validate confirm password as well when password changes
        if (formData.confirmPassword && value !== formData.confirmPassword) {
          newErrors.confirmPassword = "Passwords do not match";
        } else if (formData.confirmPassword) {
          delete newErrors.confirmPassword;
        }
        break;
      case "confirmPassword":
        if (!value) newErrors.confirmPassword = "Confirm password is required";
        else if (value !== formData.password) newErrors.confirmPassword = "Passwords do not match";
        else delete newErrors.confirmPassword;
        break;
      case "role":
        if (!value) newErrors.role = "Role is required";
        else delete newErrors.role;
        break;
      case "birthDate":
        if (!value) newErrors.birthDate = "Birth date is required";
        else {
          const today = new Date();
          const eighteenYearsAgo = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
          if (value > eighteenYearsAgo) {
            newErrors.birthDate = "Admin must be at least 18 years old";
          } else {
            delete newErrors.birthDate;
          }
        }
        break;
      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        setErrors({ ...errors, photo: "Photo must be less than 5MB" });
        return;
      }
      
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        setErrors({ ...errors, photo: "Only JPG, JPEG, and PNG formats are allowed" });
        return;
      }
      
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
      if (errors.photo) {
        const newErrors = { ...errors };
        delete newErrors.photo;
        setErrors(newErrors);
      }
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (submitAttempted) {
      setErrors({ ...errors, photo: "Photo is required" });
    }
  };

  const handleDateChange = (date) => {
    setFormData({ ...formData, birthDate: date });
    if (submitAttempted) {
      validateField("birthDate", date);
    }
  };

  const validateAll = () => {
    const newErrors = {};
    let isValid = true;
    
    // Validate each field
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== 'confirmPassword') { // confirmPassword is handled when validating password
        const fieldValid = validateField(key, value);
        if (!fieldValid) isValid = false;
      }
    });
    
    // Validate photo separately
    if (!photo) {
      newErrors.photo = "Photo is required";
      isValid = false;
    }
    
    setErrors(prevErrors => ({ ...prevErrors, ...newErrors }));
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
   
    if (!validateAll()) {
      setAlertMessage({
        type: "danger",
        text: "Please correct the errors before submitting"
      });
      // Scroll to top to show the alert message
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setLoading(true);
      
      // Create FormData
      const {name, email, phone, password, birthDate, role} = formData;
      const data = new FormData();
      data.append("name", name.trim());
      data.append("phone", phone.trim());
      data.append("email", email.trim());
      data.append("role", role);
      data.append("password", password);
      
      // Format date as YYYY-MM-DD
      if (birthDate) {
        const formattedDate = birthDate.toISOString().split('T')[0];
        data.append("birthDate", formattedDate);
      }
      
      if (photo) {
        data.append("file", photo);
      }
      
      // Dispatch action
      const result = await dispatch(addAdmin(data)).unwrap();
      
      // Reset form on success
      setAlertMessage({
        type: "success",
        text: "Admin created successfully!"
      });
      
      setFormData({
        name: "",
        phone: "",
        email: "",
        password: "",
        confirmPassword: "",
        birthDate: null,
        role: "moderator",
      });
      setPhoto(null);
      setPhotoPreview(null);
      setErrors({});
      setSubmitAttempted(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      
    } catch (error) {
      setAlertMessage({
        type: "danger",
        text: error?.message || "Failed to create admin"
      });
    } finally {
      setLoading(false);
      // Scroll to top to show the alert message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getFieldStatus = (fieldName) => {
    if (!submitAttempted) return "";
    return errors[fieldName] ? "is-invalid" : "is-valid";
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {alertMessage && (
            <div className={`alert alert-${alertMessage.type} alert-dismissible fade show mb-4`} role="alert">
              {alertMessage.type === "success" ? (
                <FaCheckDouble className="me-2" />
              ) : (
                <FaExclamationTriangle className="me-2" />
              )}
              {alertMessage.text}
              <button type="button" className="btn-close" onClick={() => setAlertMessage(null)}></button>
            </div>
          )}
          
          <div className="card border-0 shadow-lg">
            <div className="card-header bg-primary text-white">
              <h3 className="mb-0">
                <FaUserShield className="me-2" />
                Create New Admin
              </h3>
            </div>
            <div className="card-body p-4">
              <form ref={formRef} onSubmit={handleSubmit} className="needs-validation">
                <div className="row">
                  {/* Left column */}
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaUser className="me-2" />
                        Full Name
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaUser />
                        </span>
                        <input 
                          type="text" 
                          name="name" 
                          className={`form-control ${getFieldStatus("name")}`}
                          placeholder="Enter full name"
                          value={formData.name} 
                          onChange={handleChange} 
                        />
                      </div>
                      {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaEnvelope className="me-2" />
                        Email Address
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaEnvelope />
                        </span>
                        <input 
                          type="email" 
                          name="email" 
                          className={`form-control ${getFieldStatus("email")}`}
                          placeholder="Enter email address"
                          value={formData.email} 
                          onChange={handleChange} 
                        />
                      </div>
                      {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaPhone className="me-2" />
                        Phone Number
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaPhone />
                        </span>
                        <input 
                          type="text" 
                          name="phone" 
                          className={`form-control ${getFieldStatus("phone")}`}
                          placeholder="+1234567890"
                          value={formData.phone} 
                          onChange={handleChange} 
                        />
                      </div>
                      {errors.phone && <div className="invalid-feedback d-block">{errors.phone}</div>}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaCalendarAlt className="me-2" />
                        Birth Date
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaCalendarAlt />
                        </span>
                        <DatePicker 
                          selected={formData.birthDate} 
                          onChange={handleDateChange} 
                          className={`form-control ${getFieldStatus("birthDate")}`}
                          dateFormat="yyyy-MM-dd"
                          maxDate={new Date()}
                          showYearDropdown
                          yearDropdownItemNumber={100}
                          placeholderText="Select birth date"
                        />
                      </div>
                      {errors.birthDate && <div className="invalid-feedback d-block">{errors.birthDate}</div>}
                    </div>
                  </div>

                  {/* Right column */}
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaLock className="me-2" />
                        Password
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaLock />
                        </span>
                        <input 
                          type={showPassword ? "text" : "password"} 
                          name="password" 
                          className={`form-control ${getFieldStatus("password")}`}
                          placeholder="Create strong password"
                          value={formData.password} 
                          onChange={handleChange} 
                        />
                        <button 
                          type="button" 
                          className="btn btn-outline-secondary" 
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                      {!errors.password && formData.password && (
                        <div className="password-strength mt-2">
                          <small className="text-success">
                            <FaCheckCircle className="me-1" />
                            Password strength: Strong
                          </small>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaLock className="me-2" />
                        Confirm Password
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaLock />
                        </span>
                        <input 
                          type={showConfirmPassword ? "text" : "password"} 
                          name="confirmPassword" 
                          className={`form-control ${getFieldStatus("confirmPassword")}`}
                          placeholder="Confirm your password"
                          value={formData.confirmPassword} 
                          onChange={handleChange} 
                        />
                        <button 
                          type="button" 
                          className="btn btn-outline-secondary" 
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaUserShield className="me-2" />
                        Admin Role
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <FaUserShield />
                        </span>
                        <select 
                          name="role" 
                          className={`form-select ${getFieldStatus("role")}`}
                          value={formData.role} 
                          onChange={handleChange}
                        >
                          <option value="">-- Select Role --</option>
                          <option value="moderator">Moderator</option>
                          <option value="superadmin">Super Admin</option>
                        </select>
                      </div>
                      {errors.role && <div className="invalid-feedback d-block">{errors.role}</div>}
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        <FaImage className="me-2" />
                        Profile Photo
                      </label>
                      <div className="input-group mb-3">
                        <span className="input-group-text bg-light">
                          <FaImage />
                        </span>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className={`form-control ${getFieldStatus("photo")}`}
                          accept="image/png, image/jpeg, image/jpg"
                          onChange={handlePhotoChange} 
                        />
                      </div>
                      {errors.photo && <div className="invalid-feedback d-block">{errors.photo}</div>}
                      
                      {photoPreview && (
                        <div className="photo-preview text-center p-3 border rounded bg-light mt-3">
                          <img 
                            src={photoPreview} 
                            alt="Profile Preview" 
                            className="img-thumbnail rounded-circle" 
                            style={{ width: 120, height: 120, objectFit: 'cover' }} 
                          />
                          <div className="mt-2">
                            <button 
                              type="button" 
                              onClick={removePhoto} 
                              className="btn btn-sm btn-outline-danger"
                            >
                              <FaTrash className="me-1" /> Remove Photo
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-grid gap-2 mt-4">
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-lg" 
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Creating Admin...
                      </>
                    ) : (
                      <>
                        <FaUserShield className="me-2" />
                        Create Admin
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAdmin;
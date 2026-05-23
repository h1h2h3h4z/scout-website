import { useState, useEffect } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../css/ActivityCard.css';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AddActivity, getActivityCards } from '../rtk/slices/ActivitieSlices';
import { canManageActivities } from './ProtectedRoute';
import FormAlert from './FormAlert';
import { getErrorMessage } from '../utils/apiError';
import '../css/ActivityPages.css';

export default function ActivityForm() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { activityCards, activityError } = useSelector((state) => state.activity);
  const [activity, setActivity] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    participants_count: "",
    activity_card_id: ""
  });
  
  const [photos, setPhotos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formAlert, setFormAlert] = useState({ show: false, type: "", message: "" });
  const [validatedFields, setValidatedFields] = useState({});

  useEffect(() => {
    if (canManageActivities(user)) {
      dispatch(getActivityCards());
    }
  }, [dispatch, user]);
  
  // Reset alert after 5 seconds
  useEffect(() => {
    if (formAlert.show) {
      const timer = setTimeout(() => {
        setFormAlert({ show: false, type: "", message: "" });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [formAlert]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setActivity({
      ...activity,
      [name]: value
    });
    
    // Mark field as validated once it has a value
    if (value) {
      setValidatedFields(prev => ({...prev, [name]: true}));
    }
  };
  
  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    // Mark field as validated when user leaves it
    setValidatedFields(prev => ({...prev, [name]: true}));
  };
  
  const handlePhotoSelect = (e) => {
    const newFiles = Array.from(e.target.files).map(file => ({
      file,
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      preview: URL.createObjectURL(file)
    }));
    setPhotos([...photos, ...newFiles]);
    e.target.value = null;
  };
  
  const handleRemovePhoto = (photoId) => {
    setPhotos(prevPhotos => {
      const updatedPhotos = prevPhotos.filter(photo => photo.id !== photoId);
      // Revoke the URL for the removed photo to prevent memory leaks
      const removedPhoto = prevPhotos.find(photo => photo.id === photoId);
      if (removedPhoto) {
        URL.revokeObjectURL(removedPhoto.preview);
      }
      return updatedPhotos;
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as validated
    const allFields = {
      title: true,
      description: true,
      date: true,
      location: true,
      activity_card_id: true,
    };
    setValidatedFields(allFields);

    if (!activity.title || !activity.description || !activity.date || !activity.location || !activity.activity_card_id) {
      setFormAlert({
        show: true,
        type: "danger",
        message: activity.activity_card_id
          ? "يرجى تعبئة جميع الحقول المطلوبة"
          : "يجب اختيار بطاقة نشاط أولاً — أنشئ بطاقة من صفحة بطاقة النشاط"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData object
      const formData = new FormData();

      // Append activity data
      Object.keys(activity).forEach(key => {
        if (activity[key]) {
          formData.append(key, activity[key]);
        }
      });

      // Append photos
      photos.forEach((photo, index) => {
        formData.append(`photos`, photo.file);
      });

      // Example API endpoint - replace with your actual endpoint
     

     

      const result = await dispatch(AddActivity(formData));
      if (result.meta.requestStatus !== 'fulfilled') {
        setFormAlert({
          show: true,
          type: 'danger',
          message: getErrorMessage(result.payload, 'فشل إنشاء النشاط'),
        });
        return;
      }
      // Clean up object URLs to prevent memory leaks
      photos.forEach(photo => URL.revokeObjectURL(photo.preview));
     
      // Reset form
      // setActivity({
      //   title: "",
      //   description: "",
      //   date: "",
      //   location: "",
      //   participants_count: "",
      //   activity_card_id: ""
      // });
      setPhotos([]);
      setValidatedFields({});
      
      setFormAlert({
        show: true,
        type: "success",
        message: "Activity created successfully!"
      });
    } catch (error) {
      console.error('Error:', error);
      setFormAlert({
        show: true,
        type: "danger",
        message: "Error creating activity. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Function to handle drag and drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFiles = Array.from(e.dataTransfer.files)
      .filter(file => file.type.startsWith('image/'))
      .map(file => ({
        file,
        id: Date.now() + Math.random().toString(36).substr(2, 9),
        preview: URL.createObjectURL(file)
      }));

    setPhotos(prevPhotos => [...prevPhotos, ...droppedFiles]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      photos.forEach(photo => URL.revokeObjectURL(photo.preview));
    };
  }, []);

  const isInvalid = (fieldName) => {
    return validatedFields[fieldName] && !activity[fieldName];
  };
  
  return (
    <div className="activity-form-page app-page" dir="rtl">
      <div className="container">
        <div className="activity-form-shell">
          <div className="activity-form-shell__header">
            <h2>إضافة نشاط جديد</h2>
            <p className="mb-0 small opacity-90">يجب اختيار بطاقة نشاط مسبقاً</p>
          </div>

          <div className="activity-form-shell__body">
          {formAlert.show && (
            <FormAlert
              variant={formAlert.type === 'success' ? 'success' : 'danger'}
              message={formAlert.message}
              onClose={() => setFormAlert({ show: false, type: '', message: '' })}
            />
          )}
          <FormAlert
            variant="danger"
            message={activityError && !formAlert.show ? getErrorMessage(activityError) : null}
          />
          
          <form onSubmit={handleSubmit} className="needs-validation" noValidate encType="multipart/form-data">
            <div className="row mb-4">
              <div className="col-12">
                {/* Title Field */}
                <div className="mb-3">
                  <label htmlFor="title" className="form-label">عنوان النشاط *</label>
                  <div className="input-group has-validation">
                    <input
                      type="text"
                      className={`form-control ${isInvalid('title') ? 'is-invalid' : ''}`}
                      id="title"
                      name="title"
                      value={activity.title}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter a descriptive title"
                      required
                    />
                    {isInvalid('title') && (
                      <div className="invalid-feedback">
                        Please provide an activity title.
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Description Field */}
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">الوصف *</label>
                  <textarea
                    className={`form-control ${isInvalid('description') ? 'is-invalid' : ''}`}
                    id="description"
                    name="description"
                    value={activity.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Provide details about this activity"
                    rows="4"
                    required
                  ></textarea>
                  {isInvalid('description') && (
                    <div className="invalid-feedback">
                      Please provide a description.
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="row mb-4">
              {/* Date Field */}
              <div className="col-md-6 mb-3">
                <label htmlFor="date" className="form-label">التاريخ *</label>
                <div className="input-group has-validation">
                  <span className="input-group-text">
                    <i className="bi bi-calendar"></i>
                  </span>
                  <input
                    type="date"
                    className={`form-control ${isInvalid('date') ? 'is-invalid' : ''}`}
                    id="date"
                    name="date"
                    value={activity.date}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                  />
                  {isInvalid('date') && (
                    <div className="invalid-feedback">
                      Please select a date.
                    </div>
                  )}
                </div>
              </div>
              
              {/* Location Field */}
              <div className="col-md-6 mb-3">
                <label htmlFor="location" className="form-label">المكان *</label>
                <div className="input-group has-validation">
                  <span className="input-group-text">
                    <i className="bi bi-geo-alt"></i>
                  </span>
                  <input
                    type="text"
                    className={`form-control ${isInvalid('location') ? 'is-invalid' : ''}`}
                    id="location"
                    name="location"
                    value={activity.location}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter location"
                    required
                  />
                  {isInvalid('location') && (
                    <div className="invalid-feedback">
                      Please provide a location.
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="row mb-4">
              {/* Participants Count Field */}
              <div className="col-md-6 mb-3">
                <label htmlFor="participants_count" className="form-label">عدد المشاركين</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-people"></i>
                  </span>
                  <input
                    type="number"
                    className="form-control"
                    id="participants_count"
                    name="participants_count"
                    value={activity.participants_count}
                    onChange={handleChange}
                    placeholder="Enter number"
                    min="1"
                  />
                </div>
              </div>
              
              {/* Activity Card — required */}
              <div className="col-md-6 mb-3">
                <label htmlFor="activity_card_id" className="form-label">بطاقة النشاط *</label>
                <select
                  className={`form-control ${isInvalid('activity_card_id') ? 'is-invalid' : ''}`}
                  id="activity_card_id"
                  name="activity_card_id"
                  value={activity.activity_card_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">اختر بطاقة نشاط...</option>
                  {activityCards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.activity_title} (#{card.id})
                    </option>
                  ))}
                </select>
                {activityCards.length === 0 && (
                  <small className="text-warning d-block mt-1">
                    لا توجد بطاقات.{' '}
                    <Link to="/activity-card">أنشئ بطاقة نشاط أولاً</Link>
                  </small>
                )}
              </div>
            </div>
            
            {/* Photo Upload Section */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0 d-flex align-items-center">
                  <i className="bi bi-image me-2 text-primary"></i>
                  Activity Photos
                </h5>
                <span className="badge bg-primary rounded-pill px-3 py-2">
                  {photos.length} photo{photos.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              {/* Photo Gallery */}
              <div className="row g-3 mb-3">
                {photos.map((photo) => (
                  <div key={photo.id} className="col-6 col-sm-4 col-md-3 col-lg-3 photo-gallery-item">
                    <div className="card h-100 position-relative">
                      <img 
                        src={photo.preview} 
                        className="card-img-top"
                        alt="Preview"
                        onError={(e) => {
                          e.target.src = "/api/placeholder/200/200";
                        }}
                        style={{ height: "160px", objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 m-2 remove-photo-btn"
                        title="Remove photo"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                      <div className="card-footer bg-dark bg-opacity-75 text-white p-2 text-center small text-truncate">
                        {photo.file.name}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Add Photo Button */}
                <div className="col-6 col-sm-4 col-md-3 col-lg-3">
                  <div className="card h-100 border-dashed">
                    <label className="h-100 d-flex flex-column align-items-center justify-content-center m-0" style={{ cursor: "pointer" }}>
                      <div className="text-center p-4">
                        <div className="btn btn-outline-primary btn-lg rounded-circle mb-2">
                          <i className="bi bi-plus fs-4"></i>
                        </div>
                        <div className="text-primary fw-medium">Add Photo</div>
                      </div>
                      <input 
                        type="file" 
                        className="d-none" 
                        onChange={handlePhotoSelect}
                        accept="image/*"
                        multiple
                      />
                    </label>
                  </div>
                </div>
              </div>
              
              {/* Drop Zone */}
              <div 
                className="dropzone-area"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <div className="card border-dashed w-100">
                  <label className="card-body text-center py-4" style={{ cursor: "pointer" }}>
                    <div className="mb-3">
                      <i className="bi bi-cloud-arrow-up text-primary display-4"></i>
                    </div>
                    <h5 className="card-title fw-semibold">Drop files here or click to upload</h5>
                    <p className="card-text text-muted">PNG, JPG or JPEG (MAX. 5MB per file)</p>
                    <input 
                      type="file" 
                      className="d-none" 
                      onChange={handlePhotoSelect}
                      multiple
                      accept="image/*"
                    />
                  </label>
                </div>
              </div>
            </div>
            
            {/* Submit Button */}
            <div className="d-grid gap-2">
              <button
                type="submit"
                className="btn btn-submit btn-lg w-100"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle me-2" />
                    حفظ النشاط
                  </>
                )}
              </button>
            </div>
          </form>
          </div>
        </div>
      </div>
    </div>
  );
}
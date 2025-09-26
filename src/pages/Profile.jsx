import React, { useState, useEffect, useRef } from 'react';
import { useAppSelector, useAppDispatch } from '../hooks/reduxHooks';
import { getProfile, updateProfile } from '../store/slices/authSlice';
import { 
  User, Mail, Calendar, Phone, MapPin, Edit, Shield, 
  CheckCircle, Clock, Camera, Save, X, Upload,
  Globe, Building, FileText, CheckSquare
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Profile = () => {
  const { user, isLoading, isProfileLoading, isUpdating } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const fileInputRef = useRef(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    website: '',
    company: '',
    profile_image: null
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
        website: user.website || '',
        company: user.company || '',
        profile_image: null
      });
      setImagePreview(user.profile_image || null);
    }
  }, [user]);

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check file type and size
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('Image size should be less than 5MB');
        return;
      }

      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    
    // Append text fields
    Object.keys(formData).forEach(key => {
      if (key !== 'profile_image' && formData[key] !== user[key]) {
        submitData.append(key, formData[key]);
      }
    });
    
    // Append image if selected
    if (selectedImage) {
      submitData.append('profile_image', selectedImage);
    }
    
    // Remove profile_image field if no new image selected
    if (!selectedImage) {
      submitData.delete('profile_image');
    }
    
    // try {
      const result = await dispatch(updateProfile(submitData));
      if (result.success) {
        setIsEditing(false);
        setSelectedImage(null);
        // Refresh profile data
        dispatch(getProfile());
      }
    // } catch (error) {
    //   console.error('Profile update failed:', error);
    // }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedImage(null);
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
        website: user.website || '',
        company: user.company || '',
        profile_image: null
      });
      setImagePreview(user.profile_image || null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(user?.profile_image || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Not available';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Calculate account age
  const getAccountAge = (createdAt) => {
    if (!createdAt) return 'Not available';
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months`;
    return `${Math.floor(diffDays / 365)} years`;
  };

  // Get user status badge
  const getStatusBadge = (user) => {
    if (user?.email_verified_at) {
      return <span className="badge bg-success"><CheckCircle size={12} className="me-1" /> Verified</span>;
    }
    return <span className="badge bg-warning"><Clock size={12} className="me-1" /> Pending</span>;
  };

  if (isLoading || isProfileLoading) {
    return (
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center p-5">
                <LoadingSpinner size="lg" text="Loading profile..." />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col">
          <h1 className="h2 fw-bold text-dark">User Profile</h1>
          <p className="text-muted">Manage your account information</p>
        </div>
        <div className="col-auto">
          {!isEditing ? (
            <button 
              className="btn btn-outline-primary"
              onClick={() => setIsEditing(true)}
            >
              <Edit size={16} className="me-2" />
              Edit Profile
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-secondary"
                onClick={handleCancel}
                disabled={isUpdating}
              >
                <X size={16} className="me-2" />
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <LoadingSpinner size="sm" text="Saving..." />
                ) : (
                  <>
                    <Save size={16} className="me-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="card border-0 shadow-sm">
            {/* Profile Header with Image */}
            <div className="card-header bg-white py-4">
              <div className="d-flex align-items-center">
                {/* Profile Image Section */}
                <div className="position-relative me-4">
                  <div className="bg-primary rounded-circle overflow-hidden" 
                       style={{ width: '80px', height: '80px' }}>
                    {imagePreview ? (
                      <img 
                        src={imagePreview} 
                        alt="Profile" 
                        className="w-100 h-100 object-fit-cover"
                      />
                    ) : (
                      <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-light">
                        <User size={32} className="text-muted" />
                      </div>
                    )}
                  </div>
                  
                  {isEditing && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary position-absolute bottom-0 end-0 rounded-circle"
                        style={{ width: '32px', height: '32px' }}
                        onClick={triggerFileInput}
                      >
                        <Camera size={14} />
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageSelect}
                        accept="image/*"
                        className="d-none"
                      />
                    </>
                  )}
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-1">
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="form-control form-control-lg fw-bold border-0 p-0 bg-transparent"
                        style={{ fontSize: '1.5rem', maxWidth: '300px' }}
                        placeholder="Enter your name"
                      />
                    ) : (
                      <h4 className="mb-0 fw-bold me-2">{user?.name || 'No Name Provided'}</h4>
                    )}
                    {!isEditing && getStatusBadge(user)}
                  </div>
                  <p className="text-muted mb-0">
                    Member since {formatDate(user?.created_at)}
                  </p>
                  
                  {isEditing && selectedImage && (
                    <div className="mt-2 d-flex align-items-center gap-2">
                      <span className="text-success small">
                        <Upload size={12} className="me-1" />
                        New image selected
                      </span>
                      <button 
                        type="button" 
                        className="btn btn-sm btn-outline-danger"
                        onClick={removeImage}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="text-end">
                  <div className="text-muted small">Account Age</div>
                  <div className="fw-bold text-primary">{getAccountAge(user?.created_at)}</div>
                </div>
              </div>
            </div>
            
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  {/* Personal Information */}
                  <div className="col-12 col-md-6">
                    <h6 className="fw-bold mb-3 text-primary">
                      <User size={16} className="me-2" />
                      Personal Information
                    </h6>
                    
                    <div className="mb-3">
                      <label className="form-label small text-muted">Email Address</label>
                      {isEditing ? (
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="form-control"
                          disabled // Email usually shouldn't be editable
                        />
                      ) : (
                        <div className="d-flex align-items-center">
                          <Mail size={18} className="text-muted me-3" />
                          <div>
                            <strong>{user?.email || 'No email provided'}</strong>
                            {user?.email_verified_at && (
                              <small className="text-success d-block">
                                <CheckCircle size={12} className="me-1" />
                                Verified
                              </small>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-muted">Phone Number</label>
                      {isEditing ? (
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter phone number"
                        />
                      ) : (
                        user?.phone && (
                          <div className="d-flex align-items-center">
                            <Phone size={18} className="text-muted me-3" />
                            <strong>{user.phone}</strong>
                          </div>
                        )
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-muted">Address</label>
                      {isEditing ? (
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className="form-control"
                          rows="2"
                          placeholder="Enter your address"
                        />
                      ) : (
                        user?.address && (
                          <div className="d-flex align-items-center">
                            <MapPin size={18} className="text-muted me-3" />
                            <strong>{user.address}</strong>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="col-12 col-md-6">
                    <h6 className="fw-bold mb-3 text-primary">
                      <FileText size={16} className="me-2" />
                      Additional Information
                    </h6>
                    
                    <div className="mb-3">
                      <label className="form-label small text-muted">Bio</label>
                      {isEditing ? (
                        <textarea
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          className="form-control"
                          rows="3"
                          placeholder="Tell us about yourself..."
                        />
                      ) : (
                        user?.bio && <p className="mb-0">{user.bio}</p>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-muted">Website</label>
                      {isEditing ? (
                        <input
                          type="url"
                          name="website"
                          value={formData.website}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="https://example.com"
                        />
                      ) : (
                        user?.website && (
                          <div className="d-flex align-items-center">
                            <Globe size={18} className="text-muted me-3" />
                            <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                              {user.website}
                            </a>
                          </div>
                        )
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-muted">Company</label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Your company name"
                        />
                      ) : (
                        user?.company && (
                          <div className="d-flex align-items-center">
                            <Building size={18} className="text-muted me-3" />
                            <strong>{user.company}</strong>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Account Information Section */}
                <hr className="my-4" />
                
                <h6 className="fw-bold mb-3 text-primary">
                  <Shield size={16} className="me-2" />
                  Account Information
                </h6>
                
                <div className="row">
                  <div className="col-12 col-md-6">
                    <div className="d-flex align-items-center mb-3">
                      <User size={18} className="text-muted me-3" />
                      <div>
                        <small className="text-muted d-block">User ID</small>
                        <strong>#{user?.id || 'N/A'}</strong>
                      </div>
                    </div>

                    <div className="d-flex align-items-center mb-3">
                      <Calendar size={18} className="text-muted me-3" />
                      <div>
                        <small className="text-muted d-block">Registered On</small>
                        <strong>{formatDate(user?.created_at)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="d-flex align-items-center mb-3">
                      <Clock size={18} className="text-muted me-3" />
                      <div>
                        <small className="text-muted d-block">Last Updated</small>
                        <strong>{formatDate(user?.updated_at) || 'Never'}</strong>
                      </div>
                    </div>

                    {user?.provider && (
                      <div className="d-flex align-items-center mb-3">
                        <CheckSquare size={18} className="text-muted me-3" />
                        <div>
                          <small className="text-muted d-block">Login Method</small>
                          <strong className="text-capitalize">{user.provider}</strong>
                          {user.provider_id && <small className="d-block text-muted">ID: {user.provider_id}</small>}
                        </div>
                      </div>
                    )}

                    {user?.terms_accepted_at && (
                      <div className="d-flex align-items-center mb-3">
                        <CheckCircle size={18} className="text-muted me-3" />
                        <div>
                          <small className="text-muted d-block">Terms Accepted</small>
                          <strong>{formatDate(user.terms_accepted_at)}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {user?.is_admin && (
                  <div className="alert alert-info mt-3">
                    <Shield size={16} className="me-2" />
                    <strong>Administrator Account</strong>
                  </div>
                )}
              </form>
            </div>

            {/* Footer Actions */}
            <div className="card-footer bg-white border-0 py-3">
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  Last profile sync: {new Date().toLocaleTimeString()}
                </small>
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => dispatch(getProfile())}
                  disabled={isProfileLoading}
                >
                  {isProfileLoading ? (
                    <LoadingSpinner size="sm" text="Refreshing..." />
                  ) : (
                    'Refresh Data'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
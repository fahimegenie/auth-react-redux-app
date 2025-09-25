import React from 'react';
import { useAppSelector } from '../hooks/reduxHooks';
import { User, Mail, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col">
          <h1 className="h2 fw-bold text-dark">User Profile</h1>
          <p className="text-muted">Manage your account information</p>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-4">
              <div className="d-flex align-items-center">
                <div className="bg-primary rounded-circle p-3 me-3">
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h4 className="mb-1 fw-bold">{user?.name}</h4>
                  <p className="text-muted mb-0">Registered User</p>
                </div>
                <span className="badge bg-success ms-auto">Active</span>
              </div>
            </div>
            
            <div className="card-body p-4">
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="d-flex align-items-center mb-3">
                    <Mail size={20} className="text-muted me-3" />
                    <div>
                      <small className="text-muted d-block">Email Address</small>
                      <strong>{user?.email}</strong>
                    </div>
                  </div>
                </div>
                
                <div className="col-12 col-md-6">
                  <div className="d-flex align-items-center mb-3">
                    <User size={20} className="text-muted me-3" />
                    <div>
                      <small className="text-muted d-block">User ID</small>
                      <strong>#{user?.id}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <hr className="my-4" />

              <h6 className="fw-bold mb-3">Account Information</h6>
              <div className="row">
                <div className="col-6 col-md-3">
                  <div className="text-center p-3 bg-light rounded">
                    <div className="h5 mb-1 fw-bold text-primary">1</div>
                    <small className="text-muted">Projects</small>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center p-3 bg-light rounded">
                    <div className="h5 mb-1 fw-bold text-success">{user?.id || 0}</div>
                    <small className="text-muted">Posts</small>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center p-3 bg-light rounded">
                    <div className="h5 mb-1 fw-bold text-info">12</div>
                    <small className="text-muted">Following</small>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center p-3 bg-light rounded">
                    <div className="h5 mb-1 fw-bold text-warning">24</div>
                    <small className="text-muted">Followers</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
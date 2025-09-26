// SuccessScreen.js
import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const SuccessScreen = ({ onBackToLogin }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      onBackToLogin();
      navigate('/login');
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate, onBackToLogin]);

  return (
    <div className="card shadow-lg border-0">
      <div className="card-body p-5 text-center">
        <div className="mb-4">
          <div className="text-success mb-3" style={{ fontSize: '4rem' }}>
            ✅
          </div>
          <h2 className="fw-bold text-success">Password Reset Successful!</h2>
          <p className="text-muted">
            Your password has been reset successfully. You can now login with your new password.
          </p>
        </div>

        <div className="d-grid gap-2">
          <Link 
            to="/login" 
            className="btn btn-primary btn-lg"
            onClick={onBackToLogin}
          >
            Back to Login
          </Link>
        </div>

        <div className="mt-3">
          <small className="text-muted">
            Redirecting to login in 5 seconds...
          </small>
        </div>
      </div>
    </div>
  );
};

export default SuccessScreen;
// SendOtpScreen.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { sendOtp } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SendOtpScreen = ({ onOtpSent, onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(sendOtp(email));
    
    if (result.type === 'auth/sendOtp/fulfilled') {
      onOtpSent(email);
    }
  };

  return (
    <div className="card shadow-lg border-0">
      <div className="card-body p-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-primary">Reset Your Password</h2>
          <p className="text-muted">Enter your email to receive a verification code</p>
        </div>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="email" className="form-label">Email address</label>
            <input
              type="email"
              className="form-control form-control-lg"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
            <div className="form-text">
              We'll send a 6-digit verification code to this email.
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100 mb-3"
            disabled={isLoading || !email}
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" text="" />
                <span className="ms-2">Sending code...</span>
              </>
            ) : (
              'Send Verification Code'
            )}
          </button>
        </form>
        
        <div className="text-center">
          <Link 
            to="/login" 
            className="text-decoration-none"
            onClick={onBackToLogin}
          >
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SendOtpScreen;
// ResetPasswordScreen.js
import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { resetPassword } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ResetPasswordScreen = ({ email, otp, onPasswordReset, onBack }) => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      return;
    }

    const resetData = {
      email,
      otp,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
    };

    const result = await dispatch(resetPassword(resetData));
    
    if (result.type === 'auth/resetPassword/fulfilled') {
      onPasswordReset();
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const isSubmitDisabled = 
    !formData.password || 
    !formData.confirmPassword || 
    formData.password !== formData.confirmPassword ||
    isLoading;

  const getPasswordStrength = (password) => {
    if (password.length === 0) return { strength: 0, label: '' };
    if (password.length < 6) return { strength: 25, label: 'Weak' };
    if (password.length < 8) return { strength: 50, label: 'Fair' };
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) return { strength: 75, label: 'Good' };
    return { strength: 100, label: 'Strong' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="card shadow-lg border-0">
      <div className="card-body p-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-primary">Create New Password</h2>
          <p className="text-muted">Your new password must be different from previous used passwords</p>
        </div>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">New Password</label>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control form-control-lg"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            
            {formData.password && (
              <div className="mt-2">
                <div className="progress" style={{ height: '4px' }}>
                  <div 
                    className={`progress-bar ${
                      passwordStrength.strength < 50 ? 'bg-danger' :
                      passwordStrength.strength < 75 ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${passwordStrength.strength}%` }}
                  />
                </div>
                <small className={`text-${
                  passwordStrength.strength < 50 ? 'danger' :
                  passwordStrength.strength < 75 ? 'warning' : 'success'
                }`}>
                  {passwordStrength.label}
                </small>
              </div>
            )}
            
            <div className="form-text">
              Must be at least 8 characters with uppercase, lowercase, and numbers
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
            <input
              type="password"
              className={`form-control form-control-lg ${
                formData.confirmPassword && formData.password !== formData.confirmPassword ? 'is-invalid' : ''
              }`}
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
            />
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <div className="invalid-feedback">Passwords do not match</div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100 mb-3"
            disabled={isSubmitDisabled}
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" text="" />
                <span className="ms-2">Resetting password...</span>
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordScreen;
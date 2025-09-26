// VerifyOtpScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { verifyOtp, resendOtp } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const VerifyOtpScreen = ({ email, onOtpVerified, onBack, onResendOtp }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(60);
  const inputRefs = useRef([]);
  const dispatch = useAppDispatch();
  const { isLoading, error, isPasswordResetLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    // Auto-submit when all digits are entered
    if (newOtp.every(digit => digit !== '') && index === 5) {
      handleVerifyOtp(newOtp.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(pasteData)) {
      const newOtp = pasteData.split('').concat(Array(6 - pasteData.length).fill(''));
      setOtp(newOtp);
      if (pasteData.length === 6) {
        handleVerifyOtp(pasteData);
      }
    }
  };

  const handleVerifyOtp = async (otpValue) => {
    const result = await dispatch(verifyOtp({ email, otp: otpValue }));
    
    if (result.type === 'auth/verifyOtp/fulfilled') {
      onOtpVerified(otpValue);
    }
  };

  const handleResendCode = async () => {
    const result = await dispatch(resendOtp(email));
    if (result.type === 'auth/resendOtp/fulfilled') {
      setTimeLeft(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0].focus();
    }
  };

  const isVerifyDisabled = otp.some(digit => digit === '') || isPasswordResetLoading;

  return (
    <div className="card shadow-lg border-0">
      <div className="card-body p-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-primary">Verify Your Email</h2>
          <p className="text-muted">Enter the 6-digit code sent to</p>
          <p className="fw-bold">{email}</p>
        </div>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        <form onSubmit={(e) => {
          e.preventDefault();
          handleVerifyOtp(otp.join(''));
        }}>
          <div className="mb-4">
            <label className="form-label">Verification Code</label>
            <div className="d-flex justify-content-between gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => inputRefs.current[index] = el}
                  type="text"
                  className="form-control form-control-lg text-center"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  maxLength={1}
                  required
                />
              ))}
            </div>
            <div className="form-text text-center">
              Enter the 6-digit code from your email
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100 mb-3"
            disabled={isVerifyDisabled}
          >
            {isPasswordResetLoading ? (
              <>
                <LoadingSpinner size="sm" text="" />
                <span className="ms-2">Verifying...</span>
              </>
            ) : (
              'Verify Code'
            )}
          </button>
        </form>

        <div className="text-center">
          {timeLeft > 0 ? (
            <p className="text-muted">
              Resend code in {timeLeft} seconds
            </p>
          ) : (
            <button
              type="button"
              className="btn btn-link text-decoration-none"
              onClick={handleResendCode}
              disabled={isLoading}
            >
              Resend verification code
            </button>
          )}
          
          <div className="mt-3">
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
    </div>
  );
};

export default VerifyOtpScreen;
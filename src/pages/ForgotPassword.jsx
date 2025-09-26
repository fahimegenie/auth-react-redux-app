// ForgotPassword.js - Main container that handles the flow
import React, { useState } from 'react';
import SendOtpScreen from './SendOtpScreen';
import VerifyOtpScreen from './VerifyOtpScreen';
import ResetPasswordScreen from './ResetPasswordScreen';
import SuccessScreen from './SuccessScreen';

const ForgotPassword = () => {
  const [currentStep, setCurrentStep] = useState('send-otp');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  const handleOtpSent = (email) => {
    setEmail(email);
    setCurrentStep('verify-otp');
  };

  const handleOtpVerified = (verifiedOtp) => {
    setOtp(verifiedOtp);
    setCurrentStep('reset-password');
  };

  const handlePasswordReset = () => {
    setCurrentStep('success');
  };

  const handleBackToLogin = () => {
    setCurrentStep('send-otp');
    setEmail('');
    setOtp('');
  };

  const handleResendOtp = () => {
    // This will be handled in the SendOtpScreen component
    setCurrentStep('send-otp');
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="row w-100 justify-content-center">
        <div className="col-12 col-sm-8 col-md-6 col-lg-4">
          {currentStep === 'send-otp' && (
            <SendOtpScreen 
              onOtpSent={handleOtpSent}
              onBackToLogin={handleBackToLogin}
            />
          )}
          
          {currentStep === 'verify-otp' && (
            <VerifyOtpScreen 
              email={email}
              onOtpVerified={handleOtpVerified}
              onBack={() => setCurrentStep('send-otp')}
              onResendOtp={handleResendOtp}
            />
          )}
          
          {currentStep === 'reset-password' && (
            <ResetPasswordScreen 
              email={email}
              otp={otp}
              onPasswordReset={handlePasswordReset}
              onBack={() => setCurrentStep('verify-otp')}
            />
          )}
          
          {currentStep === 'success' && (
            <SuccessScreen onBackToLogin={handleBackToLogin} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
import React from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...', fullScreen = false }) => {
  const sizeClass = {
    sm: 'spinner-border-sm',
    md: '',
    lg: 'spinner-border-lg'
  }[size];

  const spinner = (
    <div className="text-center py-4">
      <div className={`spinner-border text-primary ${sizeClass}`} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && <p className="text-muted mt-2 mb-0">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center min-vh-100">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
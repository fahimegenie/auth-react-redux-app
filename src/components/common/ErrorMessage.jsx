import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ 
  error, 
  onRetry, 
  title = "Error",
  variant = "danger",
  dismissible = false,
  onDismiss 
}) => {
  if (!error) return null;

  const alertClass = `alert alert-${variant} alert-dismissible fade show error-container`;

  return (
    <div className={alertClass} role="alert">
      <div className="d-flex align-items-center">
        <AlertCircle className="flex-shrink-0 me-2" size={20} />
        <div className="flex-grow-1">
          <h6 className="alert-heading mb-2">{title}</h6>
          <p className="mb-2">{error}</p>
          {onRetry && (
            <button 
              type="button"
              className="btn btn-outline-danger btn-sm me-2"
              onClick={onRetry}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
      {dismissible && (
        <button 
          type="button" 
          className="btn-close" 
          onClick={onDismiss}
          aria-label="Close"
        ></button>
      )}
    </div>
  );
};

export default ErrorMessage;
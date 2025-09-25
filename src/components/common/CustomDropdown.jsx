import React, { useState, useRef, useEffect } from 'react';

const CustomDropdown = ({ 
  title, 
  children, 
  align = 'start',
  variant = 'default',
  className = '' 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const alignmentClass = align === 'end' ? 'dropdown-menu-end' : '';

  return (
    <div className={`dropdown ${className}`} ref={dropdownRef}>
      <button
        className={`btn dropdown-toggle ${variant === 'default' ? 'btn-link' : `btn-${variant}`}`}
        type="button"
        onClick={toggleDropdown}
        aria-expanded={isOpen}
      >
        {title}
      </button>
      
      <div 
        className={`dropdown-menu ${alignmentClass} ${isOpen ? 'show' : ''}`}
        style={{
          display: isOpen ? 'block' : 'none',
          position: 'absolute',
          inset: '0px auto auto 0px',
          margin: 0,
          transform: 'translate(0px, 40px)'
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default CustomDropdown;
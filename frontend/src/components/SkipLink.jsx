import React from 'react';

/**
 * Skip to main content link for keyboard navigation
 * Allows keyboard users to skip repetitive navigation
 */
const SkipLink = ({ targetId = 'main-content' }) => {
  return (
    <a
      href={`#${targetId}`}
      className="skip-link"
      style={{
        position: 'absolute',
        left: '-9999px',
        zIndex: 9999,
        padding: '1rem 1.5rem',
        backgroundColor: '#667eea',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '0 0 0.5rem 0',
        fontWeight: '600',
        transition: 'left 0.2s',
      }}
      onFocus={(e) => {
        e.target.style.left = '0';
      }}
      onBlur={(e) => {
        e.target.style.left = '-9999px';
      }}
    >
      Skip to main content
    </a>
  );
};

export default SkipLink;

import React from 'react';

interface DevinIconProps {
  className?: string;
  strokeWidth?: number;
}

export const DevinIcon: React.FC<DevinIconProps> = ({ className = "w-18 h-18", strokeWidth = 2 }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Stylized "D" for Devin */}
      <path
        d="M5 4H11C15.4183 4 19 7.58172 19 12C19 16.4183 15.4183 20 11 20H5V4Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* AI spark/star element */}
      <path
        d="M15 8L16.5 10L19 10.5L16.5 11L15 13L13.5 11L11 10.5L13.5 10L15 8Z"
        fill="currentColor"
      />
      {/* Code brackets accent */}
      <path
        d="M8 10L6 12L8 14"
        stroke="currentColor"
        strokeWidth={strokeWidth - 0.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

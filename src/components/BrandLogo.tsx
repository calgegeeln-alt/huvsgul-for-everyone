import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dim} shrink-0`}
      aria-hidden="true"
    >
      {/* Flag pole on highest peak */}
      <path d="M23.5 11V5.5" stroke="#0B4F8A" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M23.5 5.5L31 8L23.5 10.5V5.5Z" fill="#0D62A8" />

      {/* Back left pine/mountain */}
      <path
        d="M5 31L14.5 17.5L21 26.5L13 31H5Z"
        fill="#289355"
      />
      {/* Main peak (Khoridol Saridag) */}
      <path
        d="M11 31L23.5 11.5L36.5 31H11Z"
        fill="#196339"
      />
      {/* Snow cap */}
      <path
        d="M23.5 11.5L19.4 18L22.2 16.9L23.5 19L25.4 17.1L27.7 18L23.5 11.5Z"
        fill="#FFFFFF"
      />
      {/* Right ridge */}
      <path
        d="M29 31L36 20.5L43 31H29Z"
        fill="#289355"
      />

      {/* Khuvsgul lake waves */}
      <path
        d="M6 34.5C10.5 32.2 14.5 36.8 19 34.5C23.5 32.2 27.5 36.8 32 34.5C36 32.5 39.2 35.5 42 34.2"
        stroke="#0D62A8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M9.5 39.2C13.8 37.3 17.5 41.1 22 39.2C26.5 37.3 30.2 41.1 34.5 39.2C36.5 38.3 38 38.8 39 39.2"
        stroke="#1677C5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

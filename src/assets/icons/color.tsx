import React from 'react';

const ColorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="11" fill="white" />
      <circle cx="12" cy="12" r="11" fill="#F96E6E" fill-opacity="0.8" />
      <circle cx="12" cy="12" r="11" stroke="#F96E6E" stroke-width="2" />
    </svg>
  );
};

export default ColorIcon;

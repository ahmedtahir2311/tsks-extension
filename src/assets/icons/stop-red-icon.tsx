import React from 'react';

const StopRedIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_15891_93907)">
      <rect width="24" height="24" rx="3" fill="#F96E6E" />
      <path
        d="M17 5H7C5.89543 5 5 5.89543 5 7V17C5 18.1046 5.89543 19 7 19H17C18.1046 19 19 18.1046 19 17V7C19 5.89543 18.1046 5 17 5Z"
        fill="white"
        stroke="#F96E6E"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_15891_93907">
        <rect width="24" height="24" rx="3" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

export default StopRedIcon;

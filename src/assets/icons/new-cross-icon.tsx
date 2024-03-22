import React from 'react';

const NewCrossIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M7.00001 7.00002L13 13M1 13L7.00001 7.00002L1 13ZM13 1L7.00001 7.00002L13 1ZM7.00001 7.00002L1 1L7.00001 7.00002Z"
        stroke="#2A2C33"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default NewCrossIcon;

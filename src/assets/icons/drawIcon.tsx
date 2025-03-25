import React from "react";

const DrawIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
  const color = props.color || "#2A2C33";
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M13.0801 5.88001L18.12 10.92M13.0801 5.88001L15.96 3L21 8.04001L18.12 10.92L13.0801 5.88001ZM13.0801 5.88001L3.29823 15.6618C3.10728 15.8527 3 16.1118 3 16.3818V21H7.61824C7.88829 21 8.14728 20.8928 8.33824 20.7018L18.12 10.92L13.0801 5.88001Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default DrawIcon;

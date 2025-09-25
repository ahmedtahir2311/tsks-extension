import * as React from "react";

const ResumeIcon = ({ backgroundColor = "transparent", ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="31"
    height="30"
    fill="none"
    viewBox="0 0 31 30"
    {...props}
  >
    {backgroundColor && (
      <rect
        width="30"
        height="30"
        x="0.5"
        y="0"
        fill={backgroundColor}
        rx="15"
      />
    )}
    <g filter="url(#filter0_i_26694_13656)">
      <path
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="m9.4 7 12 8-12 8z"
      ></path>
    </g>
    <defs>
      <filter
        id="filter0_i_26694_13656"
        width="30"
        height="30"
        x="0.4"
        y="0"
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
        <feBlend
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        ></feBlend>
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        ></feColorMatrix>
        <feOffset></feOffset>
        <feGaussianBlur stdDeviation="0.5"></feGaussianBlur>
        <feComposite
          in2="hardAlpha"
          k2="-1"
          k3="1"
          operator="arithmetic"
        ></feComposite>
        <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"></feColorMatrix>
        <feBlend in2="shape" result="effect1_innerShadow_26694_13656"></feBlend>
      </filter>
    </defs>
  </svg>
);

export default ResumeIcon;

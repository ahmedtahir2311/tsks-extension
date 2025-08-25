import * as React from "react";

const StopRedIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="31"
    height="30"
    fill="none"
    viewBox="0 0 31 30"
  >
    <g filter="url(#filter0_i_26795_14716)">
      <rect width="30" height="30" x="0.3" fill="#F80101" rx="10"></rect>
      <path
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M21.014 7H9.586A2.286 2.286 0 0 0 7.3 9.286v11.428A2.286 2.286 0 0 0 9.586 23h11.428a2.286 2.286 0 0 0 2.286-2.286V9.286A2.286 2.286 0 0 0 21.014 7"
      ></path>
    </g>
    <defs>
      <filter
        id="filter0_i_26795_14716"
        width="30"
        height="30"
        x="0.3"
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
        <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"></feColorMatrix>
        <feBlend in2="shape" result="effect1_innerShadow_26795_14716"></feBlend>
      </filter>
    </defs>
  </svg>
);

export default StopRedIcon;

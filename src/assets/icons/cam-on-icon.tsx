// const CamOnIcon: any = ({ color = "red", strokeWidth = "1", size = "24" }) => (
//   <svg
//     width={size}
//     height={size}
//     viewBox={`0 0 ${size} ${size}`}
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//   >
//     <path
//       d="M8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15Z"
//       stroke={color}
//       stroke-linecap="round"
//       stroke-linejoin="round"
//       strokeWidth={strokeWidth}
//     />
//     <path
//       d="M8 11C9.65685 11 11 9.65685 11 8C11 6.34315 9.65685 5 8 5C6.34315 5 5 6.34315 5 8C5 9.65685 6.34315 11 8 11Z"
//       stroke={color}
//       stroke-linecap="round"
//       stroke-linejoin="round"
//       strokeWidth={strokeWidth}
//     />
//     <path
//       d="M4.5 14L1.5 20H14.5L11.5 14"
//       stroke={color}
//       stroke-linecap="round"
//       stroke-linejoin="round"
//       strokeWidth={strokeWidth}
//     />
//   </svg>
// );

// export default CamOnIcon;


// import * as React from "react";

const CamOnIcon = ({ color = "red", strokeWidth = "1" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    viewBox="0 0 24 24"
  >
    <g
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      clipPath="url(#clip0_19640_285107)"
    >
      <path d="M12 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14"></path>
      <path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8 16l-2.091 3.486A1 1 0 0 0 6.766 21h10.468a1 1 0 0 0 .857-1.514L16 16"></path>
    </g>
    <defs>
      <clipPath id="clip0_19640_285107">
        <path fill={color} d="M0 0h24v24H0z"></path>
      </clipPath>
    </defs>
  </svg>
);

export default CamOnIcon;

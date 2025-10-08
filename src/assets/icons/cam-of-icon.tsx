// const CamOnIcon: any = ({ color = "white", strokeWidth = "1", size = "24" }) => (
//   <svg
//     width={size}
//     height={size}
//     viewBox={`0 0 ${size} ${size}`}
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//   >
//     <g clip-path="url(#clip0_21116_43242)">
//       <path
//         d="M17.8457 13.8488C18.7325 12.5028 19.1277 10.8919 18.9643 9.28821C18.801 7.68455 18.0891 6.1864 16.9491 5.0468C15.809 3.9072 14.3106 3.196 12.7068 3.03331C11.1031 2.87062 9.49236 3.26642 8.14666 4.15385M6.14966 6.15285C5.26351 7.49867 4.86881 9.10901 5.03217 10.7121C5.19553 12.3151 5.90695 13.8127 7.04636 14.9521C8.18576 16.0916 9.68338 16.803 11.2864 16.9663C12.8895 17.1297 14.4998 16.735 15.8457 15.8488L6.14966 6.15285Z"
//         stroke={color}
//         stroke-linecap="round"
//         stroke-linejoin="round"
//         strokeWidth={strokeWidth}
//       />
//       <path
//         d="M14.8728 10.8709C15.0287 10.3518 15.0411 9.80025 14.9087 9.27473C14.7763 8.74921 14.504 8.26937 14.1207 7.88621C13.7374 7.50304 13.2575 7.23086 12.732 7.09856C12.2064 6.96627 11.6548 6.97882 11.1358 7.13487M9.12982 9.12187C8.97026 9.64233 8.95531 10.1964 9.08658 10.7247C9.21786 11.253 9.49041 11.7356 9.87503 12.1209C10.2596 12.5061 10.7418 12.7794 11.2699 12.9115C11.798 13.0437 12.3521 13.0296 12.8728 12.8709L9.12982 9.12187Z"
//         stroke={color}
//         stroke-linecap="round"
//         stroke-linejoin="round"
//         strokeWidth={strokeWidth}
//       />
//       <path
//         d="M8.00079 16L5.90979 19.486C5.81889 19.6377 5.76984 19.8108 5.76765 19.9876C5.76547 20.1645 5.81021 20.3387 5.89733 20.4926C5.98444 20.6465 6.11081 20.7746 6.26355 20.8637C6.41629 20.9528 6.58994 20.9999 6.76679 21H17.2348C17.4116 20.9999 17.5853 20.9528 17.738 20.8637C17.8908 20.7746 18.0171 20.6465 18.1042 20.4926C18.1914 20.3387 18.2361 20.1645 18.2339 19.9876C18.2317 19.8108 18.1827 19.6377 18.0918 19.486L16.0008 16"
//         stroke={color}
//         stroke-linecap="round"
//         stroke-linejoin="round"
//         strokeWidth={strokeWidth}
//       />
//       <path
//         d="M3 3L21 21"
//         stroke={color}
//         stroke-linecap="round"
//         stroke-linejoin="round"
//         strokeWidth={strokeWidth}
//       />
//     </g>
//     <defs>
//       <clipPath id="clip0_21116_43242">
//         <rect width="24" height="24" fill="white" />
//       </clipPath>
//     </defs>
//   </svg>
// );

// export default CamOnIcon;

import * as React from "react";

const CamOnIcon = ({color = "white", strokeWidth = "1"}) => (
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
      clipPath="url(#clip0_19640_285112)"
    >
      <path d="M17.846 13.85a7 7 0 0 0-9.699-9.696m-1.997 2a7 7 0 0 0 9.696 9.695z"></path>
      <path d="M14.873 10.871a3 3 0 0 0-3.737-3.736M9.13 9.122a3 3 0 0 0 3.743 3.75zM8 16l-2.091 3.486A1 1 0 0 0 6.766 21h10.468a1 1 0 0 0 .857-1.514L16 16M3 3l18 18"></path>
    </g>
    <defs>
      <clipPath id="clip0_19640_285112">
        <path fill={color} d="M0 0h24v24H0z"></path>
      </clipPath>
    </defs>
  </svg>
);

export default CamOnIcon;

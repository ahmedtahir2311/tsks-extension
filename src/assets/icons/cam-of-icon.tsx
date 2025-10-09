const CamOnIcon = ({ color = "white", strokeWidth = "1" }) => (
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

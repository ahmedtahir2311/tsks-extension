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

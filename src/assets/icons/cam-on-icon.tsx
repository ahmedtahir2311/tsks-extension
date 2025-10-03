const CamOnIcon: any = ({ color = "red", strokeWidth = "1", size = "24" }) => (
  <svg
    width={size}
    height={size}
    viewBox={`0 0 ${size} ${size}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15Z"
      stroke={color}
      stroke-linecap="round"
      stroke-linejoin="round"
      strokeWidth={strokeWidth}
    />
    <path
      d="M8 11C9.65685 11 11 9.65685 11 8C11 6.34315 9.65685 5 8 5C6.34315 5 5 6.34315 5 8C5 9.65685 6.34315 11 8 11Z"
      stroke={color}
      stroke-linecap="round"
      stroke-linejoin="round"
      strokeWidth={strokeWidth}
    />
    <path
      d="M4.5 14L1.5 20H14.5L11.5 14"
      stroke={color}
      stroke-linecap="round"
      stroke-linejoin="round"
      strokeWidth={strokeWidth}
    />
  </svg>
);

export default CamOnIcon;

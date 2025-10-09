const MicOffIcon = ({ color = "black", strokeWidth = "1" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    viewBox="0 0 24 24"
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="m3 3 18 18M15 10.5V5a3 3 0 1 0-6 0v.5M9 9a5 5 0 0 0 5 5z"
    ></path>
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M5 10v1a7 7 0 1 0 14 0v-1M12 22h3m-3-4v4zm0 4H9z"
    ></path>
  </svg>
);

export default MicOffIcon;

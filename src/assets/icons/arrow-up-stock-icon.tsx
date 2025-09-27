const ArrowUpStockIcon = ({ rotate, size = 16 }: { rotate?: number, size?: number }) => {
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 10L8 6L4 10"
          stroke="#2A2C33"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    );
  };
  
  export default ArrowUpStockIcon;
const CircleIcon = ({ color, isSelected, onClick }) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        margin: '4px 5px',
        cursor: 'pointer',
        border: `2px solid ${isSelected ? '#676565' : '#ffff'}`,
        borderRadius: '50%',
        padding: '1px',
      }}
      onClick={onClick}
    >
      <circle cx="12" cy="12" r="12" fill={color} />
    </svg>
  );
};

export default CircleIcon;

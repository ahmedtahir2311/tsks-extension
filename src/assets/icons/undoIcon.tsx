import React from 'react';

const UndoIcon = ({ isStackEmpty, }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 31 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M25.5 18.4484C19.5087 11.6986 15.5795 10.9012 7.56897 14.6463"
       stroke={isStackEmpty ? '#8B909A' : '#000'}
      strokeWidth="1.5"
    />
    <path
      d="M10.8672 16.3224L6.33232 12.2915C6.00987 12.0049 5.50013 12.2338 5.50013 12.6652V17.2C5.50013 17.498 5.75917 17.7299 6.05535 17.697L10.5902 17.1931C11.0206 17.1453 11.1908 16.6101 10.8672 16.3224Z"
       stroke={isStackEmpty ? '#8B909A' : '#000'}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export default UndoIcon;

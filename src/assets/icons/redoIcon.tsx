import React from 'react';

const RedoIcon= ({isStackEmpty}) => (
  <svg
    width="22"
    height="24"
    viewBox="0 0 25 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.5 15.4484C8.49129 8.69862 12.4205 7.9012 20.431 11.6463"
      stroke={isStackEmpty ? '#8B909A' : '#000'}
      strokeWidth="1.5"
    />
    <path
      d="M17.1328 13.3224L21.6677 9.29147C21.9901 9.00485 22.4999 9.23376 22.4999 9.66518V14.2C22.4999 14.498 22.2408 14.7299 21.9446 14.697L17.4098 14.1931C16.9794 14.1453 16.8092 13.6101 17.1328 13.3224Z"
      stroke={isStackEmpty ? '#8B909A' : '#000'}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export default RedoIcon;

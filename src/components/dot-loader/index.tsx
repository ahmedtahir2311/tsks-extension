import React from "react";

import "./loader.css";

const DotLoader = ({ dotsColor = "#fff" }: { dotsColor?: string }) => {
  return (
    <div className='loader-container'>
      <div className='dot dot1' style={{ backgroundColor: dotsColor }}></div>
      <div className='dot dot2' style={{ backgroundColor: dotsColor }}></div>
      <div className='dot dot3' style={{ backgroundColor: dotsColor }}></div>
    </div>
  );
};

export default DotLoader;

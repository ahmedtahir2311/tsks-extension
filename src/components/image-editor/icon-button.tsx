import React from "react";

const IconButton = ({ onClick, icon: Icon, tooltip }) => {
  return (
    <div className="iconElement" onClick={onClick} title={tooltip}>
      <Icon />
    </div>
  );
};

export default IconButton;

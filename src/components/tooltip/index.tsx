import React, { useState } from "react";

import styles from "./styles.module.scss";

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const Tooltip: React.FC<TooltipProps> = ({ text, children, style }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div
      className={`tooltip-container ${styles["tooltip-container"]}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {showTooltip && (
        <div className={`tooltip ${styles["tooltip"]}`} style={{ ...style }}>{text}</div>
      )}
    </div>
  );
};

export default Tooltip;

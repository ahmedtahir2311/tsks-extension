// Switch.js
import React, { useState } from "react";
import style from "./switch.module.scss";

export interface SwitchProps {
  label?: string;
  title?: string;
  name?: string;
  className?: string;
  handleClick?: () => void;
  switchContainer?: any;
  errorMessage?: string;
  handleSwitchChange?: any;
  id?: string;
  disabled?: boolean;
  checked?: boolean;
  [key: string]: any;
}

const Switch = ({
  label,
  title,
  name,
  className,
  handleClick,
  switchContainer,
  errorMessage,
  handleSwitchChange,
  id,
  disabled,
  checked,
  ...restOfProps
}: SwitchProps) => {
  const handleChange = (e) => {
    const newValue = e.target.checked;
    handleSwitchChange?.(name, newValue);
  };
  return (
    <div>
      {label && <p className={style.titleClass}>{label}</p>}

      <div
        className={`${style.mainClass} ${className}`}
        onClick={handleClick && handleClick}
      >
        <label className={`${style.switch} ${switchContainer}`}>
          <input
            id={id || ""}
            type="checkbox"
            checked={checked}
            disabled={disabled || false}
            onChange={handleChange}
            {...restOfProps}
          />

          <span className={`${style.slider} ${style.round}`}></span>
        </label>

        {title && <h6>{title}</h6>}
      </div>

      {errorMessage && (
        <span className={style.errorMessage}>{errorMessage}</span>
      )}
    </div>
  );
};

export default Switch;

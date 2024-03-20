import React from "react";

import style from "./button.module.scss";

export interface ButtonCustomProps {
  text?: string;
  iconStart?: any;
  iconEnd?: any;
  handleClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  isLoading?: boolean;
  btnClass?: string;
  disabled?: boolean;
  btnLoaderClass?: string;
  form?: string;
  width?: string | number;
  showProgress?: boolean;
  progress?: number;
  loader?: boolean;
  startCompo?: any;
  [key: string]: any; 
}

const Button = ({
  text,
  iconStart,
  iconEnd,
  handleClick,
  type,
  className,
  isLoading,
  btnClass,
  disabled,
  btnLoaderClass,
  form,
  width,
  showProgress,
  progress,
  loader = false,
  startCompo,
  ...restOfProps
}: ButtonCustomProps) => {
  return (
    <>
      <button
        className={`${style.btn} ${btnClass}`}
        type={type}
        form={form}
        onClick={handleClick}
        disabled={disabled}
        style={{
          pointerEvents: disabled ? "none" : "auto",
          width,
          position: "relative",
        }}
        {...restOfProps}
      >
        {iconStart ? iconStart : startCompo ? startCompo : ""}
        {text && (
          <span className={`${style.btnTitle} ${className}`}>{text}</span>
        )}
      </button>
    </>
  );
};

export default Button;

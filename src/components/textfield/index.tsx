import React, { useRef } from "react";

import style from "./input.module.scss";

export interface TextFieldProps {
  searchField?: any;
  id?: string;
  ref?: React.Ref<any>;
  type?: string;
  icon?: any;
  name?: string;
  label?: string;
  value?: string | number;
  onClick?: () => void;
  clearIcon?: any;
  onClear?: () => void;
  register?: any;
  readOnly?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  iconStart?: any;
  className?: string;
  isDisable?: boolean;
  iconClass?: string;
  wraperClass?: string;
  placeholder?: string;
  errorMessage?: string;
  onClickHandle?: () => void;
  searchClearToggle?: boolean;
  defaultValue?: string | number;
  backCompo?: React.ReactNode;
  onEnter?: () => void;
  [key: string]: any; // Allow any other props
}


const TextField = ({
  searchField,
  id,
  ref,
  type,
  icon,
  name,
  label,
  value,
  onClick,
  clearIcon,
  onClear,
  register,
  readOnly,
  onChange,
  iconStart,
  className,
  isDisable,
  iconClass,
  wraperClass,
  placeholder,
  errorMessage,
  onClickHandle,
  searchClearToggle,
  defaultValue,
  backCompo,
  onEnter,
  ...restOfProps
}: TextFieldProps) => {
  // const textRef = useRef();
  return (
    <>
      <div className={`${style.inputContainer} ${wraperClass} `}>
        {label && <label>{label}</label>}
        <div
          style={{ position: "relative" }}
          className={className}
          onClick={onClickHandle}
        >
          {iconStart && (
            <div style={{ position: "absolute", top: "5px", left: "12px" }}>
              {iconStart}{" "}
            </div>
          )}
          <input
            id={searchField ? "searchField" : id}
            ref={
              ref
              //  ? ref : textRef
            }
            style={{
              border: errorMessage ? "1px solid #ff5050" : "",
              backgroundColor: readOnly || isDisable ? "transparent" : "",
              paddingLeft: iconStart && "40px",
            }}
            name={name}
            value={value}
            onChange={onChange}
            type={type}
            placeholder={placeholder}
            // register={register && register()}
            {...(register && { ...register(name) })}
            onKeyDown={onEnter && onEnter}
            defaultValue={defaultValue}
            readOnly={readOnly || false}
            disabled={isDisable || false}
            {...restOfProps}
            autoComplete="off"
            step={"any" || restOfProps.step}
          />

          {clearIcon && (
            // textRef?.current?.value &&
            <img
              className={`${style.crossIcon} ${iconClass}`}
              style={{ cursor: "pointer" }}
              src={clearIcon}
              alt=""
              onClick={() => {
                onClear();
                // if (textRef.current) textRef.current.value = "";
              }}
            />
          )}

          {icon && (
            <img
              className={`${style.icon} ${iconClass}`}
              style={{ cursor: "pointer" }}
              src={icon}
              alt=""
              onClick={onClick}
            />
          )}
          {backCompo && (
            <div
              className={`${style.icon} ${iconClass}`}
              style={{ cursor: "pointer" }}
              onClick={onClick}
            >
              {backCompo}
            </div>
          )}
        </div>
        {errorMessage && (
          <span className={style.errorMessage}>{errorMessage}</span>
        )}
      </div>
    </>
  );
};

export default TextField;

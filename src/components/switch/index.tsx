import React, { useState } from "react";
import PropTypes from "prop-types";
import style from "./switch.module.scss";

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
  defaultChecked,
  ...restOfProps
}) => {
  const [isChecked, setIsChecked] = useState(defaultChecked || false);

  const handleChange = (e) => {
    const newValue = e.target.checked;
    setIsChecked(newValue);
    handleSwitchChange?.(newValue);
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
            checked={isChecked}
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

Switch.propTypes = {
  label: PropTypes.string,
  title: PropTypes.string,
  name: PropTypes.string,
  className: PropTypes.string,
  handleClick: PropTypes.func,
  switchContainer: PropTypes.string,
  errorMessage: PropTypes.string,
  handleSwitchChange: PropTypes.func,
  id: PropTypes.string,
  disabled: PropTypes.bool,
  defaultChecked: PropTypes.bool,
};

export default Switch;

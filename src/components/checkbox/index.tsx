import React from 'react';
import style from './checkbox.module.scss';

export interface CheckboxProps {
  id?: string;
  name?: string;
  label?: string;
  checked?: boolean;
  register?: any;
  className?: string;
  handleChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  errorMessage?: string;
  readOnly?: boolean;
  containerClass?: string;
  onLabelClick?: () => void;
  partial?: boolean;
  checkMarkAfter?: string;
}
const Checkbox = ({
  id,
  name,
  label,
  checked,
  register,
  className,
  handleChange,
  errorMessage,
  readOnly,
  containerClass,
  onLabelClick,
  partial,
  checkMarkAfter,
}: CheckboxProps) => {
  return (
    <div>
      <label
        className={`${style.container} ${containerClass || ''}`}
        htmlFor={onLabelClick ? null : id}
        style={{ color: errorMessage ? '#ff5050' : '' }}
      >
        {label && <span onClick={onLabelClick}> {label}</span>}
        <input
          name={name}
          type="checkbox"
          id={id}
          readOnly={readOnly && readOnly}
          onChange={handleChange && handleChange}
          {...(register && register(name))}
          checked={checked && checked}
          indeterminate={partial && partial}
        />
        <span
          className={`${style.checkMark} ${className}`}
          style={{ borderColor: errorMessage ? '#ff5050' : '' }}
        ></span>
        {partial && <span className={`${style.checkMark1} ${checkMarkAfter}`}></span>}
      </label>
    </div>
  );
};

export default Checkbox;

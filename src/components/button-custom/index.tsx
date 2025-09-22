// import style from './button.module.scss';
import DotLoader from "../dot-loader";

import styles from "./button.module.scss";

export interface ButtonCustomProps {
  text?: string;
  iconStart?: any;
  iconEnd?: any;
  handleClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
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
        className={`crosscheck-btn ${styles["crosscheck-btn"]} ${btnClass}`}
        type={type}
        form={form}
        onClick={handleClick}
        disabled={disabled}
        style={{
          width,
          pointerEvents: disabled ? "none" : "auto",
          backgroundColor: disabled ? "#9C1E09" : "",
          color: disabled ? "#fff" : "",
        }}
        {...restOfProps}
      >
        {iconStart ? iconStart : startCompo ? startCompo : ""}
        {text && (
          <>
            {isLoading ? (
              <DotLoader dotsColor="#fff" />
            ) : (
              <span
                className={`crosscheck-btn-title ${styles["crosscheck-btn-title"]}  ${className}`}
              >
                {text}
              </span>
            )}
          </>
        )}
      </button>
    </>
  );
};

export default Button;

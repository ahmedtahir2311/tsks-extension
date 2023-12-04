import React, { useState } from "react";

import warning from "../../assets/icons/warnings.svg";
import errors from "../../assets/icons/errors.svg";
import arrow from "../../assets/icons/arrowDown.svg";
import info from "../../assets/icons/info.svg";

import style from "./console.module.scss";

const ConsoleText = ({ type, data }) => {
  const [expand, setExpand] = useState(false);

  return (
    <>
      <div className={style.mainWrapper}>
        <div className={style.time}>{data?.time}</div>
        <div>
          <img
            src={
              type === "error"
                ? errors
                : type === "warning"
                ? warning
                : type === "info"
                ? info
                : ""
            }
          />
        </div>
        <div className={style.desc}>
          <span
            style={{
              color:
                type === "error"
                  ? "#f80101"
                  : type === "warning"
                  ? "#B79C11"
                  : type === "info"
                  ? "black"
                  : "",
            }}
          >
            {data?.text}
          </span>
          <div className={style.iconDiv} onClick={() => setExpand(!expand)}>
            <img src={arrow} style={{ rotate: expand ? "180deg" : "" }} />
          </div>
        </div>
      </div>
      {expand && <div className={style.descExpanded}>....</div>}
    </>
  );
};

export default ConsoleText;

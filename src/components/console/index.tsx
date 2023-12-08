import React, { useState } from "react";

import style from "./console.module.scss";
import WarningIcon from "../../assets/icons/warning-icon";
import ErrorIcon from "../../assets/icons/errors-icon";
import ArrowDownIcon from "../../assets/icons/arrow-down-icon";
import LogsIcon from "../../assets/icons/logs-icon";

const ConsoleText = ({ type, data }) => {
  const [expand, setExpand] = useState(false);

  return (
    <>
      <div className={style.mainWrapper}>
        <div className={style.time}>{data?.time}</div>
        <div>
          {type === "warning" ? (
            <WarningIcon />
          ) : type === "error" ? (
            <ErrorIcon />
          ) : type === "info" ? (
            <LogsIcon />
          ) : (
            ""
          )}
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
            <div style={{ rotate: expand ? "180deg" : "" }}>
              <ArrowDownIcon />
            </div>
          </div>
        </div>
      </div>
      {expand && <div className={style.descExpanded}>....</div>}
    </>
  );
};

export default ConsoleText;

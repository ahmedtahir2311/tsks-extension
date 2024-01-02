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
        {type === "warns" ? (
          <WarningIcon />
        ) : type === "errors" ? (
          <ErrorIcon />
        ) : type === "logs" ? (
          <LogsIcon />
        ) : (
          ""
        )}

        <div className={style.desc}>
          <span
            style={{
              color:
                type === "errors"
                  ? "#f80101"
                  : type === "warns"
                  ? "#B79C11"
                  : type === "logs"
                  ? "black"
                  : "",
            }}
          >
            {data?.text
              .map((x) =>
                x && typeof JSON.parse(x) === "object" ? x : JSON.parse(x)
              )
              .join(",")}
          </span>
          {/* <div className={style.iconDiv} onClick={() => setExpand(!expand)}>
            <div style={{ rotate: expand ? "180deg" : "" }}>
              <ArrowDownIcon />
            </div>
          </div> */}
        </div>
      </div>
      {/* {expand && <div className={style.descExpanded}>....</div>} */}
    </>
  );
};

export default ConsoleText;

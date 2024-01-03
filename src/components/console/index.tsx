import React, { useState } from "react";

import style from "./console.module.scss";
import WarningIcon from "../../assets/icons/warning-icon";
import ErrorIcon from "../../assets/icons/errors-icon";
import ArrowDownIcon from "../../assets/icons/arrow-down-icon";
import LogsIcon from "../../assets/icons/logs-icon";
import ObjectViewer from "../objectViewer";

const ConsoleText = ({ type, data }) => {
  const [expand, setExpand] = useState(false);
  return (
    <>
      <div className={style.mainWrapper}>
        <div className={style.time}>{data?.time}</div>
        <div className={style.icon}>
          {type === "warns" ? (
            <WarningIcon />
          ) : type === "errors" ? (
            <ErrorIcon />
          ) : type === "logs" ? (
            <LogsIcon />
          ) : (
            ""
          )}
        </div>

        <div className={style.desc}>
          {data?.text.map((x) =>
            x && typeof JSON.parse(x) === "object" ? (
              <ObjectViewer data={JSON.parse(x)} />
            ) : (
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
                {JSON.parse(x)}
              </span>
            )
          )}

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

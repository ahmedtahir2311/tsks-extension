import React from "react";
import style from "./filter-tags.module.scss";

import WarningIcon from "../../assets/icons/warning-icon";
import ErrorIcon from "../../assets/icons/errors-icon";
import LogsIcon from "../../assets/icons/logs-icon";
import Checkbox from "../checkbox";


export interface FilterTagProps {
  pages?: any;
  activeTab?: number;
  multiMode?: boolean;
  icons?: boolean;
  setActiveTab?: (index: number) => void;
  checkbox?: any;
  showErrosOnly?: boolean;
  setShowerrorsOnly?: (val: boolean) => void
}

const FilterTag = ({
  pages,
  activeTab,
  multiMode,
  icons,
  setActiveTab,
  checkbox,
  showErrosOnly,
  setShowerrorsOnly
}: FilterTagProps) => {
  const handleTabClick = (tagIndex) => {
    setActiveTab(tagIndex);
  };
  return (
    <div className={style.tabsContainer}>
      <div className={style.flexClass}>
        <div className={style.tagDiv}>
          {pages?.map((page, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
              }}
            >
              <div
                className={`${style.tag} ${activeTab === index && !multiMode
                  ? style.active
                  : activeTab === index && multiMode
                    ? style.multiActive
                    : ""
                  }`}
                style={{
                  background:
                    page?.type === "error" &&
                    !multiMode &&
                    "rgba(226, 94, 62, 0.10)",
                  boxShadow:
                    page?.type === "error" && !multiMode && activeTab === index
                      ? " 2px 2px 2px 0px rgba(226, 94, 62, 0.25)"
                      : "",
                }}
                key={index}
                onClick={() => handleTabClick(index)}
              >
                {icons &&
                  !multiMode &&
                  (page?.type === "warning" ? (
                    <WarningIcon />
                  ) : page?.type === "error" ? (
                    <ErrorIcon />
                  ) : page?.type === "info" ? (
                    <LogsIcon />
                  ) : (
                    ""
                  ))}
                {!multiMode && (
                  <span className={style.tagText}>{page?.count}</span>
                )}
                <span className={style.tagText}>{page?.text}</span>
              </div>
              {index === 0 && multiMode && (
                <div className={style.withLine}></div>
              )}
            </div>
          ))}
        </div>
        {checkbox && (
          <div className={style.checkboxDiv}>
            <Checkbox checked={showErrosOnly} handleChange={() => setShowerrorsOnly(!showErrosOnly)} label={"Errors Only"} id="errors" name="errors" />
          </div>
        )}
      </div>
      <div
        className="tab-content"
        style={{ height: "calc(100vh - 643px)", overflowY: "auto" }}
      >
        {pages[activeTab]?.content}
      </div>
    </div>
  );
};

export default FilterTag;

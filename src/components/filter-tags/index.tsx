import React from "react";
import style from "./filter-tags.module.scss";
import warning from "../../assets/icons/warnings.svg";
import errors from "../../assets/icons/errors.svg";
import info from "../../assets/icons/info.svg";

const FilterTag = ({ pages, activeTab, multiMode, icons, setActiveTab }) => {
  const handleTabClick = (tagIndex) => {
    setActiveTab(tagIndex);
  };
  return (
    <div className={style.tabsContainer}>
      <div className={style.tagDiv}>
        {pages?.map((page, index) => (
          <div
            key={index}
            style={{ display: "flex", alignItems: "center", gap: "10px" }}
          >
            <div
              className={`${style.tag} ${
                activeTab === index && !multiMode
                  ? style.active
                  : activeTab === index && multiMode
                  ? style.multiActive
                  : ""
              }`}
              style={{
                background:
                  page?.type === "errors" &&
                  !multiMode &&
                  "rgba(226, 94, 62, 0.10)",
                boxShadow:
                  page?.type === "errors" && !multiMode && activeTab === index
                    ? " 2px 2px 2px 0px rgba(226, 94, 62, 0.25)"
                    : "",
              }}
              key={index}
              onClick={() => handleTabClick(index)}
            >
              {icons && !multiMode && (
                <img
                  height={15}
                  width={15}
                  src={
                    page?.type === "warning"
                      ? warning
                      : page?.type === "errors"
                      ? errors
                      : page?.type === "info"
                      ? info
                      : ""
                  }
                />
              )}
              {!multiMode && (
                <span className={style.tagText}>{page?.count}</span>
              )}
              <span className={style.tagText}>{page?.text}</span>
            </div>
            {index === 0 && multiMode && <div className={style.withLine}></div>}
          </div>
        ))}
      </div>
      <div className="tab-content">{pages[activeTab]?.content}</div>
    </div>
  );
};

export default FilterTag;

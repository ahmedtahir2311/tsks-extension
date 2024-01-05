import React, { useState } from "react";

import style from "./console.module.scss";
import ClickIcon from "../../assets/icons/click-icon";
import KeyBoardIcon from "../../assets/icons/keyboard-icon";
import DotIcon from "../../assets/icons/dot-icon";

import ObjectViewer from "../objectViewer";
import { formattedToSecond } from "../../utils/formated-date";

const ConsoleText = ({ data }) => {
  return (
    <>
      <div className={style.mainWrapper}>
        <div className={style.time}>{formattedToSecond(data?.createdAt)}</div>
        <div className={style.icon}>
          {data?.event === "click" ? (
            <ClickIcon />
          ) : data?.event === "dblclick" ? (
            <ClickIcon />
          ) : data?.event === "keypress" ? (
            <KeyBoardIcon />
          ) : (
            <DotIcon />
          )}
        </div>

        <div className={style.desc}>
          <span>
            {" "}
            {data?.event === "click" ? (
              "Clicked"
            ) : data?.event === "dblclick" ? (
              "Double Clicked"
            ) : data?.event === "keypress" ? (
              "Key Pressed"
            ) : (
              <DotIcon />
            )}
          </span>
          {data?.event === "keypress" && <span>{data?.keyPressed} </span>}
          <span>{`<${data?.tagName?.toLowerCase()} class='${
            data.classNames
          }' id='${data.id}'> `}</span>
        </div>
      </div>
    </>
  );
};

export default ConsoleText;

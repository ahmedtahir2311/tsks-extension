import React from "react";

import style from "./style.module.scss";
const ImageEditor = ({ data }) => {
  return (
    <div className={style.imageWrapper}>
      {" "}
      <img className={style.onlyImg} src={data} alt="" />
    </div>
  );
};

export default ImageEditor;

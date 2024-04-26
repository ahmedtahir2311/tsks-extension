import React from "react";

import stye from "./style.module.scss";

const IframeWrapper = ({ children }) => {
  return <div className={style.IframeWrapper}>{children}</div>;
};

export default IframeWrapper;

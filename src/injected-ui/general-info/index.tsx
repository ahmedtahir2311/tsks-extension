import React, { useEffect, useMemo, useState } from "react";

import { EllipsisText } from "../../components";
import { formatDate } from "../../utils/formated-date";

import style from "./generalInfo.module.scss";
import { ModeEnum } from "../../enums/ModeEnums.enum";
import { TestGeneralInfo } from "../../utils/test-data/general-info";
import { GeneralInfoType } from "../../types/general-info";


const GeneralInfo = ({ generalInfo }) => {

  const generalInfoData = useMemo(() => {
    return Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) ? TestGeneralInfo : generalInfo;
  }, []);

  return (
    <div className={style.generalDiv}>
      <h6>General Info</h6>
      <div className={style.generalInfo}>
        <div className={style.infoFlex}>
          <p className={style.innerP}>URL</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfoData?.url}
            maxWords={40}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Timestamp</p>
          <EllipsisText
            backClass={style.textSm}
            text={formatDate(new Date())}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Device</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfoData?.deviceInfo}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Browser</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfoData?.browserInfo}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>View-port Size</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfoData?.screenDimension}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Country</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfoData?.geoLocation}
            maxWords={40}
          />
        </div>
      </div>
    </div>
  );
};

export default GeneralInfo;

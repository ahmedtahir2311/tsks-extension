import React, { useEffect, useMemo, useState } from "react";

import { EllipsisText } from "../../components";
import { formatDate } from "../../utils/formated-date";

import style from "./generalInfo.module.scss";
import { ModeEnum } from "../../enums/ModeEnums.enum";
import { TestGeneralInfo } from "../../utils/test-data/general-info";

const GeneralInfo = ({ generalInfo, generalLoading }) => {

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
            text={
              "https://www.app-dev.crosscheck.cloud/projects/6524ee22cf185c1fef8026ff?active=3"
            }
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
            maxWords={50}
          />
        </div>
      </div>
    </div>
  );
};

export default GeneralInfo;

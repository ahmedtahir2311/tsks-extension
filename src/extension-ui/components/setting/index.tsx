import React, { useEffect, useState } from "react";

import backArrow from "../../../assets/icons/backArrow.svg";
import cross from "../../../assets/icons/crossIcon.svg";
import arrowDownStroke from "../../../assets/icons/arrowStroke.svg";

import style from "./setting.module.scss";
import { ButtonCustom, Switch, TextField } from "../../../components";
import { getExtensionData } from "../../../api/v1/myApi";

const Setting = ({ setSetting }) => {
  const [openMenu, setOpenMenu] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");

  const [testCase, setTestCase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleSwitchChange = (isChecked) => {
    console.log(`Switch is ${isChecked ? "on" : "off"}`);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getExtensionData();
        setTestCase(response.data); // Assuming the API response contains the data
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  console.log(testCase);

  return (
    <div className={style.body}>
      <div className={style.topDiv}>
        <img src={backArrow} onClick={() => setSetting(false)} />
        <span>Setting</span>
      </div>
      <div>
        <div className={style.toggleSection}>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Open captures in new tab</span>
            <div>
              <Switch
                name="mySwitch"
                handleClick={() => console.log("1st Switch clicked")}
                handleSwitchChange={handleSwitchChange}
                disabled={false}
                defaultChecked={false}
                label={undefined}
                title={undefined}
                className={undefined}
                switchContainer={undefined}
                errorMessage={undefined}
                id={undefined}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>
              Send diagnostic logs to cross check
            </span>
            <div>
              {" "}
              <Switch
                name="mySwitch"
                handleClick={() => console.log("2nd Switch clicked")}
                handleSwitchChange={handleSwitchChange}
                disabled={false}
                defaultChecked={false}
                label={undefined}
                title={undefined}
                className={undefined}
                switchContainer={undefined}
                errorMessage={undefined}
                id={undefined}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Instant Replay</span>
            <div>
              {" "}
              <Switch
                name="mySwitch"
                handleClick={() => console.log("3rd Switch clicked")}
                handleSwitchChange={handleSwitchChange}
                disabled={false}
                defaultChecked={false}
                label={undefined}
                title={undefined}
                className={undefined}
                switchContainer={undefined}
                errorMessage={undefined}
                id={undefined}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Instant Replay duration</span>
            <div
              className={style.menuDiv}
              onClick={() => setOpenMenu(!openMenu)}
            >
              <span>{selectedValue}</span>
              <img
                src={arrowDownStroke}
                style={{ rotate: openMenu ? "180deg" : "" }}
              />
              {openMenu && (
                <div className={style.menu}>
                  {options?.map((ele) => (
                    <span onClick={() => setSelectedValue(ele?.value)}>
                      {ele?.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Capture inactive envents</span>
            <div>
              {" "}
              <Switch
                name="mySwitch"
                handleClick={() => console.log(" 4th Switch clicked")}
                handleSwitchChange={handleSwitchChange}
                disabled={false}
                defaultChecked={false}
                label={undefined}
                title={undefined}
                className={undefined}
                switchContainer={undefined}
                errorMessage={undefined}
                id={undefined}
              />
            </div>
          </div>
        </div>
        <div className={style.fieldDiv}>
          <TextField
            label={"Always enable Instant Replay"}
            placeholder={"Enter URL to enable"}
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            type={undefined}
            icon={undefined}
            name={undefined}
            value={undefined}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            register={undefined}
            readOnly={undefined}
            onChange={undefined}
            iconStart={undefined}
            isDisable={undefined}
            iconClass={undefined}
            errorMessage={undefined}
            onClickHandle={undefined}
            searchClearToggle={undefined}
            defaultValue={undefined}
            backCompo={undefined}
            onEnter={undefined}
          />
          <ButtonCustom
            text={"Enable"}
            btnClass={style.btnClassStroke}
            iconStart={undefined}
            iconEnd={undefined}
            handleClick={undefined}
            type={undefined}
            className={undefined}
            isLoading={undefined}
            disabled={undefined}
            btnLoaderClass={undefined}
            form={undefined}
            width={undefined}
            showProgress={undefined}
            progress={undefined}
            startCompo={undefined}
          />
        </div>
        <div className={style.urlsDiv}>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
          <div className={style.urlRow}>
            <span>crosscheck.cloud</span>
            <img src={cross} height={18} width={18} />
          </div>
        </div>
      </div>
      {openMenu && (
        <div
          className={style.backdropDiv}
          onClick={() => {
            setOpenMenu(false);
          }}
        ></div>
      )}
    </div>
  );
};

export default Setting;

const options = [
  { label: "1 minute", value: "1 minute" },
  { label: "2 minutes", value: "2 minutes" },
  { label: "3 minutes", value: "3 minutes" },
  { label: "4 minutes", value: "4 minutes" },
  { label: "5 minutes", value: "5 minutes" },
];

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowDownStockIcon from "../../../assets/icons/arrow-down-stock-icon";
import BackArrowIcon from "../../../assets/icons/back-arrow-icon";
import CrossIcon from "../../../assets/icons/cross-icon";
import style from "./setting.module.scss";
import { ButtonCustom, Switch, TextField } from "../../../components";
import { addUrl, removeUrl, updateExtension } from "../../../api/v1/myApi";
import { ModeEnum } from "../../../enums/ModeEnums.enum";

const Setting = ({ token, extensionData, fetchData, setExtensionData }) => {
  const testUrlsArray = [
    "www.google.com",
    "www.youtube.com",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
    "https://www.somethingspecificwithlongurl.com/sas/ddks",
  ];
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [newUrlError, setNewUrlError] = useState("");

  const handleSwitchChange = async (switchName, isChecked) => {
    if (!extensionData) {
      return;
    }
    setExtensionData((prevData) => ({
      ...prevData,
      [switchName]: isChecked,
    }));
    await updateExtensionData({ ...extensionData, [switchName]: isChecked });
  };

  const handleSelect = (value) => {
    // Update the extension data with the new selected value
    const updatedData = { ...extensionData, replayDuration: value };
    updateExtensionData(updatedData);
  };

  const updateExtensionData = async (body) => {
    try {
      const res = await updateExtension({ ...body });
      if (res?.status === 200) {
        fetchData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const addUrlFunc = async (body) => {
    try {
      const url = { newUrl: body };
      const res = await addUrl(url);
      if (res?.status === 200) {
        setNewUrl("");
        setNewUrlError("");
        fetchData();
      }
    } catch (error) {
      console.error(error);
      setNewUrlError(error?.response?.data?.msg);
    }
  };

  const removeUrlFunc = async (body) => {
    try {
      if (!body || typeof body !== "string") {
        console.error("Invalid URL");
        return;
      }
      const url = { newUrl: body };
      const res = await removeUrl(url);
      if (res?.status === 200) {
        fetchData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  let UrlArray = Boolean(import.meta.env.MODE === ModeEnum.EXTENSION_UI)
    ? testUrlsArray
    : extensionData?.alwaysEnableUrls;

  return (
    <form className={style.body}>
      <div className={style.topDiv}>
        <div className={style.img} onClick={() => navigate("/")}>
          <BackArrowIcon />
        </div>
        <span>Setting</span>
      </div>
      <div>
        <div className={style.toggleSection}>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Open captures in new tab</span>
            <div>
              <Switch
                name="openInNewTab"
                handleClick={undefined}
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.openInNewTab || false}
                disabled={false}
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
                name="sendDiagnosticData"
                handleClick={undefined}
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.sendDiagnosticData || false}
                disabled={false}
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
                name="instantReplay"
                handleClick={undefined}
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.instantReplay || false}
                disabled={false}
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
              <span>
                {extensionData?.replayDuration &&
                  `${extensionData?.replayDuration} minutes`}{" "}
              </span>
              <div style={{ rotate: openMenu ? "180deg" : "" }}>
                <ArrowDownStockIcon />
              </div>

              {openMenu && (
                <div className={style.menu}>
                  {options?.map((ele) => (
                    <span
                      key={ele.value}
                      onClick={() => handleSelect(ele.value)}
                    >
                      {ele.label}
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
                name="captureInactiveEvents"
                handleClick={undefined}
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.captureInactiveEvents || false}
                disabled={false}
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
            name={"newUrl"}
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            errorMessage={newUrlError && newUrlError}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            type={undefined}
            icon={undefined}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            register={undefined}
            readOnly={undefined}
            iconStart={undefined}
            isDisable={undefined}
            iconClass={undefined}
            onClickHandle={undefined}
            searchClearToggle={undefined}
            defaultValue={undefined}
            backCompo={undefined}
            onEnter={undefined}
          />
          <ButtonCustom
            text={"Enable"}
            btnClass={style.btnClassStroke}
            handleClick={() => addUrlFunc(newUrl)}
            type={"button"}
            iconStart={undefined}
            iconEnd={undefined}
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
          {UrlArray?.map((page, index) => (
            <div className={style.urlRow}>
              <span>{page}</span>
              <div
                style={{ width: "18px", height: "18px" }}
                onClick={() => removeUrlFunc(page)}
              >
                {" "}
                <CrossIcon />
              </div>
            </div>
          ))}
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
    </form>
  );
};

export default Setting;

const options = [
  { label: "1 minute", value: 1 },
  { label: "2 minutes", value: 2 },
  { label: "3 minutes", value: 3 },
  { label: "4 minutes", value: 4 },
  { label: "5 minutes", value: 5 },
];

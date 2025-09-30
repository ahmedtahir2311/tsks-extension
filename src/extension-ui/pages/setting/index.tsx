import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import BackArrowIcon from "../../../assets/icons/back-arrow-icon";
import CrossIcon from "../../../assets/icons/cross-icon";
import style from "./setting.module.scss";
import { CustomButton, Switch, TextField } from "../../../components";
import {
  addUrl,
  removeUrl,
  updateExtension,
} from "../../../api/v1/api-services";
import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import Dropdown from "../../../components/drop-down";
import { handleStartInstantReplay } from "../../../common";
import ArrowDownStockIcon from "../../../assets/icons/arrow-down-stock-icon";
import { X } from "lucide-react";
import localstorage from "../../../utils/localstorage";
import useRecordingToolbar from "../../../hooks/use-recording-toolbar";
import ArrowUpStockIcon from "../../../assets/icons/arrow-up-stock-icon";
import DotLoader from "../../../components/dot-loader";
import logo from "../../../assets/icons/cross-logo.svg";

export interface SettingProps {
  token: string;
  extensionData: ExtensionSettingsTypes;
  fetchData: () => void;
  setExtensionData: (val: any) => void;
}
const Setting = ({
  extensionData,
  fetchData,
  setExtensionData,
}: SettingProps) => {
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState<boolean>(false);
  const [newUrl, setNewUrl] = useState<string>("");
  const [newUrlError, setNewUrlError] = useState<string>("");
  const [linkType, setLinkType] = useState<string>(
    extensionData?.linkType || "Public"
  );
  const [expandInstantReplay, setExpandInstantReplay] =
    useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSwitchChange = async (switchName: string, isChecked: boolean) => {
    setIsLoading(true);

    if (!extensionData) {
      return;
    }
    setExtensionData((prevData: any) => ({
      ...prevData,
      [switchName]: isChecked,
    }));
    await updateExtensionData({ ...extensionData, [switchName]: isChecked });
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const handleLink = async (value: string) => {
    setIsLoading(true);
    if (!extensionData) {
      return;
    }
    setLinkType(value);
    await updateExtensionData({ ...extensionData, linkType: value });
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const handleFloatingIconVisible = async (value: boolean) => {
    setIsLoading(true);
    if (!extensionData) {
      return;
    }

    setExtensionData((prevData: any) => ({
      ...prevData,
      floatingIconVisible: value,
    }));
    await updateExtensionData({ ...extensionData, floatingIconVisible: value });
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };
  const handleSelect = (value: number) => {
    setIsLoading(true);
    const updatedData = { ...extensionData, replayDuration: value };
    updateExtensionData(updatedData);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const updateExtensionData = async (body) => {
    try {
      const res = await updateExtension({ ...body });
      if (res?.status === 200) {
        await fetchData();
        await sendMessage();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const addUrlFunc = async (body: string) => {
    try {
      const url = { newUrl: body };
      const res = await addUrl(url);
      if (res?.status === 200) {
        setNewUrl("");
        setNewUrlError("");
        await fetchData();
        await sendMessage();
      }
    } catch (error) {
      console.error(error);
      setNewUrlError(error?.response?.data?.msg);
    }
  };

  const removeUrlFunc = async (body: string) => {
    try {
      if (!body || typeof body !== "string") {
        console.error("Invalid URL");
        return;
      }
      const url = { newUrl: body };
      const res = await removeUrl(url);
      if (res?.status === 200) {
        await fetchData();
        await sendMessage();
      }
    } catch (error) {
      console.error(error);
    }
  };

  let UrlArray = useMemo(() => {
    return extensionData?.alwaysEnableUrls;
  }, [extensionData]);

  const sendMessage = async () => {
    await handleStartInstantReplay();
  };

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "300px",
          width: "100%",
        }}
      >
        <DotLoader dotsColor="#e25e3e" />
      </div>
    );
  }

  return (
    <>
      <form className={style.body}>
        <div className={style.topDiv}>
          <img src={logo} alt="logo" className={style.logo} />
          <div className={style.img} onClick={() => navigate("/")}>
            <X />
          </div>
        </div>
        <div className={style.settings}>
          <span>Settings</span>
        </div>
        <div
          style={{
            width: "100%",
          }}
        >
          <div className={style.toggleSection}>
            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Link on creating check</span>
              <div className={style.linkSec}>
                {linkTypeData.map((link) => {
                  return (
                    <span
                      key={link.label}
                      className={`${style.link} ${
                        linkType === link.label ? style.active : ""
                      }`}
                      onClick={() => {
                        handleLink(link.label);
                      }}
                    >
                      {link.label}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Show Floating Icon</span>
              <div className={style.linkSec}>
                {floatingIconVisibleOptions.map((option) => {
                  // console.log("value in setting", option.value);
                  // console.log(
                  //   "isFloatingToolbar in setting",
                  //   extensionData.floatingIconVisible
                  // );
                  // console.log(
                  //   "option.value === isFloatingToolbar",
                  //   option.value === extensionData.floatingIconVisible
                  // );
                  return (
                    <span
                      key={option.label}
                      className={`${style.link} ${
                        option.value === extensionData.floatingIconVisible
                          ? style.active
                          : ""
                      }`}
                      onClick={() => {
                        // handleToggleFloatingToolbar(!!option.value);
                        handleFloatingIconVisible(!!option.value);
                      }}
                    >
                      {option.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Open checks in new tab</span>
              <div>
                <Switch
                  name="openInNewTab"
                  handleSwitchChange={handleSwitchChange}
                  checked={extensionData?.openInNewTab || false}
                />
              </div>
            </div>

            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Dev tools recording</span>
              <div>
                {" "}
                <Switch
                  name="devtoolsRecording"
                  handleSwitchChange={handleSwitchChange}
                  checked={extensionData?.devtoolsRecording || false}
                />
              </div>
            </div>
            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Show recording toolbar</span>
              <div>
                {" "}
                <Switch
                  name="recordingToolbar"
                  handleSwitchChange={handleSwitchChange}
                  checked={extensionData?.recordingToolbar || false}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Instant Replay</span>
              <div>
                {" "}
                <Switch
                  name="instantReplay"
                  handleSwitchChange={handleSwitchChange}
                  checked={extensionData?.instantReplay || false}
                />
              </div>
            </div>
            <div className={style.toggleRow}>
              <span className={style.rowSpan}>Instant Replay duration</span>
              <Dropdown
                label={`${extensionData?.replayDuration} minutes`}
                options={options}
                onSelect={handleSelect}
                displayTowardsTop={true}
              />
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
      </form>
      <div
        style={{
          background: "#E9E9E9",

          width: "100%",
          padding: "6px 20px",
          boxSizing: "border-box",
        }}
      >
        <div
          className={style.fieldDiv}
          style={{
            cursor: "pointer",
            justifyContent: "center",
          }}
          onClick={() => setExpandInstantReplay(!expandInstantReplay)}
        >
          {!expandInstantReplay ? (
            <ArrowDownStockIcon size={24} />
          ) : (
            <ArrowUpStockIcon size={24} />
          )}
          <span className={style.span}>Enabled Instant Replay Websites</span>
        </div>

        {expandInstantReplay && (
          <>
            <div className={style.fieldDiv}>
              <TextField
                placeholder={"Enter URL to enable"}
                className={style.textFieldClass}
                wraperClass={style.textFieldWrapper}
                name={"newUrl"}
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                errorMessage={newUrlError && newUrlError}
                style={{
                  color: "#8B909A",
                }}
              />
              <CustomButton
                text={"Enable"}
                btnClass={style.btnClassStroke}
                handleClick={() => addUrlFunc(newUrl)}
                type={"button"}
              />
            </div>
            <div className={style.urlsDiv}>
              {UrlArray?.map((page) => (
                <div className={style.urlRow}>
                  <span title={page}>{page}</span>
                  <div
                    style={{
                      width: "18px",
                      height: "18px",
                      cursor: "pointer",
                    }}
                    onClick={() => removeUrlFunc(page)}
                  >
                    <CrossIcon />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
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

const linkTypeData = [
  { label: "Public", value: "Public" },
  { label: "Private", value: "Private" },
];

const floatingIconVisibleOptions = [
  { label: "Hide", value: false },
  { label: "Show", value: true },
];

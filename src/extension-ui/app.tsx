import { useEffect, useState } from "react";
import { Route, HashRouter as Router, Routes } from "react-router-dom";

import Home from "./pages/home/home";
import Login from "./pages/login";
import Setting from "./pages/setting";
import InAppLogin from "./pages/in-app-login";

//iframe Screens
import DelayTimer from "./pages/screen-timer";
import ScreenShotModal from "./pages/screenshot-modal/screenshot-modal";
import ScreenSelection from "./pages/screenshot-selection";
import Blank from "./pages/after-delay-screen";

import { setAuthHeader } from "../api/axios-config";
import { getExtensionData, getPesonalInfo } from "../api/v1/api-services";
import { reduxStore } from "../utils/redux-store";
import {
  STORE_ACCESS_TOKEN,
  STORE_EXTENSION_SETTINGS,
  STORE_GENERAL_INFO,
  STORE_PERSONAL_INFO,
} from "../store/actions";
import { ModeEnum } from "../enums/ModeEnums.enum";
import { getAllDataFromModal } from "../common";
import { storeToken } from "../utils/access-token-util";

import style from "./extension-menu.module.scss";

const App = () => {
  const [accessToken, setAccessToken] = useState<string>("");
  const [extensionData, setExtensionData] = useState(null);
  const [isManualAuth, setIsManualAuth] = useState<boolean>(false);

  useEffect(() => {
    const handleAuth = async () => {
      const accessToken: any = await storeToken.get();
      if (accessToken) {
        setAccessToken(accessToken);
        await reduxStore.set({
          type: STORE_ACCESS_TOKEN,
          payload: accessToken,
        });
        setAuthHeader(accessToken);
      } else {
        await handleTokenRetrieval();
      }
    };

    const handleTokenRetrieval = async () => {
      const messageListener = (message, sender, sendResponse) => {
        if (message.message === "AUTH_TOKEN") {
          const accessToken = message.token;
          storeToken.set(accessToken);
          reduxStore.set({
            type: STORE_ACCESS_TOKEN,
            payload: accessToken,
          });
          setAccessToken(accessToken);
          setAuthHeader(accessToken);
          sendResponse({ reply: "Login success" });
        }
        return true;
      };
      chrome.runtime.onMessage.addListener(messageListener);
    };

    handleAuth();
  }, [isManualAuth]);

  useEffect(() => {
    if (accessToken) {
      fetchData();
      getGeolocationDetails();
      getPersonalInformation();
    }
  }, [accessToken]);

  const getPersonalInformation = async () => {
    try {
      const data = await getPesonalInfo();
      //REMOVE: storeDataChromeStorage.set("personalData", data?.data?.user);

      reduxStore.set({
        type: STORE_PERSONAL_INFO,
        payload: data?.data?.user,
      });
      return data;
    } catch (error) {
      console.log(error);
    }
  };

  const getGeolocationDetails = async () => {
    try {
      const response = await fetch("http://ip-api.com/json");
      const data = await response.json();
      const { city, country } = data;
      const location = `${country}`;
      //REMOVE storeDataChromeStorage.set("location", location);

      const generalInfo = await getAllDataFromModal();
      reduxStore.set({
        type: STORE_GENERAL_INFO,
        payload: { ...generalInfo, location },
      });
      return location;
    } catch (error) {
      console.error("Error fetching location details:", error);
      return "Can't fetch location";
    }
  };

  const setSettingDataHandler = async (extension) => {
    setExtensionData(extension);
    reduxStore.set({
      type: STORE_EXTENSION_SETTINGS,
      payload: extension,
    });
  };

  const fetchData = async () => {
    try {
      const {
        data: { extension },
      } = await getExtensionData();
      setSettingDataHandler(extension);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className={style.body}>
      <Router>
        <Routes>
          {accessToken ? (
            <>
              <Route
                path="/"
                element={
                  <Home
                    onUrlAddition={fetchData}
                    extensionSetting={extensionData}
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <Setting
                    token={accessToken}
                    setExtensionData={setSettingDataHandler}
                    extensionData={extensionData}
                    fetchData={fetchData}
                  />
                }
              />
              <Route path="/injected-ui" element={<Blank />} />
              <Route path="/screen-shot" element={<ScreenShotModal />} />
              <Route
                path="/screen-shot-selection"
                element={
                  <ScreenSelection />
                  // <Blank />
                }
              />
              <Route path="/delay" element={<DelayTimer />} />
              <Route path="/blank" element={<Blank />} />
            </>
          ) : (
            <>
              {import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT ? (
                <Route
                  path="/"
                  element={<InAppLogin setIsManualAuth={setIsManualAuth} />}
                />
              ) : (
                <Route path="/" element={<Login />} />
              )}
            </>
          )}
        </Routes>
      </Router>
      <button
        onClick={async () => {
          console.log(await reduxStore.get());
        }}
      >
        Get States
      </button>
    </div>
  );
};

export default App;

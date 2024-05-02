import { useEffect, useState } from "react";
import { Route, MemoryRouter as Router, Routes } from "react-router-dom";

import Home from "./pages/home/home";
import Login from "./pages/login";
import Setting from "./pages/setting";

import { setAuthHeader } from "../api/axios-config";
import { getExtensionData, getPesonalInfo } from "../api/v1/api-services";

import style from "./extension-menu.module.scss";
import { getAllDataFromModal, sendSettingData } from "../common";
import { ModeEnum } from "../enums/ModeEnums.enum";
import { storeDataChromeStorage, storeToken } from "../utils/access-token-util";
import InAppLogin from "./pages/in-app-login";
import ExtensionCapturing from "./pages/extension-capturing";
import { reduxStore } from "../utils/redux-store.util";
import { DEVICE_INFO, PERSONAL_INFO, STORE_TOKEN } from "../store/actions";

const App = () => {
  const [accessToken, setAccessToken] = useState<string>("");
  const [extensionData, setExtensionData] = useState(null);
  const [isManualAuth, setIsManualAuth] = useState<boolean>(false);

  useEffect(() => {
    const handleAuth = async () => {
      const accessToken: any = await storeToken.get();
      if (accessToken) {
        reduxStore.dispatch({
          type: STORE_TOKEN,
          payload: accessToken,
        });
        setAccessToken(accessToken);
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
          setAccessToken(accessToken);
          reduxStore.dispatch({
            type: STORE_TOKEN,
            payload: accessToken,
          });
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

      await reduxStore.dispatch({
        type: PERSONAL_INFO,
        payload: data.data.user,
      });
      // storeDataChromeStorage.set("personalData", data?.data?.user);
      return data;
    } catch (error) {
      console.error(error);
    }
  };
  const getGeolocationDetails = async () => {
    try {
      const response = await fetch("http://ip-api.com/json");
      const data = await response.json();
      const { country } = data;
      const location = `${country}`;
      const generalInfo = await getAllDataFromModal();

      await reduxStore.dispatch({
        type: DEVICE_INFO,
        payload: { ...generalInfo },
      });

      // storeDataChromeStorage.set("location", location);
      return location;
    } catch (error) {
      console.error("Error fetching location details:", error);
      return "Can't fetch location";
    }
  };

  const fetchData = async () => {
    try {
      const {
        data: { extension },
      } = await getExtensionData();
      setExtensionData(extension);
      sendSettingData(extension);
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
                    setExtensionData={setExtensionData}
                    extensionData={extensionData}
                    fetchData={fetchData}
                  />
                }
              />
              <Route
                path="/extension-capturing"
                element={<ExtensionCapturing />}
              />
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
    </div>
  );
};

export default App;

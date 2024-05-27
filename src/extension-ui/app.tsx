import { useEffect, useState } from "react";
import { Route, MemoryRouter as Router, Routes } from "react-router-dom";

import Home from "./pages/home/home";
import Login from "./pages/login";
import Setting from "./pages/setting";

import { setAuthHeader } from "../api/axios-config";
import { getExtensionData } from "../api/v1/api-services";

import style from "./extension-menu.module.scss";
import { ModeEnum } from "../enums/ModeEnums.enum";

import ExtensionCapturing from "./pages/extension-capturing";
import { checkForTokenExpire } from "../utils/api-fallback";
import localStorage from "../utils/localstorage";

interface Change {
  newValue: string; // Replace 'any' with the actual type of newValue if known
}

const App = () => {
  const [accessToken, setAccessToken] = useState<string>("");
  const [extensionData, setExtensionData] = useState(null);

  useEffect(() => {
    const handleAuth = async () => {
      const accessToken: any = await localStorage.get("accessToken");
      if (accessToken) {
        setAccessToken(accessToken);
        setAuthHeader(accessToken);
      }
    };

    handleAuth();

    const listenForTokenChanges = (changes: { [key: string]: Change }) => {
      for (let [key, { newValue }] of Object.entries(changes)) {
        if (key === "accessToken") {
          setAccessToken(newValue);
          setAuthHeader(accessToken);
        }
      }
    };

    chrome.storage.onChanged.addListener(listenForTokenChanges);
    () => {
      chrome.storage.onChanged.removeListener(listenForTokenChanges);
    };
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchData();
    }
  }, [accessToken]);

  const fetchData = async () => {
    try {
      const {
        data: { extension },
      } = await getExtensionData();
      await localStorage.set("settings", extension);
      setExtensionData(extension);
    } catch (error) {
      console.error(error);

      const isTokenExpired = error.response.status
        ? checkForTokenExpire(error.response.status)
        : false;

      if (isTokenExpired) {
        localStorage.remove("accessToken");
        setAccessToken("");
      }
    }
  };

  return (
    <div className={style.body}>
      {import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT && (
        <button
          onClick={() => {
            chrome.runtime.reload();
          }}
        >
          reload extension
        </button>
      )}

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
                    fetchData={async () => {
                      await fetchData();
                    }}
                  />
                }
              />
              <Route
                path="/extension-capturing"
                element={<ExtensionCapturing />}
              />
            </>
          ) : (
            <Route path="/" element={<Login />} />
          )}
        </Routes>
      </Router>
    </div>
  );
};

export default App;

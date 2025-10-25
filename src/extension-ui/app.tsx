import { useEffect, useState, Suspense, lazy } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";

// Lazy load heavy pages
// const Home = lazy(() => import("./pages/home/home"));
// const Login = lazy(() => import("./pages/login"));
// const Setting = lazy(() => import("./pages/setting"));
// const DelayUI = lazy(() => import("./pages/delay"));
// const CapturedUI = lazy(() => import("./pages/captured"));
// const ToolbarUI = lazy(() => import("./pages/toolbar"));

import Home from "./pages/home/home";
import Login from "./pages/login";
import Setting from "./pages/setting";
import DelayUI from "./pages/delay";
import CapturedUI from "./pages/captured";
import ToolbarUI from "./pages/toolbar";
import { setAuthHeader } from "../api/axios-config";
import { getExtensionData } from "../api/v1/api-services";

import { checkForTokenExpire } from "../utils/api-fallback";
import localStorage from "../utils/localstorage";
import { reduxStore } from "../utils/redux-store.util";
import DotLoader from "../components/dot-loader";

interface Change {
  newValue: string; // Replace 'any' with the actual type of newValue if known
}

const App = () => {
  const navigate = useNavigate();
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

    (async () => {
      const extensionState = await reduxStore.getStates("extensionState");

      navigateToThePage(extensionState);
    })();

    function navigateToThePage(state) {
      switch (state) {
        case "delay":
          navigate("/delay");
          break;
        case "currentTab":
        case "fullScreen":
          navigate("/toolbar");
          break;
        case "captured":
          navigate("/captured");
          break;
        case "capturing":
          navigate("/?capturing=true");
          break;
        case "selecting":
          navigate("/?selecting=true");
          break;
        default:
          navigate("/");
          break;
      }
    }

    const listener = (request) => {
      if (request?.action === "extensionState") {
        navigateToThePage(request.state);
      }
    };

    chrome.storage.onChanged.addListener(listenForTokenChanges);
    chrome.runtime.onMessage.addListener(listener);
    () => {
      chrome.storage.onChanged.removeListener(listenForTokenChanges);
      chrome.runtime.onMessage.removeListener(listener);
    };
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchData();
    }
  }, [accessToken]);

  const fetchData = async (addition = false) => {
    try {
      const settings: any = await localStorage.get("settings");
      if (addition || !settings) {
        const {
          data: { extension, msg },
        } = await getExtensionData();
        await localStorage.set("settings", extension);
        await localStorage.set(
          "defaultStorage",
          settings?.userId?.checksDefaultStorage || "Default"
        );
        setExtensionData(extension);
      } else {
        setExtensionData(settings);
      }
    } catch (error) {
      const isTokenExpired =
        checkForTokenExpire(error.response.status) ||
        error.response.data.msg === "Session Expired!";

      if (isTokenExpired) {
        localStorage.remove("accessToken");
        setAccessToken("");
      }
    }
  };

  return (
    // <Suspense fallback={

    //   <div
    //   style={{
    //     display: "flex",
    //     justifyContent: "center",
    //     alignItems: "center",
    //     height: "300px",
    //     width: "100%",
    //   }}
    // >
    //   <DotLoader dotsColor="#e25e3e" />
    // </div>
    // }>
      <Routes>
        {accessToken ? (
          <>
            <Route
              path="/"
              element={
                <Home
                  onUrlAddition={async () => {
                    await fetchData(true);
                  }}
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
                    await fetchData(true);
                  }}
                />
              }
            />
            <Route path="/delay" element={<DelayUI />} />
            <Route path="/captured" element={<CapturedUI />} />
            <Route path="/toolbar" element={<ToolbarUI />} />
          </>
        ) : (
          <Route path="/" element={<Login />} />
        )}
      </Routes>
    // </Suspense>
  );
};

export default App;

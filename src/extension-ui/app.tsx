import React, { useEffect, useState } from "react";

import Logo from "../assets/icons/logo";

import Home from "./components/home/home";
import Login from "./components/login";

import style from "./extension-menu.module.scss";
import Setting from "./components/setting";
import { getExtensionData } from "../api/v1/myApi";
import { sendSettingData } from "../common";

const App = () => {
  const [loading, setLoading] = useState(true);
  const [settingLoading, setSettingLoading] = useState(true);

  const [LoggedIn, setLoggedIn] = useState(false);
  const [setting, setSetting] = useState(false);
  const [error, setError] = useState(null);

  const checkForLoggedIn = async () => {
    setLoading(true);
    const token = await chrome.storage.local.get("accessToken");
    if (token.accessToken) {
      setLoggedIn(true);
    }
    setLoading(false);
  };

  const fetchData = async () => {
    try {
      setSettingLoading(true);
      const response = await getExtensionData();
      sendSettingData(response?.data?.extension);
    } catch (error) {
      setError(error.message);
      setSettingLoading(false);
    } finally {
      setSettingLoading(false);
    }
  };

  useEffect(() => {
    checkForLoggedIn();
  }, []);

  useEffect(() => {
    if (LoggedIn) fetchData();
  }, [LoggedIn]);

  if (LoggedIn && setting) {
    return (
      <Setting
        setSetting={setSetting}
        settingLoading={settingLoading}
        refetch={fetchData}
      />
    );
  }

  return (
    <div className={style.body}>
      <div className={style.logo}>
        <Logo />
      </div>
      {loading ? (
        <>Loading</>
      ) : LoggedIn && !setting ? (
        <Home setSetting={setSetting} />
      ) : (
        <Login setLoggedIn={setLoggedIn} />
      )}
    </div>
  );
};

export default App;

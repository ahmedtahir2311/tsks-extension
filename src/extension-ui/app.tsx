import React, { useEffect, useState } from "react";

import Logo from "../assets/icons/logo";

import Home from "./components/home/home";
import Login from "./components/login";

import style from "./extension-menu.module.scss";
import Setting from "./components/setting";

const App = () => {
  const [loading, setLoading] = useState(true);

  const [LoggedIn, setLoggedIn] = useState(false);
  const [setting, setSetting] = useState(false);

  const checkForLoggedIn = async () => {
    setLoading(true);
    const token = await chrome.storage.local.get("accessToken");
    if (token.accessToken) {
      setLoggedIn(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkForLoggedIn();
  }, []);

  if (LoggedIn && setting) {
    return <Setting setSetting={setSetting} />;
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

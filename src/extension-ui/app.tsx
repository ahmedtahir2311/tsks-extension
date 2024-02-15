import { useEffect, useState } from 'react';

import Home from './components/home/home';
import Login from './components/login';
import Setting from './components/setting';

import { getExtensionData } from '../api/v1/myApi';
import { sendSettingData } from '../common';

import Logo from '../assets/icons/logo';
import style from './extension-menu.module.scss';
import PreAuthPage from './components/pre-auth-page';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [settingLoading, setSettingLoading] = useState(true);

  const [LoggedIn, setLoggedIn] = useState(false);
  const [setting, setSetting] = useState(false);
  const [error, setError] = useState(null);
  const [navToPreAuth, setNavToPreAuth] = useState(false)

  const checkForLoggedIn = async () => {
    setLoading(true);
    const token = await chrome.storage.local.get('accessToken');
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

  if (!LoggedIn && navToPreAuth) {
    return (
      <PreAuthPage setNavToPreAuth={setNavToPreAuth} />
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
        <Login setNavToPreAuth={setNavToPreAuth} setLoggedIn={setLoggedIn} />

      )}
    </div>
  );
};

export default App;

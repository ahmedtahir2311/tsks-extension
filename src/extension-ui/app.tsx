import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './pages/home/home';
import Login from './pages/login';
import Setting from './pages/setting';

import { setAuthHeader } from '../api/axios-config';
import { getExtensionData } from '../api/v1/myApi';

import style from './extension-menu.module.scss';
import { sendSettingData } from '../common';
import { ModeEnum } from '../enums/ModeEnums.enum';
import InjectedApp from '../injected-ui/app';

const App = () => {
  const [accessToken, setAccessToken] = useState<string>(Boolean(import.meta.env.MODE === ModeEnum.EXTENSION_UI) ? "dummyAccessToken" : "");
  const [extensionData, setExtensionData] = useState(null);

  useEffect(() => {
    if (import.meta.env.MODE === ModeEnum.EXTENSION_UI || import.meta.env.MODE === ModeEnum.INJECTED_UI) {
      localStorage.setItem("accessToken", accessToken);
      setAuthHeader(accessToken);
      setAccessToken(accessToken)
    } else {

      chrome.storage.local.get('accessToken').then((extensionData: any) => {
        if (extensionData?.accessToken) {
          setAccessToken(extensionData?.accessToken);
          setAuthHeader(extensionData?.accessToken);
        }
      });
      const messageListener = (message, sender, sendResponse) => {
        if (message.message === 'AUTH_TOKEN') {
          chrome.storage.local.set({ accessToken: message.token }, () => {
            setAccessToken(message.token);
            setAuthHeader(message.token);
          });
          sendResponse({ reply: 'Login success' });
        }
        return true;
      };
      chrome.runtime.onMessage.addListener(messageListener);
    }

  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchData();
    }
  }, [accessToken]);

  const fetchData = async () => {
    try {
      const response = await getExtensionData();
      setExtensionData(response?.data?.extension);
      sendSettingData(response?.data?.extension);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <div className={style.body}>

      <Router>
        {import.meta.env.MODE === ModeEnum.INJECTED_UI ? (
          <InjectedApp />
        ) : (

          <Routes>
            {accessToken ? (
              <>
                <Route path="/" element={<Home />} />
                <Route
                  path="/settings"
                  element={<Setting token={accessToken} setExtensionData={setExtensionData} extensionData={extensionData} fetchData={fetchData} />}
                />
              </>
            ) : (
              <Route path="/" element={<Login />} />
            )}
          </Routes>
        )}
      </Router>
    </div>

  );
};

export default App;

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
import { testAccessToken } from '../utils/test-access-token';
import { storeToken } from '../utils/access-token-util';
import InAppLogin from './pages/in-app-login';
import InjectedApp from '../injected-ui/app';

const App = () => {
  const [accessToken, setAccessToken] = useState<string>(
    Boolean(import.meta.env.MODE === ModeEnum.EXTENSION_UI)
      ? testAccessToken
      : ''
  );
  const [extensionData, setExtensionData] = useState(null);
  const [isManualAuth, setIsManualAuth] = useState<boolean>(false);

  useEffect(() => {
    const handleAuth = async () => {
      const accessToken: any = await storeToken.get();
      if (accessToken) {
        setAccessToken(accessToken);
        setAuthHeader(accessToken);
      } else {
        await handleTokenRetrieval();
      }
    };

    const handleTokenRetrieval = async () => {
      const messageListener = (message, sender, sendResponse) => {
        if (message.message === 'AUTH_TOKEN') {
          const accessToken = message.token;
          storeToken.set(accessToken);
          setAccessToken(accessToken);
          setAuthHeader(accessToken);
          sendResponse({ reply: 'Login success' });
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
    }
  }, [accessToken]);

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
        {import.meta.env.MODE === ModeEnum.INJECTED_UI ? (
          <InjectedApp />
        ) : (
          <Routes>
            {accessToken ? (
              <>
                <Route path="/" element={
                  <Home
                    onUrlAddition={fetchData}
                    extensionSetting={extensionData}
                  />
                  // <LaunchAnimationComponent />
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
              </>
            ) : (
              <>
                {import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT ? (
                  <Route
                    path="/"
                    element={<Login />}
                  />
                ) : (
                  <Route path="/" element={<InAppLogin setIsManualAuth={setIsManualAuth} />} />
                )}
              </>
            )}
          </Routes>
        )}
      </Router>
    </div>
  );
};

export default App;

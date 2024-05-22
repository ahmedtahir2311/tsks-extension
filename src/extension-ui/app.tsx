import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './pages/home/home';
import Login from './pages/login';
import Setting from './pages/setting';

import { setAuthHeader } from '../api/axios-config';
import { getExtensionData } from '../api/v1/api-services';

import style from './extension-menu.module.scss';
import { getPersonalInformation, sendSettingData } from '../common';
import { ModeEnum } from '../enums/ModeEnums.enum';

import InAppLogin from './pages/in-app-login';
import ExtensionCapturing from './pages/extension-capturing';
import { reduxStore } from '../utils/redux-store.util';
import { STORE_TOKEN } from '../store/actions';
import { checkForTokenExpire } from '../utils/api-fallback';
import localstorage from '../utils/localstorage';

const App = () => {
  const [accessToken, setAccessToken] = useState<string>('');
  const [extensionData, setExtensionData] = useState(null);
  const [isManualAuth, setIsManualAuth] = useState<boolean>(false);

  useEffect(() => {
    const handleAuth = async () => {
      const accessToken: any = await localstorage.get('accessToken');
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
        if (message.message === 'AUTH_TOKEN') {
          const accessToken = message.token;
          localstorage.set('accessToken', accessToken);
          setAccessToken(accessToken);
          reduxStore.dispatch({
            type: STORE_TOKEN,
            payload: accessToken,
          });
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
      getUserPersonalInfo();
    }
  }, [accessToken]);

  const getUserPersonalInfo = async () => {
    try {
      await getPersonalInformation();
    } catch (error) {
      console.error(error);

      const isTokenExpired = error.response.status
        ? checkForTokenExpire(error.response.status)
        : false;

      if (isTokenExpired) {
        localstorage.remove('accessToken');
        setAccessToken('');
      }
    }
  };

  const fetchData = async () => {
    try {
      const {
        data: { extension },
      } = await getExtensionData();
      setExtensionData(extension);
      await sendSettingData(extension);
    } catch (error) {
      console.error(error);

      const isTokenExpired = error.response.status
        ? checkForTokenExpire(error.response.status)
        : false;

      if (isTokenExpired) {
        localstorage.remove('accessToken');
        setAccessToken('');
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

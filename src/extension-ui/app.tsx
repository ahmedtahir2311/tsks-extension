import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './pages/home/home';
import Login from './pages/login';
import Setting from './pages/setting';

import { setAuthHeader } from '../api/axios-config';

import style from './extension-menu.module.scss';

const App = () => {
  const [accessToken, setAccessToken] = useState();

  useEffect(() => {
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
  }, []);

  return (
    <div className={style.body}>
      <Router>
        {accessToken ? (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/settings" element={<Setting />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<Login />} />
          </Routes>
        )}
      </Router>
    </div>
  );
};

export default App;

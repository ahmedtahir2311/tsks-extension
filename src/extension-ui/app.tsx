import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './components/home/home';
import Login from './components/login';
import Setting from './components/setting';

import { setAuthHeader } from '../api/axios-config';

import style from './extension-menu.module.scss';

const App = () => {
  const [accessToken, setAccessToken] = useState();

  useEffect(() => {
    chrome.storage.local.get('accessToken').then((extensionData: any) => {
      setAccessToken(extensionData);
    });
    const messageListener = (message, sender, sendResponse) => {
      if (message.message === 'AUTH_TOKEN') {
        chrome.storage.local.set({ accessToken: message.token }, () => {
          setAccessToken(message.token);
          setAuthHeader(message.token);
          setAuthHeader(accessToken);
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

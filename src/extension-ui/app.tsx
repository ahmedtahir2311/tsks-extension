import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './components/home/home';
import Login from './components/login';
import Setting from './components/setting';

import { setAuthHeader } from '../api/axios-config';

import style from './extension-menu.module.scss';

const App = () => {
  const [accessToken, setAccessToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NDkxYjYwNmI1NTFkZjIzZTJjMGM2OGEiLCJpYXQiOjE3MDc0MjAxMDUsImV4cCI6MTcwNzY3OTMwNX0.05lRDNJ2nIP2Wajp_mW1QhZGBPjE5scig8X177KfMvc'
  );

  useEffect(() => {
    // chrome.storage.local.get('accessToken').then((extensionData) => {
    //   setAccessToken(extensionData);
    // });
    // const messageListener = (message, sender, sendResponse) => {
    //   if (message.message === 'AUTH_TOKEN') {
    //     chrome.storage.local.set({ accessToken: message.token }, () => {
    //       setAccessToken(message.token);
    // setAuthHeader(message.token);
    setAuthHeader(accessToken);
    //     });
    //     sendResponse({ reply: 'Login success' });
    //   }
    //   return true;
    // };
    // chrome.runtime.onMessage.addListener(messageListener);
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

import axios from 'axios';
import { ModeEnum } from '../enums/ModeEnums.enum';

const client = axios.create({
  baseURL:
    //  import.meta.env.VITE_BACKEND_URL,
    //    process.env.REACT_APP_API_URL ||
    // "http://localhost:8080",
    'https://api-dev.crosscheck.cloud',
});

export const setAuthHeader = (token) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `${token}`;
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

client.interceptors.request.use(async (config) => {
  let token = '';
  if (import.meta.env.MODE === ModeEnum.EXTENSION_UI) {
    token = localStorage.getItem('accessToken');
  } else {
    
    token = await chrome.storage.local
      .get('accessToken')
      .then((x) => x.accessToken)
      .catch((err) => false);
  }

  if (
    !config?.headers?.common?.Authorization ||
    (config?.headers?.common?.Authorization?.search('null') !== -1 && token)
  ) {
    config.headers['Authorization'] = token;
  }
  return config;
});

export default client;

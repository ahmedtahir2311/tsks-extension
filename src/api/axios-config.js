import axios from 'axios';
import { API_BASE_URL } from '../constants/secrets';
import localstorage from '../utils/localstorage';

const client = axios.create({
  baseURL: API_BASE_URL,
});

export const setAuthHeader = (token) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `${token}`;
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

client.interceptors.request.use(async (config) => {
  let token = await localstorage.get('accessToken');

  if (
    !config?.headers?.common?.Authorization ||
    (config?.headers?.common?.Authorization?.search('null') !== -1 && token)
  ) {
    config.headers['Authorization'] = token;
  }
  return config;
});

export default client;

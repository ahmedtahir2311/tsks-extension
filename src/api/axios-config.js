import axios from 'axios';
import { API_BASE_URL } from '../constants/secrets';
import localStorage from '../utils/localstorage';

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
  let token = await localStorage.get('accessToken');
  
  let user = await localStorage.get('user');

  if (
    !config?.headers?.common?.Authorization ||
    (config?.headers?.common?.Authorization?.search('null') !== -1 && token)
  ) {
    config.headers['Authorization'] = token;
    config.headers['last-accessed-workspace'] = user.lastAccessedWorkspace;
  }
  return config;
});

export default client;

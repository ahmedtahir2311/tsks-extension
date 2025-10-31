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
    config.headers['last-accessed-workspace'] = user?.lastAccessedWorkspace;
  }
  return config;
});

const onError = function (error) {
  console.error('Request Failed:', error.response);

  if (error?.response) {
    if (
      error.response?.status === 401 ||
      error.response?.status === 403 ||
      error.response?.status === 502
    ) {
      // Logout here
      localStorage.remove('accessToken');
      localStorage.remove('user');
      localStorage.remove('settings');
      window.location.href = '/login';
    }
  } else if (error.request) {
    console.error('Request Details:', error.request);
  } else {
    console.error('Error Message:', error.message);
  }

  if (
    error.message &&
    (error.message.includes('proxy') ||
      error.message.includes('ERR_UNEXPECTED_PROXY_AUTH') ||
      error.message.includes('ECONNABORTED'))
  ) {
    console.error('Detected proxy/connection issue:', error.message);
  }

  return Promise.reject({
    msg: !error?.response
      ? 'Network Issue! Please check your internet connection.'
      : error?.response?.data?.msg ||
        Object.values(error?.response?.data?.error)[0] ||
        error?.response?.data?.message,
    validations: error?.response?.data?.error
      ? error?.response?.data?.error
      : null,
    status: error?.response?.status || 'network_error',
    originalError: error.message,
  });
};

const onSuccess = function (response) {
  return response;
};

client.interceptors.response.use(
  (response) => {
    return onSuccess(response);
  },
  (error) => {
    return onError(error);
  }
);
export default client;

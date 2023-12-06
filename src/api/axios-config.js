import axios from "axios";

const client = axios.create({
  baseURL:
    // process.env.REACT_APP_API_URL ||
    "http://localhost:8080" || "http://localhost:5173",
});

export const setAuthHeader = (token) => {
  if (token) {
    client.defaults.headers.common["Authorization"] = `${token}`;
  }
};

client.interceptors.request.use((config) => {
  const token = chrome.storage?.local?.get(["accessToken"]).then((result) => {
    console.log(result);
  });
  if (
    !config?.headers?.common?.Authorization ||
    config?.headers?.common?.Authorization?.search("null") !== -1 ||
    token
  ) {
    config.headers["Authorization"] = token;
  }
  return config;
});

export default client;

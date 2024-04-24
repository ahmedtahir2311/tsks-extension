import { getStoreData, setStoreData } from "../common";

export const reduxStore = {
  get: async (prop = "") => {
    return await getStoreData(prop);
  },

  set: async (body) => {
    return await setStoreData(body);
  },
};

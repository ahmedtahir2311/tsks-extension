import { getStoreData, setStoreData } from "../common";

export const reduxStore = {
  get: async () => {
    return await getStoreData();
  },

  set: async (body) => {
    return await setStoreData(body);
  },
};

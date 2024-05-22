/**
 *
 * Fired when the extension is first installed, when the extension is updated to a new version, and when Chrome is updated to a new version.
 *
 */

import localstorage from '../../../utils/localstorage';
import {
  getExtensionData,
  getPersonalInformation,
} from '../../services/settings';

export default async function () {
  chrome.tabs.query({}, (tabs) => {
    tabs
      .filter(
        ({ url }) =>
          !url.startsWith('chrome://') &&
          !url?.startsWith('https://chrome.google.com/webstore')
      )
      .forEach((tab) => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },

          func: () => {
            // @ts-ignore
            delete window.crosscheckExtensionCSLoaded;
          },
        });
      });
  });
  await getPersonalInformation();
  await getExtensionData();
  localstorage.set('location', location);

  console.log('Extension installed');
}

import handleTabActivated from './tabs-listeners/on-activated';
import handleTabUpdate from './tabs-listeners/on-updated';
import handleTabRemove from './tabs-listeners/on-removed';
import handleExtensionInstall from './runtime-listeners/on-installed';
import handleStartup from './runtime-listeners/on-startup';
import handleMessage from './runtime-listeners/on-message';
import handleConnect from './runtime-listeners/on-connect';
import onExternalMessage from './runtime-listeners/on-external-message';

export default () => {
  chrome.tabs.onActivated.addListener(handleTabActivated);
  chrome.tabs.onUpdated.addListener(handleTabUpdate);
  chrome.tabs.onRemoved.addListener(handleTabRemove);

  chrome.runtime.onInstalled.addListener(handleExtensionInstall);
  chrome.runtime.onStartup.addListener(handleStartup);

  chrome.runtime.onMessageExternal.addListener(onExternalMessage);
  chrome.runtime.onMessage.addListener((...args) => {
    handleMessage(...args);
    return true;
  });
  chrome.runtime.onConnect.addListener(handleConnect);
};

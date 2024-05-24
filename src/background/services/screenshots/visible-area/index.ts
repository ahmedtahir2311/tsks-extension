import { capturingState } from '../../../../store/actions';
import store from '../../../../store/store';
import { startCountdown } from '../../delay';

let executionStop = false;

export const captureScreenShot = (request, sender) => {
  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      // If the tab is already loaded, capture screenshot and send message

      executionStop = false;
      const delay = request.data.delay || 0;
      const type = request.data.type;

      startCountdown(activeTab, delay);
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: 'png',
          })
          .then((capturedUrl) => {
            store.dispatch(
              capturingState({
                isSelecting: false,
                isCaptured: true,
                isDelayed: false,
                capturedUrl,
                captureTabId: activeTab.id,
                delay: 0,
                type: 'Screenshot',
              })
            );
            chrome.tabs.sendMessage(activeTab.id, {
              action: type,
              data: { type: type, captureUrl: capturedUrl },
            });
          })
          .catch((error) => {
            // Handle any errors that occur during capture
            console.error('Error capturing the tab: ', error);
          });
      }, (delay + 0.5) * 1000);
    }
  );
  return;
};

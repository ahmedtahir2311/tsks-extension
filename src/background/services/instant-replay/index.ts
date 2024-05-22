import { recordNewEvent } from '../../../store/actions';
import store from '../../../store/store';

const startInstantReplay = () => {
  const currentActiveTabId = store.getState().currentActiveTabId;

  chrome.tabs.sendMessage(currentActiveTabId, {
    action: 'instantRecording',
  });
};

const recordInstantReplayEvent = (request, sender) => {
  store.dispatch(recordNewEvent(request.event, sender.tab.id));
};

const showInstantReplay = () => {
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const allEvents = store.getState().instantReplays[tabs[0].id];
      const now = Date.now();
      const replayDuration =
        store.getState()?.extensionSettings?.replayDuration;
      const replayDurationEvents =
        allEvents?.filter(
          (event) =>
            event?.timestamp &&
            now - event.timestamp <= replayDuration * 60 * 1000
        ) || [];

      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'showInstantReplayPlayer',
        data: replayDurationEvents,
      });
    }
  );
};

export default {
  recordInstantReplayEvent,
  showInstantReplay,
  startInstantReplay,
};

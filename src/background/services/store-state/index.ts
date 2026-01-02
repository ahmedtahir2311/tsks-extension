import { actionsForReact } from '../../../store/actions';
import store from '../../../store/store';
import { removeRecordingFromTabs } from '../../helper-functions';

export const dispatchStore = async (request) => {
  try {
    const res = store.dispatch(
      actionsForReact[request.data.type](request.data.payload)
    );
    
    if (request.data.type === 'discardRecording') {
      await removeRecordingFromTabs();
    }
    
    return res;
  } catch (error) {
    console.error(error);
    return 'Action Failed';
  }
};

export const getStore = async (request) => {
  try {
    const states = store.getState();
    return request.data.get ? states[request.data.get] : states;
  } catch (error) {
    console.error(error);
    return null;
  }
};

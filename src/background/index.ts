import store from '../store/store';
import listeners from './listeners/index';

listeners();

// store.subscribe(() => console.log(store.getState()));

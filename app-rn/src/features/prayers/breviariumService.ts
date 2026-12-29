import Breviarium from 'breviarium';
import {useTextsStore} from '@/features/texts/runtime';

/** One library instance for the app, always reading from the newest dataset (downloaded or bundled). */
const breviarium = new Breviarium(new Date(), {dataset: useTextsStore.getState().dataset});

useTextsStore.subscribe(({dataset}, previous) => {
    // A newer dataset takes effect from the next call
    if (dataset && dataset !== previous.dataset) breviarium.setDataset(dataset);
});

export const breviariumService = breviarium;

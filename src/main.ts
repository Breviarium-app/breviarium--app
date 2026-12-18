import {createApp} from 'vue'
import App from './App.vue'
import router from './modules/app/router'
import {IonicVue} from '@ionic/vue'
import {createPinia} from "pinia";
import {QueryClient, VueQueryPlugin} from "@tanstack/vue-query";

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css'

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/float-elements.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/text-transformation.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

import '@/style.css'
import '@/modules/escrute/escrute.css'
import '@/modules/account/account.css'
import {i18n} from "@/modules/app/i18n.ts";
import {welcomeMsg} from "@/modules/onboarding/welcome.ts";
import {initTexts, onTextsUpdated} from "@/modules/texts/runtime.ts";

const pinia = createPinia();

// A Capacitor app goes offline often; a stuck mutation shouldn't silently retry a login/register.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
        },
        mutations: {
            retry: 0,
        },
    },
});

const app = createApp(App)
    .use(IonicVue, {mode: 'ios'})
    .use(pinia)
    .use(VueQueryPlugin, {queryClient})
    .use(i18n)
    .use(router)

// Prayers already on screen were rendered from the previous texts
onTextsUpdated(() => queryClient.invalidateQueries());

// The downloaded texts (if any) must be in place before the first prayer is read
Promise.all([router.isReady(), initTexts()]).then(() => {
    app.mount('#app')
    // perpetualCalendar(2025).then(console.log)
})

welcomeMsg();
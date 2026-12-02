import { createApp } from 'vue';
// oxlint-disable-next-line import/no-unassigned-import
import 'unfonts.css';

import head from '@/plugins/head.ts';
import i18n from '@/plugins/i18n.ts';
import { colada, coladaOptions } from '@/plugins/pinia-colada.ts';
import pinia from '@/plugins/pinia.ts';
import router from '@/plugins/router.ts';
import vuetify from '@/plugins/vuetify.ts';

import App from './App.vue';

const app = createApp(App);

app.use(pinia);
app.use(colada, coladaOptions);
app.use(router);
app.use(head);
app.use(i18n);
app.use(vuetify);

app.mount('#app');

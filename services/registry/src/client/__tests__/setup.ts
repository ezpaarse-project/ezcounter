import { config } from 'vitest-browser-vue';

import i18n from '../plugins/i18n.ts';
import vuetify from '../plugins/vuetify.ts';

config.global.plugins = [i18n, vuetify];

config.global.stubs = {
  transition: false,
  'transition-group': false,
};

import { createHead } from '@unhead/vue/client';

export default createHead({
  init: [
    {
      htmlAttrs: { lang: 'en' },
      link: [
        {
          href: '/favicon.svg',
          rel: 'icon',
          sizes: 'any',
          type: 'image/svg+xml',
        },
      ],
      title: 'Home',
      titleTemplate: '%s | ezCOUNTER Registry',
    },
  ],
});

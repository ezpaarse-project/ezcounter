import { merge } from 'es-toolkit';
import { render as _render } from 'vitest-browser-vue';
import { VLayout } from 'vuetify/components';

/**
 * Render a Vue component into a `<v-layout>` then into the document.
 * Also records a `vue.render` trace mark.
 *
 * @param Component - The component to render
 * @param options - The options for rendering
 *
 * @returns The rendered component
 */
export const render: typeof _render = (Component, options) => {
  const mountOptions = merge(
    { components: { Component, VLayout } },
    options ?? {}
  );

  return _render(
    {
      template:
        '<VLayout><Component v-bind="{ ...$props, ...$attrs }" /></VLayout>',
    },
    mountOptions
  );
};

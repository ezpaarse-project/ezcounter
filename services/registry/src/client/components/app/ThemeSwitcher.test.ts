import { describe, expect, it } from 'vitest';

import { render } from '~/client/__tests__/render.ts';
import vuetify from '~/client/plugins/vuetify.ts';

import Component from './ThemeSwitcher.vue';

describe('switch theme', () => {
  it('should show a button', async () => {
    expect.assertions(1);

    const { locator } = await render(Component);

    // Get button
    const button = locator.getByRole('button');
    await expect.element(button).toBeVisible();
  });

  it('should change vuetify theme', async () => {
    expect.assertions(1);

    // @ts-expect-error - Setting a unknown locale to see changes
    vuetify.theme.current.value.dark = '';

    const { locator } = await render(Component);

    // Switch theme
    await locator.getByRole('button').click();

    expect(vuetify.theme.current.value.dark).not.toBe('');
  });
});

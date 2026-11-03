import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { render } from '~/client/__tests__/render.ts';
import i18n from '~/client/plugins/i18n.ts';

import Component from './LangSwitcher.vue';

describe('switch language', () => {
  it('should show menu behind a button', async () => {
    expect.assertions(2);

    const { locator } = await render(Component);

    // Get button
    const button = locator.getByRole('button');
    await expect.element(button).toBeVisible();

    // Show the menu
    await button.click();

    await expect.element(page.getByTestId('locales-list')).toBeVisible();
  });

  it('should have the languages available in i18n', async () => {
    expect.assertions(1);

    const { locator } = await render(Component);

    // Show the menu
    await locator.getByRole('button').click();

    expect(page.getByRole('option')).toHaveLength(
      i18n.global.availableLocales.length
    );
  });

  it('should change i18n locale', async () => {
    expect.assertions(1);

    // @ts-expect-error - Setting a unknown locale to see changes
    i18n.global.locale.value = '';

    const { locator } = await render(Component);

    // Show the menu
    await locator.getByRole('button').click();
    // Select a language
    await page.getByTestId('locales-list').getByRole('option').first().click();

    expect(i18n.global.locale).not.toBe('');
  });
});

import { test, expect } from '@playwright/test';

test.describe('Ularion home', () => {
  test('renders without horizontal overflow and keeps buttons tappable', async ({ page }) => {
    await page.goto('/');

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const targets = await page.locator('button, a.ul-key').all();
    for (const button of targets) {
      const box = await button.boundingBox();
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(40);
      }
    }
  });

  test('links to the home sections across viewports', async ({ page }) => {
    await page.goto('/');

    const header = page.locator('.ul-root > header');
    const menu = header.getByRole('button', { name: 'Menú', exact: true });
    if (await menu.isVisible()) await menu.click();
    for (const id of ['servicio', 'metodo', 'casos', 'precio', 'preguntas', 'contacto']) {
      await expect(page.locator(`section#${id}`)).toBeVisible();
      await expect(header.locator(`a[href="#${id}"]:visible`).first()).toBeVisible();
    }

    await header.locator('a[href="#servicio"]:visible').click();
    await expect(page).toHaveURL(/#servicio$/);
  });

  test('switches the heading between Spanish and English', async ({ page }) => {
    await page.goto('/');

    const header = page.locator('.ul-root > header');
    const languages = header.getByRole('group', { name: /^(Idioma|Language)$/ });
    if (!(await languages.isVisible())) {
      await header.getByRole('button', { name: 'Menú', exact: true }).click();
    }
    const spanish = languages.getByRole('button', { name: 'ES', exact: true });
    const english = languages.getByRole('button', { name: 'EN', exact: true });
    const heading = page.getByRole('heading', { level: 1 });

    await expect(spanish).toHaveAttribute('aria-pressed', 'true');
    await english.click();
    await expect(english).toHaveAttribute('aria-pressed', 'true');
    await expect(spanish).toHaveAttribute('aria-pressed', 'false');
    await expect(heading).toContainText('Your business,');

    await spanish.click();
    await expect(spanish).toHaveAttribute('aria-pressed', 'true');
    await expect(english).toHaveAttribute('aria-pressed', 'false');
    await expect(heading).toContainText('Tu negocio,');
  });
});


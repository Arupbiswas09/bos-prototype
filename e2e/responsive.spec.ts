import { expect, test } from '@playwright/test';

/**
 * Placeholder screens after the UI hard reset. Asserts each page still
 * renders an h1 and does not scroll sideways at phone width. Expand once
 * the new design ships.
 */

const SCREENS = [
  { path: '/organizations', name: 'Organizations' },
  { path: '/dashboard', name: 'Dashboard' },
];

for (const screen of SCREENS) {
  test(`${screen.name} renders a heading and does not scroll sideways at 390px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(screen.path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(
      scrollWidth,
      `${screen.name} overflows by ${scrollWidth - clientWidth}px at 390px.`,
    ).toBeLessThanOrEqual(clientWidth + 1);
  });
}

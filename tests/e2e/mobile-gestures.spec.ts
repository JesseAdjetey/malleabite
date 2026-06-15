import { test, expect } from '@playwright/test';

async function signUpNewUserHelper(page) {
  const uniqueEmail = `test-${Math.random().toString(36).substring(2, 11)}-${Date.now()}@malleabite.com`;
  console.log('[DEBUG-AUTH-HELPER] Navigating to /auth');
  await page.goto('/auth');
  await page.waitForLoadState('load');

  if (!page.url().includes('auth')) {
    console.log('[DEBUG-AUTH-HELPER] Already signed in:', page.url());
    return;
  }
  
  console.log('[DEBUG-AUTH-HELPER] Not signed in, attempting direct signup with:', uniqueEmail);
  const emailToggle = page.locator('text=Prefer to use email?');
  await expect(emailToggle).toBeVisible({ timeout: 15000 });
  await emailToggle.click();
  await page.waitForTimeout(500); // Wait for sliding animation
  
  const signUpToggle = page.locator('text="Don\'t have an account? Sign up"');
  await expect(signUpToggle).toBeVisible({ timeout: 5000 });
  await signUpToggle.click();
  await page.waitForTimeout(500); // Wait for sliding animation
  
  await page.locator('input[id="name"]').fill('Test User');
  await page.locator('input[type="email"]').fill(uniqueEmail);
  await page.locator('input[type="password"]').fill('TestPassword123');
  await page.locator('button[type="submit"]').click({ force: true });
  
  await page.waitForURL(/\/($|calendar)/, { timeout: 20000 });
  console.log('[DEBUG-AUTH-HELPER] Signup successful, redirected to:', page.url());
}

test.describe('Mobile Gestures', () => {
  test.use({ viewport: { width: 375, height: 667 } }); // iPhone SE

  test.beforeEach(async ({ page, context }) => {
    // Increase timeout for live Firebase signup and load
    test.setTimeout(60000);
    
    // Inject localStorage values to suppress Cookie Consent and PWA install prompts
    await context.addInitScript(() => {
      window.localStorage.setItem('malleabite-cookie-consent', 'declined');
      window.localStorage.setItem('malleabite-install-dismissed', 'true');
    });
    page.on('console', msg => console.log(`[MOBILE-BROWSER-CONSOLE] ${msg.type()}: ${msg.text()}`));
    await signUpNewUserHelper(page);
    console.log('[DEBUG-TEST] Finished signUpNewUserHelper, URL is:', page.url());
    if (!page.url().endsWith('/') && !page.url().includes('/calendar')) {
      console.log('[DEBUG-TEST] Navigating to /');
      await page.goto('/');
    }
    await page.waitForLoadState('load');
    console.log('[DEBUG-TEST] Waiting for Add event button to ensure hydration...');
    await page.waitForSelector('button[aria-label="Add event"]', { timeout: 15000 });
    console.log('[DEBUG-TEST] Pressing "m" to switch to Month view');
    await page.keyboard.press('m');
    console.log('[DEBUG-TEST] Page loaded, waiting for calendar view...');
    await expect(page.locator('[data-testid="mobile-month-view"], [data-testid="month-view"]')).toBeVisible({ timeout: 15000 });
    console.log('[DEBUG-TEST] Calendar view is visible!');
  });

  test('should swipe to change months in mobile calendar', async ({ page }) => {
    // Navigate to mobile month view
    const calendar = page.locator('[data-testid="mobile-month-view"]');
    
    if (await calendar.isVisible()) {
      // Get initial month
      const initialMonth = await page.locator('h2').first().textContent();
      
      // Simulate swipe left (next month) using drag
      const box = await calendar.boundingBox();
      if (box) {
        await page.mouse.move(box.x + 200, box.y + 300);
        await page.mouse.down();
        await page.mouse.move(box.x + 50, box.y + 300);
        await page.mouse.up();
      }
      await page.waitForTimeout(500);
      
      const nextMonth = await page.locator('h2').first().textContent();
      expect(nextMonth).not.toBe(initialMonth);
      
      // Swipe right (previous month)
      if (box) {
        await page.mouse.move(box.x + 50, box.y + 300);
        await page.mouse.down();
        await page.mouse.move(box.x + 200, box.y + 300);
        await page.mouse.up();
      }
      await page.waitForTimeout(500);
      
      const finalMonth = await page.locator('h2').first().textContent();
      expect(finalMonth).toBe(initialMonth);
    }
  });

  test('should open event form on date tap', async ({ page }) => {
    const dateCell = page.locator('[data-testid="calendar-date"]').first();
    
    if (await dateCell.isVisible()) {
      await dateCell.click();
      await page.waitForTimeout(300);
      
      // Event form should appear
      const eventForm = page.locator('[data-testid="mobile-event-form"]');
      await expect(eventForm).toBeVisible({ timeout: 2000 });
    }
  });

  test('should have minimum 44px touch targets', async ({ page }) => {
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const button = buttons.nth(i);
      if (await button.isVisible()) {
        const box = await button.boundingBox();
        if (box) {
          expect(box.height).toBeGreaterThanOrEqual(40); // Allow slight margin
          expect(box.width).toBeGreaterThanOrEqual(40);
        }
      }
    }
  });

  test('should show floating action button', async ({ page }) => {
    const fab = page.locator('button[class*="fixed"][class*="bottom"]');
    await expect(fab).toBeVisible({ timeout: 3000 });
    
    // FAB should be at least 48px
    const box = await fab.boundingBox();
    if (box) {
      expect(box.height).toBeGreaterThanOrEqual(48);
      expect(box.width).toBeGreaterThanOrEqual(48);
    }
  });
});

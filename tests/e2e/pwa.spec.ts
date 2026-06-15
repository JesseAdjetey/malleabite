import { test, expect } from '@playwright/test';

test.describe('PWA Features', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log(`[BROWSER-CONSOLE] ${msg.type()}: ${msg.text()}`));
    
    // Clean start: clear service worker and cache
    try {
      await page.goto('/auth');
      await page.evaluate(async () => {
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const registration of registrations) {
            await registration.unregister();
          }
          const keys = await caches.keys();
          for (const key of keys) {
            await caches.delete(key);
          }
        }
        try { sessionStorage.clear(); } catch {}
      });
    } catch (err) {}
  });
  test.afterEach(async ({ page, context }) => {
    // Make sure context is online
    await context.setOffline(false).catch(() => {});
    
    // Clean up service worker and cache
    try {
      await page.evaluate(async () => {
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const registration of registrations) {
            await registration.unregister();
          }
          const keys = await caches.keys();
          for (const key of keys) {
            await caches.delete(key);
          }
        }
        try { sessionStorage.clear(); } catch {}
      });
    } catch (err) {}
  });
  test('should register service worker', async ({ page }) => {
    await page.goto('/auth?enable-sw=true');
    
    // Wait for service worker registration
    const swRegistered = await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        try {
          // Check if registration exists or ready resolves within 5s
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) return true;
          const registration = await Promise.race([
            navigator.serviceWorker.ready,
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
          ]).catch(() => null);
          return !!registration || !!(await navigator.serviceWorker.getRegistration());
        } catch {
          return false;
        }
      }
      return false;
    });
    
    expect(swRegistered).toBe(true);
  });

  test('should have valid manifest', async ({ page }) => {
    const response = await page.goto('/manifest.json');
    expect(response?.status()).toBe(200);
    
    const manifest = await response?.json();
    expect(manifest).toBeDefined();
    expect(manifest.name).toBe('Malleabite');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons).toBeDefined();
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  test('should cache static assets', async ({ page, context }) => {
    await page.goto('/auth?enable-sw=true');
    
    // Wait for SW to activate and cache
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((resolve) => setTimeout(resolve, 5000))
        ]).catch(() => null);
      }
    });
    await page.waitForTimeout(1000);
    
    // Check if resources are cached
    const cacheNames = await page.evaluate(async () => {
      return await caches.keys();
    });
    
    expect(cacheNames.length).toBeGreaterThan(0);
    expect(cacheNames.some((name: string) => name.includes('malleabite'))).toBe(true);
  });

  test('should work offline', async ({ page, context, browserName }) => {
    // Playwright's offline mode support in WebKit and Firefox has known localhost limitations and driver bugs.
    test.skip(browserName !== 'chromium', 'Offline testing is only fully supported on Chromium in this environment');

    await page.goto('/auth?enable-sw=true');
    
    const isControlled = await page.evaluate(() => {
      return 'serviceWorker' in navigator && !!navigator.serviceWorker.controller;
    });
    
    if (!isControlled) {
      await page.evaluate(async () => {
        if ('serviceWorker' in navigator) {
          await Promise.race([
            navigator.serviceWorker.ready,
            new Promise((resolve) => setTimeout(resolve, 5000))
          ]).catch(() => null);
        }
      });
      await page.reload();
      await page.waitForLoadState('load');
    }
    
    // Go offline
    await context.setOffline(true);
    
    // Go to /auth?enable-sw=true (reloads from cache since it was loaded while online)
    await page.goto('/auth?enable-sw=true');
    
    // Should still show content (from cache)
    const body = await page.textContent('body');
    expect(body).toBeTruthy();
    expect(body!.length).toBeGreaterThan(0);
    
    // Go back online
    await context.setOffline(false);
  });

  test('should show install prompt on desktop', async ({ page, browserName }) => {
    // Skip on webkit (Safari doesn't support beforeinstallprompt)
    test.skip(browserName === 'webkit', 'Safari does not support install prompt');
    
    await page.goto('/auth?enable-sw=true');
    
    // Install prompt should appear after delay
    const installPrompt = page.locator('[data-testid="install-prompt"]');
    await expect(installPrompt).toBeVisible({ timeout: 10000 });
  });
});

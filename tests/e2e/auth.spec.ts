import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should show auth page for unauthenticated users', async ({ page }) => {
    await page.goto('/');
    
    // Wait for the redirect to auth page
    await page.waitForURL(/.*auth.*/, { timeout: 10000 }).catch(() => {});
    
    const isAuthPage = page.url().includes('auth') || 
                       await page.locator('text=/sign in|log in/i').first().isVisible();
    
    expect(isAuthPage).toBe(true);
  });

  test('should have login and signup options', async ({ page }) => {
    console.log('[DEBUG-TEST] Navigating to /auth');
    await page.goto('/auth');
    console.log('[DEBUG-TEST] Current URL:', page.url());
    
    const bodyText = await page.innerText('body');
    console.log('[DEBUG-TEST] Body snippet:', bodyText.substring(0, 300));

    // Check Google option (sr-only text)
    const hasGoogleAuth = await page.locator('text=/google/i').first().isVisible();
    
    // Reveal email options
    const emailToggle = page.locator('text=Prefer to use email?');
    await expect(emailToggle).toBeVisible({ timeout: 15000 });
    await emailToggle.click();
    
    // Wait for email input to be visible
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();
    
    const hasEmailAuth = await emailInput.isVisible();
    expect(hasGoogleAuth || hasEmailAuth).toBe(true);
  });

  test('should validate email format', async ({ page }) => {
    await page.goto('/auth');
    
    // Reveal email options
    const emailToggle = page.locator('text=Prefer to use email?');
    await expect(emailToggle).toBeVisible({ timeout: 15000 });
    await emailToggle.click();
    
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();
    await emailInput.fill('invalid-email');
    await emailInput.blur();
    
    // Trigger validation by clicking submit button
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeVisible();
    await submitButton.click();
    
    // Should show validation error
    const errorText = page.locator('text=/invalid|error|email/i').first();
    await expect(errorText).toBeVisible({ timeout: 5000 });
  });

  test('should show legal links', async ({ page }) => {
    await page.goto('/auth');
    
    // Privacy policy link
    const privacyLink = page.locator('a[href*="privacy"]');
    await expect(privacyLink).toBeVisible({ timeout: 15000 });
    
    // Terms of service link
    const termsLink = page.locator('a[href*="terms"]');
    await expect(termsLink).toBeVisible();
  });
});

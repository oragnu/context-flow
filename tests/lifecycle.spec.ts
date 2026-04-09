import { test, expect } from '@playwright/test';

test.describe('Full Card Lifecycle', () => {
  test.beforeEach(async ({ context, page }) => {
    // Inject localStorage state before the page loads
    await context.addInitScript(() => {
      const CARDS_KEY = 'cardflow_cards';
      const mockCard = {
        id: 'test-card-1',
        title: 'Integration Test Card',
        date: '2026-04-08',
        attendees: ['Alice'],
        notes: 'Some notes',
        actionItems: ['Item 1'],
        tags: [],
        cardType: 'meeting',
        status: 'inbox',
        createdAt: '2026-04-08T09:00:00Z',
      };
      window.localStorage.setItem(CARDS_KEY, JSON.stringify([mockCard]));
    });

    await page.goto('/');
  });

  test('should move a card through its full lifecycle', async ({ page }) => {
    // Mock Supabase REST calls
    await page.route('**/rest/v1/**', async (route) => {
      await route.fulfill({ 
        status: 200, 
        contentType: 'application/json', 
        body: JSON.stringify([]) 
      });
    });

    // 1. Inbox -> Focus
    await expect(page.getByText('Integration Test Card')).toBeVisible();
    await page.getByRole('button', { name: /Move to Focus/i }).click();
    await expect(page.getByText('Card moved to focus!')).toBeVisible();
    await expect(page.getByText('Integration Test Card')).not.toBeVisible();
    
    await page.getByRole('link', { name: 'Focus' }).click();
    await expect(page.getByText('Integration Test Card')).toBeVisible();

    // 2. Focus -> Completed
    await page.getByRole('button', { name: /Complete Card/i }).click();
    await expect(page.getByText('Card marked as completed!')).toBeVisible();
    await expect(page.getByText('Integration Test Card')).not.toBeVisible();

    await page.getByRole('link', { name: 'Done' }).click();
    await expect(page.getByText('Integration Test Card')).toBeVisible();

    // 3. Completed -> Undo (back to Focus)
    await page.getByRole('button', { name: /Undo/i }).click();
    await expect(page.getByText('Card moved back to focus.')).toBeVisible();
    await expect(page.getByText('Integration Test Card')).not.toBeVisible();

    await page.getByRole('link', { name: 'Focus' }).click();
    await expect(page.getByText('Integration Test Card')).toBeVisible();
  });
});

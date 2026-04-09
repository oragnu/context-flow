import { test, expect } from '@playwright/test';

test.describe('Focus Transition', () => {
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

  test('should move a card from inbox to focus', async ({ page }) => {
    // Mock all Supabase REST calls to ensure success and prevent state rollback
    await page.route('**/rest/v1/**', async (route) => {
      await route.fulfill({ 
        status: 200, 
        contentType: 'application/json', 
        body: JSON.stringify([]) 
      });
    });

    // 1. Verify card is in the inbox
    await expect(page.getByText('Integration Test Card')).toBeVisible();
    
    // 2. Click "Move to Focus"
    await page.getByRole('button', { name: /Move to Focus/i }).click();
    
    // 3. Verify toast notification (from sonner)
    await expect(page.getByText('Card moved to focus!')).toBeVisible();
    
    // 4. Verify card disappears from inbox (after animation)
    await expect(page.getByText('Integration Test Card')).not.toBeVisible();
    
    // 5. Navigate to Focus page via UI to preserve state
    await page.getByRole('link', { name: 'Focus' }).click();
    
    // 6. Verify card is visible in Focus view
    await expect(page.getByText('Integration Test Card')).toBeVisible();
  });
});

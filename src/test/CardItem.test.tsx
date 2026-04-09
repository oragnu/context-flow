import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CardItem } from '../components/CardItem';
import { Card } from '../types/cardflow';

const mockCard: Card = {
  id: '1',
  title: 'Test Card',
  date: '2026-04-08',
  attendees: ['Alice'],
  notes: 'Some notes',
  actionItems: ['Item 1'],
  tags: [],
  cardType: 'meeting',
  status: 'inbox',
  createdAt: '2026-04-08T09:00:00Z',
};

describe('CardItem', () => {
  it('should render "Move to Focus" button when status is inbox', async () => {
    vi.useFakeTimers();
    const onPrimaryAction = vi.fn();
    render(<CardItem card={mockCard} onPrimaryAction={onPrimaryAction} />);
    
    const focusButton = screen.getByText(/Move to Focus/i);
    expect(focusButton).toBeInTheDocument();
    
    fireEvent.click(focusButton);
    
    // Wait for the animation timer
    vi.advanceTimersByTime(400);
    
    expect(onPrimaryAction).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('should not render "Move to Focus" button when status is focus', () => {
    const focusCard = { ...mockCard, status: 'focus' as const };
    render(<CardItem card={focusCard} />);
    
    expect(screen.queryByText(/Move to Focus/i)).not.toBeInTheDocument();
  });
});

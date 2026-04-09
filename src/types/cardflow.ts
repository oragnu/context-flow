import { z } from 'zod';

export const cardStatusSchema = z.enum(['inbox', 'focus', 'completed']);
export type CardStatus = z.infer<typeof cardStatusSchema>;

export type TaskPriority = 'high' | 'medium' | 'low';
export type CardType = 'meeting' | 'idea' | 'follow-up' | 'other';

export interface CardTag {
  id: string;
  label: string;
  type: 'project' | 'person' | 'category';
}

export interface Card {
  id: string;
  imageUrl?: string;
  title: string;
  date: string;
  attendees: string[];
  notes: string;
  actionItems: string[];
  tags: CardTag[];
  cardType: CardType;
  status: CardStatus;
  createdAt: string;
}

export interface Task {
  id: string;
  cardId: string;
  description: string;
  priority: TaskPriority;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface DailySummary {
  date: string;
  tasksCompleted: number;
  cardsProcessed: number;
}

export const isValidTransition = (from: CardStatus, to: CardStatus): boolean => {
  if (from === to) return true;
  
  const transitions: Record<CardStatus, CardStatus[]> = {
    inbox: ['focus'],
    focus: ['inbox', 'completed'],
    completed: ['focus'],
  };
  
  return transitions[from].includes(to);
};

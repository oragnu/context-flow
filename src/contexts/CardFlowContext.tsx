import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Card, Task, CardTag, TaskPriority, CardStatus } from '@/types/cardflow';
import { loadCards, saveCards, loadTasks, saveTasks } from '@/lib/storage';

interface CardFlowState {
  cards: Card[];
  tasks: Task[];
  addCard: (card: Omit<Card, 'id' | 'createdAt' | 'status'>) => Card;
  updateCard: (id: string, updates: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  completeTask: (id: string) => void;
  updateTaskPriority: (id: string, priority: TaskPriority) => void;
  updateCardTags: (cardId: string, tags: CardTag[]) => void;
  convertActionItems: (cardId: string) => void;
  inboxCount: number;
  activeTaskCount: number;
}

const CardFlowContext = createContext<CardFlowState | null>(null);

export function CardFlowProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<Card[]>(loadCards);
  const [tasks, setTasks] = useState<Task[]>(loadTasks);

  useEffect(() => { saveCards(cards); }, [cards]);
  useEffect(() => { saveTasks(tasks); }, [tasks]);

  const addCard = useCallback((cardData: Omit<Card, 'id' | 'createdAt' | 'status'>): Card => {
    const card: Card = {
      ...cardData,
      id: crypto.randomUUID(),
      status: 'inbox',
      createdAt: new Date().toISOString(),
    };
    setCards((prev) => [card, ...prev]);
    return card;
  }, []);

  const updateCard = useCallback((id: string, updates: Partial<Card>) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  }, []);

  const deleteCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) => prev.filter((t) => t.cardId !== id));
  }, []);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const task: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [task, ...prev]);
  }, []);

  const completeTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
      )
    );
  }, []);

  const updateTaskPriority = useCallback((id: string, priority: TaskPriority) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority } : t)));
  }, []);

  const updateCardTags = useCallback((cardId: string, tags: CardTag[]) => {
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, tags } : c)));
  }, []);

  const convertActionItems = useCallback((cardId: string) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    const existingDescs = tasks.filter((t) => t.cardId === cardId).map((t) => t.description);
    const newItems = card.actionItems.filter((item) => !existingDescs.includes(item));

    const newTasks: Task[] = newItems.map((item) => ({
      id: crypto.randomUUID(),
      cardId,
      description: item,
      priority: 'medium' as TaskPriority,
      completed: false,
      createdAt: new Date().toISOString(),
    }));

    if (newTasks.length > 0) {
      setTasks((prev) => [...newTasks, ...prev]);
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, status: 'processed' as CardStatus } : c)));
    }
  }, [cards, tasks]);

  const inboxCount = cards.filter((c) => c.status === 'inbox').length;
  const activeTaskCount = tasks.filter((t) => !t.completed).length;

  return (
    <CardFlowContext.Provider
      value={{
        cards, tasks, addCard, updateCard, deleteCard,
        addTask, completeTask, updateTaskPriority, updateCardTags,
        convertActionItems, inboxCount, activeTaskCount,
      }}
    >
      {children}
    </CardFlowContext.Provider>
  );
}

export function useCardFlow() {
  const ctx = useContext(CardFlowContext);
  if (!ctx) throw new Error('useCardFlow must be used within CardFlowProvider');
  return ctx;
}

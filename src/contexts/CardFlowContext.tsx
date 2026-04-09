import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Card, Task, CardTag, TaskPriority, CardStatus } from '@/types/cardflow';
import { loadCards, saveCards, loadTasks, saveTasks } from '@/lib/storage';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
  moveToFocus: (cardId: string) => void;
  completeCard: (cardId: string) => void;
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
    
    supabase.from('cards').insert([card]).then(({ error }) => {
      if (error) {
        setCards((prev) => prev.filter(c => c.id !== card.id));
        toast.error('Failed to save card to cloud.');
      }
    });
    
    return card;
  }, []);

  const updateCard = useCallback((id: string, updates: Partial<Card>) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;
    
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    
    supabase.from('cards').update(updates).eq('id', id).then(({ error }) => {
      if (error) {
        setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...card } : c)));
        toast.error('Failed to sync changes with cloud.');
      }
    });
  }, [cards]);

  const deleteCard = useCallback((id: string) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;

    setCards((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) => prev.filter((t) => t.cardId !== id));
    
    supabase.from('cards').delete().eq('id', id).then(({ error }) => {
      if (error) {
        setCards((prev) => [card, ...prev]);
        toast.error('Failed to delete card from cloud.');
      }
    });
  }, [cards]);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const task: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [task, ...prev]);
    
    supabase.from('tasks').insert([task]).then(({ error }) => {
      if (error) {
        setTasks((prev) => prev.filter(t => t.id !== task.id));
        toast.error('Failed to save task to cloud.');
      }
    });
  }, []);

  const completeTask = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const completedAt = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: true, completedAt } : t
      )
    );
    
    supabase.from('tasks').update({ completed: true, completedAt }).eq('id', id).then(({ error }) => {
      if (error) {
        setTasks((prev) => prev.map(t => t.id === id ? task : t));
        toast.error('Failed to update task in cloud.');
      }
    });
  }, [tasks]);

  const updateTaskPriority = useCallback((id: string, priority: TaskPriority) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority } : t)));
    
    supabase.from('tasks').update({ priority }).eq('id', id).then(({ error }) => {
      if (error) {
        setTasks((prev) => prev.map(t => t.id === id ? task : t));
        toast.error('Failed to update task priority in cloud.');
      }
    });
  }, [tasks]);

  const updateCardTags = useCallback((cardId: string, tags: CardTag[]) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, tags } : c)));
    
    supabase.from('cards').update({ tags }).eq('id', cardId).then(({ error }) => {
      if (error) {
        setCards((prev) => prev.map(c => c.id === cardId ? card : c));
        toast.error('Failed to update tags in cloud.');
      }
    });
  }, [cards]);

  const moveToFocus = useCallback((cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, status: 'focus' } : c)));
    
    supabase.from('cards').update({ status: 'focus' }).eq('id', cardId).then(({ error }) => {
      if (error) {
        setCards((prev) => prev.map(c => c.id === cardId ? card : c));
        toast.error('Failed to move card to focus in cloud.');
      }
    });
  }, [cards]);

  const completeCard = useCallback((cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, status: 'completed' } : c)));
    
    supabase.from('cards').update({ status: 'completed' }).eq('id', cardId).then(({ error }) => {
      if (error) {
        setCards((prev) => prev.map(c => c.id === cardId ? card : c));
        toast.error('Failed to complete card in cloud.');
      }
    });
  }, [cards]);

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
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, status: 'completed' } : c)));
    }
  }, [cards, tasks]);

  const inboxCount = cards.filter((c) => c.status === 'inbox').length;
  const activeTaskCount = tasks.filter((t) => !t.completed).length;

  return (
    <CardFlowContext.Provider
      value={{
        cards, tasks, addCard, updateCard, deleteCard,
        addTask, completeTask, updateTaskPriority, updateCardTags,
        moveToFocus, completeCard,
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

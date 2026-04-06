import { Task, Card } from '@/types/cardflow';

interface ScoredTask extends Task {
  score: number;
}

export function prioritizeTasks(tasks: Task[], cards: Card[]): Task[] {
  const now = Date.now();

  const scored: ScoredTask[] = tasks
    .filter((t) => !t.completed)
    .map((task) => {
      let score = 0;
      const card = cards.find((c) => c.id === task.cardId);

      // Recency: newer cards score higher (max 40 points, decays over 14 days)
      const createdMs = new Date(task.createdAt).getTime();
      const ageDays = (now - createdMs) / (1000 * 60 * 60 * 24);
      score += Math.max(0, 40 - ageDays * (40 / 14));

      // Priority boost
      if (task.priority === 'high') score += 30;
      else if (task.priority === 'medium') score += 15;

      // Frequency: cards with more action items suggest importance
      if (card) {
        score += Math.min(card.actionItems.length * 3, 15);
        // People boost: more attendees = more important meeting
        score += Math.min(card.attendees.length * 2, 10);
      }

      return { ...task, score };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function getTaskBucket(task: Task, index: number, total: number): 'focus' | 'attention' | 'backlog' {
  if (task.priority === 'high' || index < Math.ceil(total * 0.3)) return 'focus';
  if (index < Math.ceil(total * 0.65)) return 'attention';
  return 'backlog';
}

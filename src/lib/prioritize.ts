import { Task, Card } from '@/types/cardflow';

export interface ScoredTask extends Task {
  score: number;
  reasons: string[];
}

export function prioritizeTasks(tasks: Task[], cards: Card[]): ScoredTask[] {
  const now = Date.now();

  const scored: ScoredTask[] = tasks
    .filter((t) => !t.completed)
    .map((task) => {
      let score = 0;
      const reasons: string[] = [];
      const card = cards.find((c) => c.id === task.cardId);

      // Recency: newer cards score higher (max 40 points, decays over 14 days)
      const createdMs = new Date(task.createdAt).getTime();
      const ageDays = (now - createdMs) / (1000 * 60 * 60 * 24);
      const recencyScore = Math.max(0, 40 - ageDays * (40 / 14));
      score += recencyScore;
      if (ageDays < 1) reasons.push('Created today');
      else if (ageDays < 3) reasons.push('Recent (< 3 days)');
      else if (ageDays >= 7) reasons.push('Aging (7+ days)');

      // Priority boost
      if (task.priority === 'high') { score += 30; reasons.push('High priority'); }
      else if (task.priority === 'medium') { score += 15; }

      // Urgency keywords
      const desc = task.description.toLowerCase();
      if (/\b(urgent|asap|immediately|critical|deadline)\b/.test(desc)) {
        score += 20;
        reasons.push('Urgent keyword detected');
      }

      if (card) {
        // Action item density
        if (card.actionItems.length >= 3) {
          score += Math.min(card.actionItems.length * 3, 15);
          reasons.push(`${card.actionItems.length} action items`);
        }

        // People boost
        if (card.attendees.length >= 2) {
          score += Math.min(card.attendees.length * 2, 10);
          reasons.push(`${card.attendees.length} attendees`);
        }

        // Frequency: how many cards mention the same people
        const relatedCards = cards.filter(
          (c) => c.id !== card.id && c.attendees.some((a) => card.attendees.includes(a))
        );
        if (relatedCards.length >= 2) {
          score += Math.min(relatedCards.length * 3, 12);
          reasons.push(`${relatedCards.length} related meetings`);
        }
      }

      if (reasons.length === 0) reasons.push('Standard priority');

      return { ...task, score, reasons };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function getTaskBucket(task: Task, index: number, total: number): 'focus' | 'attention' | 'backlog' {
  if (task.priority === 'high' || index < Math.ceil(total * 0.3)) return 'focus';
  if (index < Math.ceil(total * 0.65)) return 'attention';
  return 'backlog';
}

import { useCardFlow } from '@/contexts/CardFlowContext';
import { TaskItem } from '@/components/TaskItem';
import { CardItem } from '@/components/CardItem';
import { prioritizeTasks, getTaskBucket, ScoredTask } from '@/lib/prioritize';
import { Target, AlertCircle, Archive, Layout } from 'lucide-react';
import { toast } from 'sonner';

export default function Focus() {
  const { tasks, cards, completeTask, updateTaskPriority, completeCard } = useCardFlow();

  const activeTasks = tasks.filter((t) => !t.completed);
  const prioritized = prioritizeTasks(activeTasks, cards);
  const focusCards = cards.filter((c) => c.status === 'focus');

  const focus = prioritized.filter((t, i) => getTaskBucket(t, i, prioritized.length) === 'focus');
  const attention = prioritized.filter((t, i) => getTaskBucket(t, i, prioritized.length) === 'attention');
  const backlog = prioritized.filter((t, i) => getTaskBucket(t, i, prioritized.length) === 'backlog');

  const getCardTitle = (cardId: string) => cards.find((c) => c.id === cardId)?.title;

  const handleCompleteCard = (cardId: string) => {
    completeCard(cardId);
    toast.success('Card marked as completed!');
  };

  const renderTask = (t: ScoredTask) => (
    <TaskItem
      key={t.id}
      task={t}
      onComplete={() => completeTask(t.id)}
      onPriorityChange={(p) => updateTaskPriority(t.id, p)}
      cardTitle={getCardTitle(t.cardId)}
      reasons={t.reasons}
    />
  );

  if (prioritized.length === 0 && focusCards.length === 0) {
    return (
      <div className="container max-w-2xl py-6 pb-24 md:pb-6">
        <h2 className="mb-6 text-2xl font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>Focus</h2>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-12 text-center">
          <Target className="mb-3 h-12 w-12 text-primary/60" />
          <p className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>All clear</p>
          <p className="mt-1 text-sm text-muted-foreground">No active tasks or focused cards. Extract tasks from your inbox cards or move a card to focus.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-6 pb-24 md:pb-6 space-y-8">
      <h2 className="text-2xl font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>Focus</h2>

      {focusCards.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Layout className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Focused Cards</h3>
          </div>
          <div className="space-y-4">
            {focusCards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                showActions={true}
                onPrimaryAction={() => handleCompleteCard(card.id)} // Reusing the button for completion
              />
            ))}
          </div>
        </section>
      )}

      {focus.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Today's Focus Tasks</h3>
          </div>
          <div className="space-y-2">{focus.map(renderTask)}</div>
        </section>
      )}

      {attention.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-600">Needs Attention</h3>
          </div>
          <div className="space-y-2">{attention.map(renderTask)}</div>
        </section>
      )}

      {backlog.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-2">
            <Archive className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Backlog</h3>
          </div>
          <div className="space-y-2">{backlog.map(renderTask)}</div>
        </section>
      )}
    </div>
  );
}

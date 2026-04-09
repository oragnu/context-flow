import { useCardFlow } from '@/contexts/CardFlowContext';
import { CardItem } from '@/components/CardItem';
import { CheckCircle2, Calendar, TrendingUp, Layout } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';

export default function Completed() {
  const { tasks, cards, updateCard } = useCardFlow();

  const completedTasks = tasks.filter((t) => t.completed);
  const completedCards = cards.filter((c) => c.status === 'completed');

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayCompleted = completedTasks.filter(
      (t) => t.completedAt && t.completedAt.startsWith(today)
    );
    const thisWeek = completedTasks.filter((t) => {
      if (!t.completedAt) return false;
      const d = new Date(t.completedAt);
      const now = new Date();
      const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    });
    return { 
      today: todayCompleted.length + completedCards.filter(c => c.createdAt.startsWith(today)).length, // Simple proxy for today
      week: thisWeek.length + completedCards.length, // Rough approximation
      total: completedTasks.length + completedCards.length 
    };
  }, [completedTasks, completedCards]);

  const handleUndo = (cardId: string) => {
    updateCard(cardId, { status: 'focus' });
    toast.success('Card moved back to focus.');
  };

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, typeof completedTasks> = {};
    completedTasks
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
      .forEach((t) => {
        const day = t.completedAt?.split('T')[0] || 'Unknown';
        if (!groups[day]) groups[day] = [];
        groups[day].push(t);
      });
    return groups;
  }, [completedTasks]);

  const getCardTitle = (cardId: string) => cards.find((c) => c.id === cardId)?.title;

  return (
    <div className="container max-w-2xl py-6 pb-24 md:pb-6 space-y-8">
      <h2 className="text-2xl font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
        Completed
      </h2>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-card p-4 text-center card-shadow paper-texture">
          <p className="text-2xl font-bold text-primary">{stats.today}</p>
          <p className="text-xs text-muted-foreground">Today</p>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center card-shadow paper-texture">
          <p className="text-2xl font-bold text-foreground">{stats.week}</p>
          <p className="text-xs text-muted-foreground">This Week</p>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center card-shadow paper-texture">
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          <p className="text-xs text-muted-foreground">All Time</p>
        </div>
      </div>

      {completedCards.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Layout className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Completed Cards</h3>
          </div>
          <div className="space-y-4">
            {completedCards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                showActions={true}
                onPrimaryAction={() => handleUndo(card.id)} // Reusing the button for undo
              />
            ))}
          </div>
        </section>
      )}

      {completedTasks.length === 0 && completedCards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-12 text-center">
          <CheckCircle2 className="mb-3 h-12 w-12 text-muted-foreground/40" />
          <p className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
            Nothing completed yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete tasks or cards from your Focus view to see them here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Completed Tasks</h3>
          </div>
          {Object.entries(grouped).map(([date, dateTasks]) => (
            <section key={date}>
              <div className="mb-2 flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {new Date(date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  })}
                </h3>
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                  {dateTasks.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {dateTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 rounded-lg border bg-card/60 p-3 animate-fade-in-up"
                  >
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-success" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-muted-foreground line-through">{t.description}</p>
                      {getCardTitle(t.cardId) && (
                        <p className="text-xs text-muted-foreground/60 truncate">from: {getCardTitle(t.cardId)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

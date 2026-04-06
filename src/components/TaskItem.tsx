import { Task } from '@/types/cardflow';
import { Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface TaskItemProps {
  task: Task;
  onComplete: () => void;
  onPriorityChange?: (priority: 'high' | 'medium' | 'low') => void;
  cardTitle?: string;
}

const priorityStyles = {
  high: 'border-l-primary bg-primary/5',
  medium: 'border-l-amber-500 bg-amber-500/5',
  low: 'border-l-border bg-card',
};

const priorityLabels = {
  high: 'High',
  medium: 'Med',
  low: 'Low',
};

export function TaskItem({ task, onComplete, onPriorityChange, cardTitle }: TaskItemProps) {
  const [sliding, setSliding] = useState(false);

  const handleComplete = () => {
    setSliding(true);
    setTimeout(onComplete, 400);
  };

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border border-l-4 p-3 transition-all animate-fade-in-up',
        priorityStyles[task.priority],
        sliding && 'animate-slide-out'
      )}
    >
      <button
        onClick={handleComplete}
        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/30 transition-colors hover:border-primary hover:bg-primary/10"
      >
        <Check className="h-3 w-3 text-transparent hover:text-primary" />
      </button>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{task.description}</p>
        {cardTitle && (
          <p className="mt-0.5 text-xs text-muted-foreground truncate">from: {cardTitle}</p>
        )}
      </div>

      {onPriorityChange && (
        <div className="relative group">
          <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px] uppercase tracking-wider text-muted-foreground">
            {priorityLabels[task.priority]}
            <ChevronDown className="ml-0.5 h-3 w-3" />
          </Button>
          <div className="absolute right-0 top-full z-10 hidden group-hover:flex flex-col rounded-lg border bg-popover p-1 card-shadow">
            {(['high', 'medium', 'low'] as const).map((p) => (
              <button
                key={p}
                onClick={() => onPriorityChange(p)}
                className="rounded px-3 py-1 text-left text-xs hover:bg-secondary capitalize"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

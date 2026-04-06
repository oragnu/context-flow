import { Task } from '@/types/cardflow';
import { Check, ChevronDown, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface TaskItemProps {
  task: Task;
  onComplete: () => void;
  onPriorityChange?: (priority: 'high' | 'medium' | 'low') => void;
  cardTitle?: string;
  reasons?: string[];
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

export function TaskItem({ task, onComplete, onPriorityChange, cardTitle, reasons }: TaskItemProps) {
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
        <div className="mt-0.5 flex items-center gap-2">
          {cardTitle && (
            <span className="text-xs text-muted-foreground truncate">from: {cardTitle}</span>
          )}
          {reasons && reasons.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground/70 cursor-help">
                  <Info className="h-3 w-3" />
                  {reasons[0]}
                  {reasons.length > 1 && ` +${reasons.length - 1}`}
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[200px]">
                <p className="text-xs font-medium mb-1">Why this priority:</p>
                <ul className="text-xs space-y-0.5">
                  {reasons.map((r, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-primary flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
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

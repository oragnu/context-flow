import { Card } from '@/types/cardflow';
import { TagBadge } from './TagBadge';
import { Button } from '@/components/ui/button';
import { Calendar, Users, ArrowRight, FileText, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface CardItemProps {
  card: Card;
  onConvertTasks?: () => void;
  onPrimaryAction?: () => void;
  onView?: () => void;
  className?: string;
  showActions?: boolean;
}

export function CardItem({ card, onConvertTasks, onPrimaryAction, onView, className, showActions = true }: CardItemProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleFocus = () => {
    if (!onPrimaryAction) return;
    setIsExiting(true);
    setTimeout(() => {
      onPrimaryAction();
    }, 400); // Match animation duration
  };

  return (
    <div
      className={cn(
        'rounded-lg border bg-card p-4 card-shadow paper-texture transition-all hover:card-shadow-hover animate-fade-in-up',
        isExiting && 'animate-slide-out pointer-events-none',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-card-foreground truncate" style={{ fontFamily: 'Georgia, serif' }}>
            {card.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {card.date && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {card.date}
              </span>
            )}
            {card.attendees.length > 0 && (
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {card.attendees.join(', ')}
              </span>
            )}
          </div>
        </div>
        {card.imageUrl && (
          <div className="h-12 w-16 flex-shrink-0 overflow-hidden rounded border bg-muted">
            <img src={card.imageUrl} alt="" className="h-full w-full object-cover" />
          </div>
        )}
      </div>

      {card.notes && (
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{card.notes}</p>
      )}

      {card.actionItems.length > 0 && (
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <FileText className="h-3 w-3" />
          <span>{card.actionItems.length} action item{card.actionItems.length > 1 ? 's' : ''}</span>
        </div>
      )}

      {card.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {card.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}

      {showActions && (
        <div className="mt-3 flex items-center gap-2">
          {card.status === 'inbox' && (
            <Button size="sm" onClick={handleFocus} className="h-7 text-xs gap-1 bg-primary hover:bg-primary/90">
              <ArrowRight className="h-3 w-3" />
              Move to Focus
            </Button>
          )}
          {card.status === 'focus' && (
            <Button size="sm" onClick={handleFocus} className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700">
              <Check className="h-3 w-3" />
              Complete Card
            </Button>
          )}
          {card.status === 'completed' && (
            <Button size="sm" variant="outline" onClick={handleFocus} className="h-7 text-xs gap-1">
              <ArrowRight className="h-3 w-3 rotate-180" />
              Undo
            </Button>
          )}
          {card.actionItems.length > 0 && card.status === 'inbox' && (
            <Button size="sm" variant="outline" onClick={onConvertTasks} className="h-7 text-xs gap-1">
              <FileText className="h-3 w-3" />
              Extract Tasks
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onView} className="h-7 text-xs text-muted-foreground">
            View
          </Button>
        </div>
      )}
    </div>
  );
}

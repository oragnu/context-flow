import { cn } from '@/lib/utils';
import { CardTag } from '@/types/cardflow';
import { X } from 'lucide-react';

interface TagBadgeProps {
  tag: CardTag;
  onRemove?: () => void;
  className?: string;
}

const typeColors: Record<string, string> = {
  project: 'bg-primary/15 text-primary border-primary/20',
  person: 'bg-success/15 text-success border-success/20',
  category: 'bg-secondary text-secondary-foreground border-border',
};

export function TagBadge({ tag, onRemove, className }: TagBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
        typeColors[tag.type] || typeColors.category,
        className
      )}
    >
      {tag.label}
      {onRemove && (
        <button onClick={onRemove} className="ml-0.5 rounded-full p-0.5 hover:bg-foreground/10">
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

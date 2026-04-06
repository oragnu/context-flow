import { useState } from 'react';
import { Card, CardTag } from '@/types/cardflow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Check, X, Plus, Trash2 } from 'lucide-react';

interface CardReviewProps {
  imageUrl?: string;
  initialData: Partial<Card>;
  onSave: (data: Omit<Card, 'id' | 'createdAt' | 'status'>) => void;
  onDiscard: () => void;
}

export function CardReview({ imageUrl, initialData, onSave, onDiscard }: CardReviewProps) {
  const [title, setTitle] = useState(initialData.title || '');
  const [date, setDate] = useState(initialData.date || new Date().toISOString().split('T')[0]);
  const [attendees, setAttendees] = useState(initialData.attendees?.join(', ') || '');
  const [notes, setNotes] = useState(initialData.notes || '');
  const [actionItems, setActionItems] = useState<string[]>(initialData.actionItems || ['']);
  const [tags] = useState<CardTag[]>(initialData.tags || []);

  const addActionItem = () => setActionItems([...actionItems, '']);
  const updateActionItem = (i: number, val: string) => {
    const copy = [...actionItems];
    copy[i] = val;
    setActionItems(copy);
  };
  const removeActionItem = (i: number) => setActionItems(actionItems.filter((_, idx) => idx !== i));

  const handleSave = () => {
    onSave({
      title: title || 'Untitled Card',
      date,
      attendees: attendees.split(',').map((s) => s.trim()).filter(Boolean),
      notes,
      actionItems: actionItems.filter(Boolean),
      tags,
      cardType: initialData.cardType || 'meeting',
      imageUrl,
    });
  };

  return (
    <div className="rounded-xl border bg-card p-5 card-shadow paper-texture animate-fade-in-up">
      <div className="flex items-start gap-4">
        {imageUrl && (
          <div className="hidden sm:block h-32 w-44 flex-shrink-0 overflow-hidden rounded-lg border">
            <img src={imageUrl} alt="Card" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="flex-1 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Meeting title..."
              className="mt-1 bg-background"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 bg-background"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Attendees</label>
              <Input
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                placeholder="Names, comma-separated"
                className="mt-1 bg-background"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Meeting notes..."
              className="mt-1 min-h-[60px] bg-background"
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Action Items</label>
          <Button variant="ghost" size="sm" onClick={addActionItem} className="h-6 text-xs gap-1">
            <Plus className="h-3 w-3" /> Add
          </Button>
        </div>
        <div className="mt-1 space-y-1.5">
          {actionItems.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
              <Input
                value={item}
                onChange={(e) => updateActionItem(i, e.target.value)}
                placeholder="Action item..."
                className="h-8 bg-background text-sm"
              />
              <button onClick={() => removeActionItem(i)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 border-t pt-4">
        <Button variant="ghost" onClick={onDiscard} className="gap-1">
          <X className="h-4 w-4" /> Discard
        </Button>
        <Button onClick={handleSave} className="gap-1">
          <Check className="h-4 w-4" /> Save to Inbox
        </Button>
      </div>
    </div>
  );
}

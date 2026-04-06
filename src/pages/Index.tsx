import { useCardFlow } from '@/contexts/CardFlowContext';
import { CardItem } from '@/components/CardItem';
import { Inbox as InboxIcon, PartyPopper } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/types/cardflow';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TagBadge } from '@/components/TagBadge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function InboxPage() {
  const { cards, convertActionItems } = useCardFlow();
  const [viewCard, setViewCard] = useState<Card | null>(null);
  const navigate = useNavigate();

  const inboxCards = cards.filter((c) => c.status === 'inbox');
  const processedCards = cards.filter((c) => c.status === 'processed');

  return (
    <div className="container max-w-2xl py-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
          Inbox
        </h2>
        <span className="text-sm text-muted-foreground">
          {inboxCards.length} card{inboxCards.length !== 1 ? 's' : ''} to process
        </span>
      </div>

      {inboxCards.length === 0 && processedCards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-12 text-center">
          <PartyPopper className="mb-3 h-12 w-12 text-primary/60" />
          <p className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
            Inbox Zero!
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            No cards to process. Capture a new card to get started.
          </p>
          <Button className="mt-4" onClick={() => navigate('/capture')}>
            Capture a Card
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {inboxCards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onConvertTasks={() => convertActionItems(card.id)}
              onView={() => setViewCard(card)}
            />
          ))}

          {processedCards.length > 0 && inboxCards.length > 0 && (
            <div className="flex items-center gap-2 pt-4">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">Processed</span>
              <div className="h-px flex-1 bg-border" />
            </div>
          )}

          {processedCards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onView={() => setViewCard(card)}
              showActions={false}
              className="opacity-70"
            />
          ))}
        </div>
      )}

      <Dialog open={!!viewCard} onOpenChange={() => setViewCard(null)}>
        <DialogContent className="max-w-lg paper-texture">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'Georgia, serif' }}>{viewCard?.title}</DialogTitle>
          </DialogHeader>
          {viewCard && (
            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">{viewCard.date}</p>
              {viewCard.attendees.length > 0 && (
                <p><span className="font-medium">Attendees:</span> {viewCard.attendees.join(', ')}</p>
              )}
              {viewCard.notes && <p>{viewCard.notes}</p>}
              {viewCard.actionItems.length > 0 && (
                <div>
                  <p className="font-medium mb-1">Action Items:</p>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {viewCard.actionItems.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              )}
              {viewCard.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {viewCard.tags.map((tag) => <TagBadge key={tag.id} tag={tag} />)}
                </div>
              )}
              {viewCard.imageUrl && (
                <img src={viewCard.imageUrl} alt="Card" className="rounded-lg border w-full" />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

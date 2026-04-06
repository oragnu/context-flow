import { useState } from 'react';
import { PhotoUpload } from '@/components/PhotoUpload';
import { CardReview } from '@/components/CardReview';
import { useCardFlow } from '@/contexts/CardFlowContext';
import { Card } from '@/types/cardflow';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

type CaptureStep = 'upload' | 'processing' | 'review';

export default function Capture() {
  const [step, setStep] = useState<CaptureStep>('upload');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [extractedData, setExtractedData] = useState<Partial<Card>>({});
  const { addCard } = useCardFlow();
  const navigate = useNavigate();

  const handlePhotoSelected = async (base64: string) => {
    setImageUrl(base64);
    setStep('processing');

    try {
      // Try calling the edge function for OCR
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      if (supabaseUrl && supabaseKey) {
        const response = await fetch(`${supabaseUrl}/functions/v1/extract-card`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({ image: base64 }),
        });

        if (response.ok) {
          const data = await response.json();
          setExtractedData(data);
          setStep('review');
          return;
        }

        if (response.status === 429) {
          toast.error('Rate limit exceeded. Please try again shortly.');
        } else if (response.status === 402) {
          toast.error('AI credits exhausted. Please add funds in Settings > Workspace > Usage.');
        }
      }

      // Fallback: go straight to manual review
      setExtractedData({
        title: '',
        date: new Date().toISOString().split('T')[0],
        attendees: [],
        notes: '',
        actionItems: [],
        tags: [],
        cardType: 'meeting',
      });
      setStep('review');
    } catch {
      // Fallback to manual entry
      setExtractedData({
        title: '',
        date: new Date().toISOString().split('T')[0],
        attendees: [],
        notes: '',
        actionItems: [],
        tags: [],
        cardType: 'meeting',
      });
      setStep('review');
    }
  };

  const handleSave = (data: Omit<Card, 'id' | 'createdAt' | 'status'>) => {
    addCard(data);
    toast.success('Card saved to inbox!');
    setStep('upload');
    setImageUrl(undefined);
    setExtractedData({});
    navigate('/');
  };

  const handleDiscard = () => {
    setStep('upload');
    setImageUrl(undefined);
    setExtractedData({});
  };

  return (
    <div className="container max-w-2xl py-6 pb-24 md:pb-6">
      <h2 className="mb-6 text-2xl font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
        Capture a Card
      </h2>

      {step === 'upload' || step === 'processing' ? (
        <PhotoUpload onPhotoSelected={handlePhotoSelected} isProcessing={step === 'processing'} />
      ) : (
        <CardReview
          imageUrl={imageUrl}
          initialData={extractedData}
          onSave={handleSave}
          onDiscard={handleDiscard}
        />
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Tip: Hold the card flat and photograph in good lighting for best results.
      </p>
    </div>
  );
}

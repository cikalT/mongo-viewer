import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useInsertDocument } from '@/hooks/useDocuments';
import { useUIStore } from '@/stores/ui-store';

interface InsertDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InsertDocumentDialog({ open, onOpenChange }: InsertDocumentDialogProps) {
  const [documentJson, setDocumentJson] = useState('{\n  \n}');
  const [error, setError] = useState<string | null>(null);
  const { selectedDatabase, selectedCollection } = useUIStore();
  const insertMutation = useInsertDocument();

  const handleInsert = async () => {
    if (!selectedDatabase || !selectedCollection) return;

    try {
      setError(null);
      const doc = JSON.parse(documentJson);

      await insertMutation.mutateAsync({
        database: selectedDatabase,
        collection: selectedCollection,
        document: doc,
      });

      setDocumentJson('{\n  \n}');
      onOpenChange(false);
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON: ' + err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to insert document');
      }
    }
  };

  const handleClose = () => {
    setError(null);
    setDocumentJson('{\n  \n}');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Insert Document</DialogTitle>
          <DialogDescription>
            Add a new document to {selectedDatabase}.{selectedCollection}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Textarea
            value={documentJson}
            onChange={(e) => setDocumentJson(e.target.value)}
            placeholder="Enter JSON document..."
            className="font-mono min-h-[300px]"
          />
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleInsert} disabled={insertMutation.isPending}>
            {insertMutation.isPending ? 'Inserting...' : 'Insert'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

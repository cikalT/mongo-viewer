import { useState, useEffect } from 'react';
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
import { useUpdateDocument } from '@/hooks/useDocuments';
import { useUIStore } from '@/stores/ui-store';

interface EditDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Record<string, unknown> | null;
}

export function EditDocumentDialog({ open, onOpenChange, document }: EditDocumentDialogProps) {
  const [documentJson, setDocumentJson] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { selectedDatabase, selectedCollection } = useUIStore();
  const updateMutation = useUpdateDocument();

  useEffect(() => {
    if (document) {
      setDocumentJson(JSON.stringify(document, null, 2));
    }
  }, [document]);

  const handleUpdate = async () => {
    if (!selectedDatabase || !selectedCollection || !document) return;

    try {
      setError(null);
      const updatedDoc = JSON.parse(documentJson);
      const documentId = document._id;

      if (!documentId) {
        setError('Document must have an _id field');
        return;
      }

      await updateMutation.mutateAsync({
        database: selectedDatabase,
        collection: selectedCollection,
        filter: { _id: documentId },
        update: updatedDoc,
      });

      onOpenChange(false);
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON: ' + err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to update document');
      }
    }
  };

  const handleClose = () => {
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Document</DialogTitle>
          <DialogDescription>
            Modify the document in {selectedDatabase}.{selectedCollection}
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
          <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Updating...' : 'Update'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

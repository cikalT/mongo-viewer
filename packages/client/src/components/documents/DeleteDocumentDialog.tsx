import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDeleteDocument } from '@/hooks/useDocuments';
import { useUIStore } from '@/stores/ui-store';

interface DeleteDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Record<string, unknown> | null;
}

export function DeleteDocumentDialog({ open, onOpenChange, document }: DeleteDocumentDialogProps) {
  const { selectedDatabase, selectedCollection } = useUIStore();
  const deleteMutation = useDeleteDocument();

  const handleDelete = async () => {
    if (!selectedDatabase || !selectedCollection || !document) return;

    const documentId = document._id;
    if (!documentId) return;

    try {
      await deleteMutation.mutateAsync({
        database: selectedDatabase,
        collection: selectedCollection,
        filter: { _id: documentId },
      });
      onOpenChange(false);
    } catch (err) {
      console.error('Failed to delete document:', err);
    }
  };

  const getDocumentPreview = () => {
    if (!document) return '';
    const id = document._id;
    if (typeof id === 'object' && id !== null && '$oid' in id) {
      return (id as { $oid: string }).$oid;
    }
    return String(id);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Document</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this document?
            <br />
            <span className="font-mono text-xs mt-2 block">
              _id: {getDocumentPreview()}
            </span>
            <br />
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

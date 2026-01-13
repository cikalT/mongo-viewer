import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { collectionApi } from '@/api/client';

interface DropCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  database: string;
  collection: string;
  onSuccess?: () => void;
}

export function DropCollectionDialog({
  open,
  onOpenChange,
  database,
  collection,
  onSuccess,
}: DropCollectionDialogProps) {
  const [confirmName, setConfirmName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleDrop = async () => {
    if (confirmName !== collection) return;

    try {
      setIsLoading(true);
      await collectionApi.drop(database, collection);
      setConfirmName('');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error('Failed to drop collection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setConfirmName('');
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Drop Collection</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            collection <strong>{collection}</strong> and all its documents.
            <br />
            <br />
            Type <strong>{collection}</strong> to confirm:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Input
          value={confirmName}
          onChange={(e) => setConfirmName(e.target.value)}
          placeholder="Enter collection name"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDrop}
            disabled={confirmName !== collection || isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? 'Dropping...' : 'Drop Collection'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

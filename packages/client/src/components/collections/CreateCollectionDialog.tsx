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
import { Input } from '@/components/ui/input';
import { collectionApi } from '@/api/client';

interface CreateCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  database: string;
  onSuccess?: () => void;
}

export function CreateCollectionDialog({
  open,
  onOpenChange,
  database,
  onSuccess,
}: CreateCollectionDialogProps) {
  const [name, setName] = useState('');
  const [capped, setCapped] = useState(false);
  const [maxSize, setMaxSize] = useState('');
  const [maxDocs, setMaxDocs] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Collection name is required');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const options: Record<string, any> = {};
      if (capped) {
        options.capped = true;
        if (maxSize.trim()) {
          options.size = parseInt(maxSize.trim());
        }
        if (maxDocs.trim()) {
          options.max = parseInt(maxDocs.trim());
        }
      }

      await collectionApi.create(
        database,
        name.trim(),
        Object.keys(options).length > 0 ? options : undefined
      );

      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create collection');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setCapped(false);
    setMaxSize('');
    setMaxDocs('');
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Collection</DialogTitle>
          <DialogDescription>
            Create a new collection in {database}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Collection Name
            </label>
            <Input
              placeholder="Enter collection name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="capped"
              checked={capped}
              onChange={(e) => setCapped(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="capped" className="text-sm">
              Capped Collection
            </label>
          </div>

          {capped && (
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Max Size (bytes)
                </label>
                <Input
                  type="number"
                  placeholder="Size in bytes"
                  value={maxSize}
                  onChange={(e) => setMaxSize(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Max Documents
                </label>
                <Input
                  type="number"
                  placeholder="Max documents"
                  value={maxDocs}
                  onChange={(e) => setMaxDocs(e.target.value)}
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

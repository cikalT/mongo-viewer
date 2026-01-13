import { useState } from 'react';
import { Plus, Trash2, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import { useIndexes, useDropIndex } from '@/hooks/useIndexes';
import { useUIStore } from '@/stores/ui-store';
import { CreateIndexDialog } from './CreateIndexDialog';

interface IndexInfo {
  name: string;
  key: Record<string, number | string>;
  unique?: boolean;
  sparse?: boolean;
  expireAfterSeconds?: number;
  v?: number;
}

export function IndexesPanel() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [indexToDelete, setIndexToDelete] = useState<string | null>(null);
  const { selectedDatabase, selectedCollection } = useUIStore();
  const { data, isLoading, refetch } = useIndexes(selectedDatabase, selectedCollection);
  const dropIndexMutation = useDropIndex();

  const indexes: IndexInfo[] = data?.indexes || [];

  const handleDropIndex = async () => {
    if (!selectedDatabase || !selectedCollection || !indexToDelete) return;

    try {
      await dropIndexMutation.mutateAsync({
        database: selectedDatabase,
        collection: selectedCollection,
        indexName: indexToDelete,
      });
      setIndexToDelete(null);
    } catch (error) {
      console.error('Failed to drop index:', error);
    }
  };

  const formatIndexKey = (key: Record<string, number | string>) => {
    return Object.entries(key)
      .map(([field, direction]) => `${field}: ${direction}`)
      .join(', ');
  };

  if (!selectedDatabase || !selectedCollection) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Select a collection to view indexes
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-medium">Indexes</h3>
        <Button size="sm" onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Create Index
        </Button>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center p-8 text-muted-foreground">
            Loading indexes...
          </div>
        ) : indexes.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-muted-foreground">
            No indexes found
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {indexes.map((index) => (
              <div
                key={index.name}
                className="flex items-start justify-between p-3 rounded-lg border bg-card"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{index.name}</span>
                    {index.unique && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        Unique
                      </span>
                    )}
                    {index.sparse && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500">
                        Sparse
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground font-mono">
                    {formatIndexKey(index.key)}
                  </div>
                  {index.expireAfterSeconds !== undefined && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      TTL: {index.expireAfterSeconds}s
                    </div>
                  )}
                </div>
                {index.name !== '_id_' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setIndexToDelete(index.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <CreateIndexDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => refetch()}
      />

      <AlertDialog open={!!indexToDelete} onOpenChange={() => setIndexToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Drop Index</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to drop the index "{indexToDelete}"?
              <br />
              This action cannot be undone and may affect query performance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDropIndex}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {dropIndexMutation.isPending ? 'Dropping...' : 'Drop Index'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
import { useCreateIndex } from '@/hooks/useIndexes';
import { useUIStore } from '@/stores/ui-store';

interface CreateIndexDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface IndexField {
  field: string;
  direction: 1 | -1 | 'text';
}

export function CreateIndexDialog({ open, onOpenChange, onSuccess }: CreateIndexDialogProps) {
  const [fields, setFields] = useState<IndexField[]>([{ field: '', direction: 1 }]);
  const [indexName, setIndexName] = useState('');
  const [unique, setUnique] = useState(false);
  const [sparse, setSparse] = useState(false);
  const [ttl, setTtl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { selectedDatabase, selectedCollection } = useUIStore();
  const createIndexMutation = useCreateIndex();

  const handleAddField = () => {
    setFields([...fields, { field: '', direction: 1 }]);
  };

  const handleRemoveField = (index: number) => {
    if (fields.length > 1) {
      setFields(fields.filter((_, i) => i !== index));
    }
  };

  const handleFieldChange = (index: number, field: string) => {
    const newFields = [...fields];
    newFields[index].field = field;
    setFields(newFields);
  };

  const handleDirectionChange = (index: number, direction: 1 | -1 | 'text') => {
    const newFields = [...fields];
    newFields[index].direction = direction;
    setFields(newFields);
  };

  const handleCreate = async () => {
    if (!selectedDatabase || !selectedCollection) return;

    const validFields = fields.filter((f) => f.field.trim());
    if (validFields.length === 0) {
      setError('At least one field is required');
      return;
    }

    try {
      setError(null);

      const keys: Record<string, number | string> = {};
      validFields.forEach((f) => {
        keys[f.field.trim()] = f.direction;
      });

      const options: {
        name?: string;
        unique?: boolean;
        sparse?: boolean;
        expireAfterSeconds?: number;
      } = {};

      if (indexName.trim()) {
        options.name = indexName.trim();
      }
      if (unique) {
        options.unique = true;
      }
      if (sparse) {
        options.sparse = true;
      }
      if (ttl.trim()) {
        const ttlSeconds = parseInt(ttl.trim());
        if (!isNaN(ttlSeconds) && ttlSeconds > 0) {
          options.expireAfterSeconds = ttlSeconds;
        }
      }

      await createIndexMutation.mutateAsync({
        database: selectedDatabase,
        collection: selectedCollection,
        keys,
        options: Object.keys(options).length > 0 ? options : undefined,
      });

      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create index');
      }
    }
  };

  const resetForm = () => {
    setFields([{ field: '', direction: 1 }]);
    setIndexName('');
    setUnique(false);
    setSparse(false);
    setTtl('');
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Index</DialogTitle>
          <DialogDescription>
            Create a new index on {selectedDatabase}.{selectedCollection}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Index Fields</label>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    placeholder="Field name"
                    value={field.field}
                    onChange={(e) => handleFieldChange(index, e.target.value)}
                    className="flex-1"
                  />
                  <select
                    value={field.direction}
                    onChange={(e) =>
                      handleDirectionChange(
                        index,
                        e.target.value === 'text'
                          ? 'text'
                          : (parseInt(e.target.value) as 1 | -1)
                      )
                    }
                    className="h-10 px-3 rounded-md border bg-background text-sm"
                  >
                    <option value={1}>Ascending (1)</option>
                    <option value={-1}>Descending (-1)</option>
                    <option value="text">Text</option>
                  </select>
                  {fields.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveField(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddField}
              className="mt-2"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Field
            </Button>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Index Name (optional)
            </label>
            <Input
              placeholder="Auto-generated if empty"
              value={indexName}
              onChange={(e) => setIndexName(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={unique}
                onChange={(e) => setUnique(e.target.checked)}
                className="rounded"
              />
              Unique
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={sparse}
                onChange={(e) => setSparse(e.target.checked)}
                className="rounded"
              />
              Sparse
            </label>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              TTL (seconds, optional)
            </label>
            <Input
              type="number"
              placeholder="Expire after seconds"
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={createIndexMutation.isPending}>
            {createIndexMutation.isPending ? 'Creating...' : 'Create Index'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

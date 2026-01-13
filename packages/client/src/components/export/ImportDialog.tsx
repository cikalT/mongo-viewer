import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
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
import { exportApi } from '@/api/client';
import { useUIStore } from '@/stores/ui-store';
import { useQueryClient } from '@tanstack/react-query';

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ insertedCount: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { selectedDatabase, selectedCollection } = useUIStore();
  const queryClient = useQueryClient();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setContent(text);

      // Auto-detect format from file extension
      if (file.name.endsWith('.csv')) {
        setFormat('csv');
      } else if (file.name.endsWith('.json')) {
        setFormat('json');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!selectedDatabase || !selectedCollection || !content.trim()) return;

    try {
      setIsLoading(true);
      setError(null);
      setResult(null);

      const response = await exportApi.import(
        selectedDatabase,
        selectedCollection,
        content,
        format
      );

      setResult(response.data);
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to import');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setError(null);
    setResult(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import Documents</DialogTitle>
          <DialogDescription>
            Import documents into {selectedDatabase}.{selectedCollection}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Format</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="format"
                  checked={format === 'json'}
                  onChange={() => setFormat('json')}
                />
                <span className="text-sm">JSON</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="format"
                  checked={format === 'csv'}
                  onChange={() => setFormat('csv')}
                />
                <span className="text-sm">CSV</span>
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Data</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-1" />
                Choose File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                format === 'json'
                  ? '[\n  { "name": "Document 1" },\n  { "name": "Document 2" }\n]'
                  : 'name,email,age\nJohn,john@example.com,30\nJane,jane@example.com,25'
              }
              className="font-mono min-h-[250px]"
            />
          </div>

          {error && (
            <div className="text-sm text-destructive p-3 bg-destructive/10 rounded-lg">
              {error}
            </div>
          )}

          {result && (
            <div className="text-sm text-green-600 p-3 bg-green-500/10 rounded-lg">
              Successfully imported {result.insertedCount} documents
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {result ? 'Close' : 'Cancel'}
          </Button>
          {!result && (
            <Button onClick={handleImport} disabled={isLoading || !content.trim()}>
              <Upload className="h-4 w-4 mr-1" />
              {isLoading ? 'Importing...' : 'Import'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

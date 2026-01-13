import { useState } from 'react';
import { Play, RotateCcw, ChevronDown, ChevronUp, Plus, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQueryStore } from '@/stores/query-store';

interface QueryBarProps {
  onExecute: () => void;
  onInsert?: () => void;
  onExport?: () => void;
  onImport?: () => void;
  isLoading?: boolean;
  totalCount?: number;
}

export function QueryBar({ onExecute, onInsert, onExport, onImport, isLoading, totalCount }: QueryBarProps) {
  const [showOptions, setShowOptions] = useState(false);
  const {
    filter,
    sort,
    projection,
    skip,
    limit,
    setFilter,
    setSort,
    setProjection,
    setSkip,
    setLimit,
    reset,
  } = useQueryStore();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      onExecute();
    }
  };

  return (
    <div className="border-b bg-card p-3 space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            placeholder='{ "status": "active" }'
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={handleKeyDown}
            className="font-mono text-sm"
          />
        </div>
        <Button onClick={onExecute} disabled={isLoading}>
          <Play className="h-4 w-4 mr-2" />
          Find
        </Button>
        <Button variant="outline" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowOptions(!showOptions)}
        >
          Options
          {showOptions ? (
            <ChevronUp className="h-4 w-4 ml-1" />
          ) : (
            <ChevronDown className="h-4 w-4 ml-1" />
          )}
        </Button>
        {onInsert && (
          <Button onClick={onInsert} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Insert
          </Button>
        )}
        {onImport && (
          <Button onClick={onImport} variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-1" />
            Import
          </Button>
        )}
        {onExport && (
          <Button onClick={onExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        )}
      </div>

      {showOptions && (
        <div className="grid grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Projection
            </label>
            <Input
              placeholder='{ "name": 1 }'
              value={projection}
              onChange={(e) => setProjection(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Sort
            </label>
            <Input
              placeholder='{ "createdAt": -1 }'
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Skip
            </label>
            <Input
              type="number"
              min={0}
              value={skip}
              onChange={(e) => setSkip(parseInt(e.target.value) || 0)}
              className="text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Limit
            </label>
            <Input
              type="number"
              min={1}
              max={1000}
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 20)}
              className="text-sm"
            />
          </div>
        </div>
      )}

      {totalCount !== undefined && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {skip + 1} - {Math.min(skip + limit, totalCount)} of{' '}
            {totalCount.toLocaleString()} documents
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - limit))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={skip + limit >= totalCount}
              onClick={() => setSkip(skip + limit)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

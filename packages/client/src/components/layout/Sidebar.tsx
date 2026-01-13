import { useState } from 'react';
import { ChevronRight, ChevronDown, Database, FolderClosed, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useConnectionStore } from '@/stores/connection-store';
import { useUIStore } from '@/stores/ui-store';

interface SidebarProps {
  databases: { name: string; sizeOnDisk: number }[];
  collections: Map<string, { name: string; documentCount?: number }[]>;
  onRefresh: () => void;
  onSelectDatabase: (name: string) => void;
  onSelectCollection: (database: string, collection: string) => void;
  isLoading?: boolean;
}

export function Sidebar({
  databases,
  collections,
  onRefresh,
  onSelectDatabase,
  onSelectCollection,
  isLoading,
}: SidebarProps) {
  const [expandedDbs, setExpandedDbs] = useState<Set<string>>(new Set());
  const { selectedDatabase, selectedCollection } = useUIStore();
  const { getActiveConnection } = useConnectionStore();
  const activeConnection = getActiveConnection();

  const toggleDatabase = (name: string) => {
    const newExpanded = new Set(expandedDbs);
    if (newExpanded.has(name)) {
      newExpanded.delete(name);
    } else {
      newExpanded.add(name);
      onSelectDatabase(name);
    }
    setExpandedDbs(newExpanded);
  };

  return (
    <div className="h-full flex flex-col bg-card border-r">
      <div className="p-3 border-b flex items-center justify-between">
        <span className="text-sm font-medium truncate">
          {activeConnection?.name || 'Not connected'}
        </span>
        <Button variant="ghost" size="icon" onClick={onRefresh} disabled={isLoading}>
          <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {databases.map((db) => (
            <div key={db.name}>
              <button
                onClick={() => toggleDatabase(db.name)}
                className={cn(
                  'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent',
                  selectedDatabase === db.name && !selectedCollection && 'bg-accent'
                )}
              >
                {expandedDbs.has(db.name) ? (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0" />
                )}
                <Database className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{db.name}</span>
              </button>

              {expandedDbs.has(db.name) && collections.get(db.name) && (
                <div className="ml-6 mt-1 space-y-0.5">
                  {collections.get(db.name)!.map((col) => (
                    <button
                      key={col.name}
                      onClick={() => onSelectCollection(db.name, col.name)}
                      className={cn(
                        'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent',
                        selectedDatabase === db.name &&
                          selectedCollection === col.name &&
                          'bg-accent'
                      )}
                    >
                      <FolderClosed className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{col.name}</span>
                      {col.documentCount !== undefined && (
                        <span className="ml-auto text-xs text-muted-foreground">
                          {col.documentCount}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {databases.length === 0 && !isLoading && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No databases found
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

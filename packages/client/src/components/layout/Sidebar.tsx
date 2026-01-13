import { useState } from 'react';
import { ChevronRight, ChevronDown, Database, FolderClosed, RefreshCw, Plus, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useConnectionStore } from '@/stores/connection-store';
import { useUIStore } from '@/stores/ui-store';
import { CreateCollectionDialog } from '@/components/collections/CreateCollectionDialog';
import { DropCollectionDialog } from '@/components/collections/DropCollectionDialog';
import { RenameCollectionDialog } from '@/components/collections/RenameCollectionDialog';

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
  const [createDialogDb, setCreateDialogDb] = useState<string | null>(null);
  const [dropDialog, setDropDialog] = useState<{ database: string; collection: string } | null>(null);
  const [renameDialog, setRenameDialog] = useState<{ database: string; collection: string } | null>(null);

  const { selectedDatabase, selectedCollection, setSelectedCollection } = useUIStore();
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

  const handleCollectionDropped = () => {
    if (dropDialog && selectedCollection === dropDialog.collection) {
      setSelectedCollection(null);
    }
    onRefresh();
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
                    <div
                      key={col.name}
                      className={cn(
                        'group flex items-center gap-1 rounded hover:bg-accent',
                        selectedDatabase === db.name &&
                          selectedCollection === col.name &&
                          'bg-accent'
                      )}
                    >
                      <button
                        onClick={() => onSelectCollection(db.name, col.name)}
                        className="flex-1 flex items-center gap-2 px-2 py-1.5 text-sm"
                      >
                        <FolderClosed className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{col.name}</span>
                        {col.documentCount !== undefined && (
                          <span className="ml-auto text-xs text-muted-foreground">
                            {col.documentCount}
                          </span>
                        )}
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setRenameDialog({ database: db.name, collection: col.name })}
                          >
                            <Edit2 className="mr-2 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDropDialog({ database: db.name, collection: col.name })}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Drop
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                  <button
                    onClick={() => setCreateDialogDb(db.name)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>New Collection</span>
                  </button>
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

      {createDialogDb && (
        <CreateCollectionDialog
          open={!!createDialogDb}
          onOpenChange={(open) => !open && setCreateDialogDb(null)}
          database={createDialogDb}
          onSuccess={onRefresh}
        />
      )}

      {dropDialog && (
        <DropCollectionDialog
          open={!!dropDialog}
          onOpenChange={(open) => !open && setDropDialog(null)}
          database={dropDialog.database}
          collection={dropDialog.collection}
          onSuccess={handleCollectionDropped}
        />
      )}

      {renameDialog && (
        <RenameCollectionDialog
          open={!!renameDialog}
          onOpenChange={(open) => !open && setRenameDialog(null)}
          database={renameDialog.database}
          collection={renameDialog.collection}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}

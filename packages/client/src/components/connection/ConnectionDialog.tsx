import { useState } from 'react';
import { Loader2, Plug, Plus, Trash2 } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { useConnectionStore } from '@/stores/connection-store';
import { connectionApi } from '@/api/client';

interface ConnectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnect: () => void;
}

export function ConnectionDialog({ open, onOpenChange, onConnect }: ConnectionDialogProps) {
  const [name, setName] = useState('');
  const [connectionString, setConnectionString] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const {
    connections,
    addConnection,
    removeConnection,
    setActiveConnection,
    setServerInfo,
  } = useConnectionStore();

  const handleConnect = async (connString: string, connId?: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      const response = await connectionApi.connect(connString);

      let id = connId;
      if (!id) {
        id = addConnection({
          name: name || 'New Connection',
          connectionString: connString,
        });
      }

      setActiveConnection(id);
      setServerInfo(response.data.serverInfo);
      onConnect();
      onOpenChange(false);
      setName('');
      setConnectionString('');
      setShowNewForm(false);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleQuickConnect = (conn: typeof connections[0]) => {
    handleConnect(conn.connectionString, conn.id);
  };

  const handleNewConnection = () => {
    if (!connectionString.trim()) {
      setError('Connection string is required');
      return;
    }
    handleConnect(connectionString);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Connect to MongoDB</DialogTitle>
          <DialogDescription>
            Enter a connection string or select a saved connection
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}

        {!showNewForm && connections.length > 0 ? (
          <>
            <ScrollArea className="max-h-[300px]">
              <div className="space-y-2">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="flex items-center gap-2 p-3 rounded-md border hover:bg-accent cursor-pointer group"
                    onClick={() => handleQuickConnect(conn)}
                  >
                    <Plug className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{conn.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {conn.connectionString.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeConnection(conn.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowNewForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Connection
            </Button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Connection Name</label>
              <Input
                placeholder="My MongoDB"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Connection String</label>
              <Input
                placeholder="mongodb://localhost:27017"
                value={connectionString}
                onChange={(e) => setConnectionString(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Example: mongodb://user:password@localhost:27017/mydb
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          {showNewForm && connections.length > 0 && (
            <Button variant="ghost" onClick={() => setShowNewForm(false)}>
              Back
            </Button>
          )}
          {(showNewForm || connections.length === 0) && (
            <Button onClick={handleNewConnection} disabled={isConnecting}>
              {isConnecting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Connect
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

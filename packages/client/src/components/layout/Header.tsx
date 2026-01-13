import { Database, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConnectionStore } from '@/stores/connection-store';

export function Header() {
  const { serverInfo, activeConnectionId } = useConnectionStore();

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <Database className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold">MongoDB Viewer</h1>
        {serverInfo && (
          <span className="text-sm text-muted-foreground">
            v{serverInfo.version}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {activeConnectionId && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            Connected
          </div>
        )}
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}

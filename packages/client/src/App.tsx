import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MainContent } from '@/components/layout/MainContent';
import { ConnectionDialog } from '@/components/connection/ConnectionDialog';
import { DocumentTable } from '@/components/documents/DocumentTable';
import { QueryBar } from '@/components/query/QueryBar';
import { Button } from '@/components/ui/button';
import { useConnectionStore } from '@/stores/connection-store';
import { useUIStore } from '@/stores/ui-store';
import { useQueryStore } from '@/stores/query-store';
import { useDatabases, useCollections } from '@/hooks/useDatabases';
import { useDocuments } from '@/hooks/useDocuments';
import { Plug } from 'lucide-react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppContent() {
  const [showConnectionDialog, setShowConnectionDialog] = useState(false);
  const [collectionsMap, setCollectionsMap] = useState<Map<string, any[]>>(new Map());

  const { activeConnectionId } = useConnectionStore();
  const { selectedDatabase, selectedCollection, setSelectedDatabase, setSelectedCollection } = useUIStore();
  const { reset: resetQuery } = useQueryStore();

  const { data: databases = [], isLoading: loadingDatabases, refetch: refetchDatabases } = useDatabases();
  const { data: collections = [], isLoading: loadingCollections } = useCollections(selectedDatabase);
  const { data: documentResult, isLoading: loadingDocuments, refetch: refetchDocuments } = useDocuments(
    selectedDatabase,
    selectedCollection
  );

  useEffect(() => {
    if (selectedDatabase && collections.length > 0) {
      setCollectionsMap(prev => {
        const next = new Map(prev);
        next.set(selectedDatabase, collections);
        return next;
      });
    }
  }, [selectedDatabase, collections]);

  useEffect(() => {
    if (!activeConnectionId) {
      setShowConnectionDialog(true);
    }
  }, [activeConnectionId]);

  const handleSelectDatabase = (name: string) => {
    setSelectedDatabase(name);
  };

  const handleSelectCollection = (database: string, collection: string) => {
    setSelectedDatabase(database);
    setSelectedCollection(collection);
    resetQuery();
  };

  const handleConnect = () => {
    refetchDatabases();
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {activeConnectionId ? (
          <>
            <div className="w-64 shrink-0">
              <Sidebar
                databases={databases}
                collections={collectionsMap}
                onRefresh={() => refetchDatabases()}
                onSelectDatabase={handleSelectDatabase}
                onSelectCollection={handleSelectCollection}
                isLoading={loadingDatabases || loadingCollections}
              />
            </div>

            <MainContent>
              {selectedDatabase && selectedCollection && (
                <>
                  <div className="px-4 py-2 border-b bg-muted/30">
                    <span className="text-sm text-muted-foreground">
                      {selectedDatabase}
                    </span>
                    <span className="text-sm text-muted-foreground mx-2">/</span>
                    <span className="text-sm font-medium">{selectedCollection}</span>
                  </div>

                  <QueryBar
                    onExecute={() => refetchDocuments()}
                    isLoading={loadingDocuments}
                    totalCount={documentResult?.totalCount}
                  />

                  <div className="flex-1 overflow-hidden">
                    <DocumentTable
                      documents={documentResult?.documents || []}
                    />
                  </div>
                </>
              )}
            </MainContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Plug className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Not Connected</h2>
              <p className="text-muted-foreground mb-4">
                Connect to a MongoDB server to get started
              </p>
              <Button onClick={() => setShowConnectionDialog(true)}>
                Connect to MongoDB
              </Button>
            </div>
          </div>
        )}
      </div>

      <ConnectionDialog
        open={showConnectionDialog}
        onOpenChange={setShowConnectionDialog}
        onConnect={handleConnect}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;

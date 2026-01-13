import { useUIStore } from '@/stores/ui-store';

interface MainContentProps {
  children?: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  const { selectedDatabase, selectedCollection } = useUIStore();

  if (!selectedDatabase || !selectedCollection) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="text-lg">Select a collection to view documents</p>
          <p className="text-sm mt-2">
            Use the sidebar to navigate databases and collections
          </p>
        </div>
      </div>
    );
  }

  return <div className="flex-1 flex flex-col overflow-hidden">{children}</div>;
}

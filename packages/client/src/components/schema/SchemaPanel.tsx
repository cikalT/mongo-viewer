import { useState, useEffect } from 'react';
import { RefreshCw, ChevronRight, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { schemaApi } from '@/api/client';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/utils';

interface FieldInfo {
  types: Record<string, number>;
  count: number;
  hasNull: boolean;
  sample?: any;
  nestedFields?: Record<string, FieldInfo>;
}

interface SchemaResult {
  fields: Record<string, FieldInfo>;
  documentCount: number;
  sampleSize: number;
}

function FieldTypeTag({ type, count, total }: { type: string; count: number; total: number }) {
  const percentage = ((count / total) * 100).toFixed(0);
  const colorMap: Record<string, string> = {
    string: 'bg-green-500/20 text-green-600',
    number: 'bg-blue-500/20 text-blue-600',
    boolean: 'bg-purple-500/20 text-purple-600',
    object: 'bg-yellow-500/20 text-yellow-600',
    array: 'bg-orange-500/20 text-orange-600',
    ObjectId: 'bg-pink-500/20 text-pink-600',
    Date: 'bg-cyan-500/20 text-cyan-600',
    null: 'bg-gray-500/20 text-gray-600',
  };
  const color = colorMap[type] || 'bg-gray-500/20 text-gray-600';

  return (
    <span className={cn('text-xs px-2 py-0.5 rounded', color)}>
      {type} ({percentage}%)
    </span>
  );
}

function FieldRow({
  name,
  info,
  total,
  depth = 0,
}: {
  name: string;
  info: FieldInfo;
  total: number;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasNested = info.nestedFields && Object.keys(info.nestedFields).length > 0;
  const presence = ((info.count / total) * 100).toFixed(0);

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 py-2 hover:bg-accent/50 rounded px-2 cursor-pointer',
          depth > 0 && 'ml-4'
        )}
        onClick={() => hasNested && setExpanded(!expanded)}
      >
        {hasNested ? (
          expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" />
          )
        ) : (
          <div className="w-4" />
        )}
        <span className="font-mono text-sm font-medium">{name}</span>
        <div className="flex gap-1 flex-wrap">
          {Object.entries(info.types).map(([type, count]) => (
            <FieldTypeTag key={type} type={type} count={count} total={info.count} />
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{presence}%</span>
      </div>
      {expanded && info.nestedFields && (
        <div className="border-l-2 ml-4 border-muted">
          {Object.entries(info.nestedFields).map(([nestedName, nestedInfo]) => (
            <FieldRow
              key={nestedName}
              name={nestedName}
              info={nestedInfo}
              total={info.count}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SchemaPanel() {
  const [schema, setSchema] = useState<SchemaResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { selectedDatabase, selectedCollection } = useUIStore();

  const analyzeSchema = async () => {
    if (!selectedDatabase || !selectedCollection) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await schemaApi.analyze(selectedDatabase, selectedCollection, 100);
      setSchema(response.data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to analyze schema');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDatabase && selectedCollection) {
      analyzeSchema();
    }
  }, [selectedDatabase, selectedCollection]);

  if (!selectedDatabase || !selectedCollection) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Select a collection to view schema
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h3 className="font-medium">Schema Analysis</h3>
          {schema && (
            <p className="text-sm text-muted-foreground mt-1">
              Based on {schema.sampleSize} of {schema.documentCount.toLocaleString()} documents
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={analyzeSchema}
          disabled={isLoading}
        >
          <RefreshCw className={cn('h-4 w-4 mr-1', isLoading && 'animate-spin')} />
          {isLoading ? 'Analyzing...' : 'Refresh'}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          {error && (
            <div className="text-sm text-destructive p-3 bg-destructive/10 rounded-lg mb-4">
              {error}
            </div>
          )}

          {schema && schema.documentCount === 0 && (
            <div className="text-sm text-muted-foreground text-center py-8">
              Collection is empty
            </div>
          )}

          {schema && schema.documentCount > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 py-2 px-2 text-xs text-muted-foreground font-medium border-b">
                <div className="w-4" />
                <span className="flex-1">Field</span>
                <span>Types</span>
                <span className="w-12 text-right">Present</span>
              </div>
              {Object.entries(schema.fields)
                .sort(([a], [b]) => {
                  if (a === '_id') return -1;
                  if (b === '_id') return 1;
                  return a.localeCompare(b);
                })
                .map(([name, info]) => (
                  <FieldRow
                    key={name}
                    name={name}
                    info={info}
                    total={schema.sampleSize}
                  />
                ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

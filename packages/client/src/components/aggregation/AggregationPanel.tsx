import { useState } from 'react';
import { Play, Eye, Plus, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { aggregationApi } from '@/api/client';
import { useUIStore } from '@/stores/ui-store';
import { BsonValue } from '@/components/documents/BsonValue';

interface PipelineStage {
  id: string;
  operator: string;
  content: string;
}

const STAGE_TEMPLATES: Record<string, string> = {
  $match: '{\n  "field": "value"\n}',
  $project: '{\n  "field": 1,\n  "_id": 0\n}',
  $group: '{\n  "_id": "$field",\n  "count": { "$sum": 1 }\n}',
  $sort: '{\n  "field": -1\n}',
  $limit: '10',
  $skip: '0',
  $unwind: '"$arrayField"',
  $lookup: '{\n  "from": "collection",\n  "localField": "field",\n  "foreignField": "_id",\n  "as": "joined"\n}',
  $addFields: '{\n  "newField": { "$concat": ["$field1", " ", "$field2"] }\n}',
  $count: '"total"',
  $out: '"outputCollection"',
};

const OPERATORS = Object.keys(STAGE_TEMPLATES);

export function AggregationPanel() {
  const [stages, setStages] = useState<PipelineStage[]>([
    { id: '1', operator: '$match', content: STAGE_TEMPLATES.$match },
  ]);
  const [results, setResults] = useState<any[] | null>(null);
  const [explanation, setExplanation] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExplain, setShowExplain] = useState(false);

  const { selectedDatabase, selectedCollection } = useUIStore();

  const addStage = () => {
    const newId = Date.now().toString();
    setStages([
      ...stages,
      { id: newId, operator: '$match', content: STAGE_TEMPLATES.$match },
    ]);
  };

  const removeStage = (id: string) => {
    if (stages.length > 1) {
      setStages(stages.filter((s) => s.id !== id));
    }
  };

  const updateStage = (id: string, updates: Partial<PipelineStage>) => {
    setStages(
      stages.map((s) => {
        if (s.id === id) {
          const newStage = { ...s, ...updates };
          if (updates.operator && updates.operator !== s.operator) {
            newStage.content = STAGE_TEMPLATES[updates.operator] || '{}';
          }
          return newStage;
        }
        return s;
      })
    );
  };

  const buildPipeline = (): string => {
    const pipeline = stages.map((stage) => {
      try {
        const content = JSON.parse(stage.content);
        return { [stage.operator]: content };
      } catch {
        return { [stage.operator]: stage.content };
      }
    });
    return JSON.stringify(pipeline);
  };

  const handleExecute = async () => {
    if (!selectedDatabase || !selectedCollection) return;

    try {
      setIsLoading(true);
      setError(null);
      setResults(null);
      setExplanation(null);
      setShowExplain(false);

      const pipeline = buildPipeline();
      const response = await aggregationApi.execute(
        selectedDatabase,
        selectedCollection,
        pipeline
      );

      setResults(response.data.results);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to execute pipeline');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplain = async () => {
    if (!selectedDatabase || !selectedCollection) return;

    try {
      setIsLoading(true);
      setError(null);
      setResults(null);
      setExplanation(null);

      const pipeline = buildPipeline();
      const response = await aggregationApi.explain(
        selectedDatabase,
        selectedCollection,
        pipeline
      );

      setExplanation(response.data.explanation);
      setShowExplain(true);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to explain pipeline');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedDatabase || !selectedCollection) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Select a collection to use the aggregation pipeline builder
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-medium">Aggregation Pipeline</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExplain}
            disabled={isLoading}
          >
            <Eye className="h-4 w-4 mr-1" />
            Explain
          </Button>
          <Button size="sm" onClick={handleExecute} disabled={isLoading}>
            <Play className="h-4 w-4 mr-1" />
            {isLoading ? 'Running...' : 'Run'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Pipeline Builder */}
        <div className="w-1/2 border-r flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-3">
              {stages.map((stage, index) => (
                <div
                  key={stage.id}
                  className="border rounded-lg p-3 bg-card"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <span className="text-sm text-muted-foreground">
                      Stage {index + 1}
                    </span>
                    <select
                      value={stage.operator}
                      onChange={(e) =>
                        updateStage(stage.id, { operator: e.target.value })
                      }
                      className="h-8 px-2 rounded border bg-background text-sm font-mono"
                    >
                      {OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                    {stages.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto"
                        onClick={() => removeStage(stage.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <Textarea
                    value={stage.content}
                    onChange={(e) =>
                      updateStage(stage.id, { content: e.target.value })
                    }
                    className="font-mono text-sm min-h-[100px]"
                    placeholder="Stage content..."
                  />
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-4 border-t">
            <Button variant="outline" onClick={addStage} className="w-full">
              <Plus className="h-4 w-4 mr-1" />
              Add Stage
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="w-1/2 flex flex-col">
          <div className="p-3 border-b bg-muted/30">
            <span className="text-sm font-medium">
              {showExplain ? 'Execution Plan' : 'Results'}
            </span>
            {results && (
              <span className="text-sm text-muted-foreground ml-2">
                ({results.length} documents)
              </span>
            )}
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4">
              {error && (
                <div className="text-sm text-destructive p-3 bg-destructive/10 rounded-lg">
                  {error}
                </div>
              )}

              {showExplain && explanation && (
                <pre className="text-xs font-mono whitespace-pre-wrap bg-muted p-3 rounded-lg overflow-auto">
                  {JSON.stringify(explanation, null, 2)}
                </pre>
              )}

              {!showExplain && results && results.length === 0 && (
                <div className="text-sm text-muted-foreground text-center py-8">
                  No results
                </div>
              )}

              {!showExplain && results && results.length > 0 && (
                <div className="space-y-2">
                  {results.map((doc, i) => (
                    <div
                      key={i}
                      className="p-3 border rounded-lg bg-card text-sm"
                    >
                      <pre className="font-mono whitespace-pre-wrap overflow-auto">
                        {JSON.stringify(doc, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {!error && !results && !explanation && (
                <div className="text-sm text-muted-foreground text-center py-8">
                  Run the pipeline to see results
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}

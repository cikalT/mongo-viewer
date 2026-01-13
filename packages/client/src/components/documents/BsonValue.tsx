import { cn } from '@/lib/utils';

interface BsonValueProps {
  value: any;
  maxLength?: number;
}

export function BsonValue({ value, maxLength = 100 }: BsonValueProps) {
  if (value === null) {
    return <span className="text-muted-foreground italic">null</span>;
  }

  if (value === undefined) {
    return <span className="text-muted-foreground italic">undefined</span>;
  }

  if (value && value.$oid) {
    return (
      <span className="font-mono text-xs text-orange-600 dark:text-orange-400">
        ObjectId("{value.$oid}")
      </span>
    );
  }

  if (value && value.$date) {
    const date = new Date(value.$date);
    return (
      <span className="text-purple-600 dark:text-purple-400">
        {date.toISOString()}
      </span>
    );
  }

  if (value && value.$numberLong) {
    return (
      <span className="text-blue-600 dark:text-blue-400">
        {value.$numberLong}
      </span>
    );
  }

  if (typeof value === 'boolean') {
    return (
      <span className={cn(value ? 'text-green-600' : 'text-red-600')}>
        {value.toString()}
      </span>
    );
  }

  if (typeof value === 'number') {
    return <span className="text-blue-600 dark:text-blue-400">{value}</span>;
  }

  if (typeof value === 'string') {
    const displayValue = value.length > maxLength
      ? value.slice(0, maxLength) + '...'
      : value;
    return <span className="text-green-600 dark:text-green-400">"{displayValue}"</span>;
  }

  if (Array.isArray(value)) {
    return (
      <span className="text-muted-foreground">
        Array[{value.length}]
      </span>
    );
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return (
      <span className="text-muted-foreground">
        {'{'}...{keys.length} fields{'}'}
      </span>
    );
  }

  return <span>{String(value)}</span>;
}

import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';
import { Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BsonValue } from './BsonValue';
import { cn } from '@/lib/utils';

interface DocumentTableProps {
  documents: any[];
  onRowClick?: (document: any) => void;
  onEdit?: (document: any) => void;
  onDelete?: (document: any) => void;
  selectedId?: string;
}

export function DocumentTable({ documents, onRowClick, onEdit, onDelete, selectedId }: DocumentTableProps) {
  const columns = useMemo<ColumnDef<any>[]>(() => {
    const fieldSet = new Set<string>();
    documents.forEach((doc) => {
      Object.keys(doc).forEach((key) => fieldSet.add(key));
    });

    const fields = Array.from(fieldSet);
    const idIndex = fields.indexOf('_id');
    if (idIndex > 0) {
      fields.splice(idIndex, 1);
      fields.unshift('_id');
    }

    const dataColumns: ColumnDef<any>[] = fields.map((field) => ({
      accessorKey: field,
      header: field,
      cell: ({ getValue }) => <BsonValue value={getValue()} />,
      size: field === '_id' ? 220 : 150,
    }));

    const actionsColumn: ColumnDef<any> = {
      id: 'actions',
      header: '',
      size: 60,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(row.original);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(row.original);
              }}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    };

    return [...dataColumns, actionsColumn];
  }, [documents, onEdit, onDelete]);

  const table = useReactTable({
    data: documents,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (documents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No documents found
      </div>
    );
  }

  return (
    <ScrollArea className="h-full w-full">
      <div className="min-w-max">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-card z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-2 text-left text-sm font-medium text-muted-foreground"
                    style={{ width: header.getSize() }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const docId = row.original._id?.$oid || row.original._id;
              const isSelected = selectedId === docId;

              return (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row.original)}
                  className={cn(
                    'border-b hover:bg-accent cursor-pointer',
                    isSelected && 'bg-accent'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 py-2 text-sm"
                      style={{ maxWidth: cell.column.getSize() }}
                    >
                      <div className="truncate">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

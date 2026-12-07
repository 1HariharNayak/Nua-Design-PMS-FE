import { useId } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { TableSkeleton } from './LoadingState';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns = [],
  data = [],
  caption,
  keyExtractor = (row, idx) => row.id || row._id || idx,
  onRowClick,
  sortBy,
  sortDirection = 'asc',
  onSort,
  isLoading = false,
  emptyTitle = 'No records available',
  emptyDescription = 'Matching entries will appear here once data is loaded or created.',
  emptyIcon,
  emptyActionText,
  onEmptyAction,
  className = '',
}) {
  const captionId = useId();

  if (isLoading) {
    return <TableSkeleton columns={columns.length || 5} rows={5} />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionText={emptyActionText}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div
      className={`bg-card rounded-xl border border-hairline shadow-xs overflow-hidden ${className}`}
    >
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={caption ? captionId : undefined}
        aria-label={caption ? undefined : 'Data table'}
        className="nua-table-wrapper custom-scrollbar"
      >
        <table className="w-full text-left text-xs border-collapse">
          {caption && (
            <caption id={captionId} className="visually-hidden">
              {caption}
            </caption>
          )}

          <thead className="bg-canvas border-b border-hairline text-ink uppercase tracking-wider font-semibold text-[11px]">
            <tr>
              {columns.map((col) => {
                const isSorted = sortBy && sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`py-3.5 px-4 whitespace-nowrap ${col.headerClassName || ''}`}
                  >
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-ink hover:text-accent transition-colors cursor-pointer"
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-divider">
            {data.map((row, idx) => {
              const rowKey = keyExtractor(row, idx);
              return (
                <tr
                  key={rowKey}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'hover:bg-row-hover cursor-pointer group' : 'hover:bg-row-hover'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3 px-4 text-ink align-middle ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;

import React from 'react';

// Utility pour classes conditionnelles
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  isClickable?: boolean;
}

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
  isHeader?: boolean;
  align?: 'left' | 'center' | 'right';
}

interface TableHeadProps {
  children: React.ReactNode;
  className?: string;
}

interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

// Wrapper Table
export const Table: React.FC<TableProps> = ({ children, className = '' }) => (
  <div className={cn('w-full overflow-x-auto', className)}>
    <table className="min-w-full divide-y divide-gray-200">
      {children}
    </table>
  </div>
);

// Table Head
export const TableHead: React.FC<TableHeadProps> = ({ children, className = '' }) => (
  <thead className={cn('bg-gray-50', className)}>
    {children}
  </thead>
);

// Table Body
export const TableBody: React.FC<TableBodyProps> = ({ children, className = '' }) => (
  <tbody className={cn('bg-white divide-y divide-gray-200', className)}>
    {children}
  </tbody>
);

// Table Row
export const TableRow: React.FC<TableRowProps> = ({
  children,
  className = '',
  onClick,
  isClickable = false
}) => (
  <tr
    onClick={onClick}
    className={cn(
      'transition-colors',
      isClickable ? 'hover:bg-gray-50 cursor-pointer' : '',
      className
    )}
  >
    {children}
  </tr>
);

// Table Cell (header or body)
export const TableCell: React.FC<TableCellProps> = ({
  children,
  className = '',
  isHeader = false,
  align = 'left',
}) => {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  const common = cn(
    'px-6 py-4',
    alignClass[align],
    className
  );

  if (isHeader) {
    return (
      <th
        className={cn(
          common,
          'text-xs font-medium text-gray-500 uppercase tracking-wider'
        )}
      >
        {children}
      </th>
    );
  }

  return (
    <td className={cn(common, 'text-sm text-gray-700')}>
      {children}
    </td>
  );
};
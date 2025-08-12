import React from 'react';

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg'; // facultatif
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  footer,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  padding = 'md',
}) => {
  const hasHeader = title || subtitle;

  const paddingMap = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div className={cn(
      'bg-white rounded-lg border border-gray-200 shadow-sm',
      className
    )}>
      {hasHeader && (
        <div className={cn('border-b border-gray-200', paddingMap.sm, headerClassName)}>
          {title && <h3 className="text-lg font-medium text-gray-900">{title}</h3>}
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>
      )}
      <div className={cn(paddingMap[padding], bodyClassName)}>
        {children}
      </div>
      {footer && (
        <div className={cn('bg-gray-50 border-t border-gray-200', paddingMap.sm, footerClassName)}>
          {footer}
        </div>
      )}
    </div>
  );
};
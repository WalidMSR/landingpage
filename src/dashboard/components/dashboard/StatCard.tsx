import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Card } from '../ui-ortho/Card';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  change?: {
    value: number;
    isPositive: boolean;
  };
  prefix?: string;
  suffix?: string;
  helperText?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  change,
  prefix = '',
  suffix = '',
  helperText,
  className = '',
}) => {
  return (
    <Card className={`${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {prefix}
            {value}
            {suffix}
          </p>
          
          {change && (
            <div className="mt-2 flex items-center">
              {change.isPositive ? (
                <ArrowUp className="h-4 w-4 text-green-500" />
              ) : (
                <ArrowDown className="h-4 w-4 text-red-500" />
              )}
              <span 
                className={`text-sm font-medium ${
                  change.isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {change.value}%
              </span>
            </div>
          )}
          
          {helperText && (
            <p className="mt-1 text-xs text-gray-500">{helperText}</p>
          )}
        </div>
        
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="text-blue-600">{icon}</div>
        </div>
      </div>
    </Card>
  );
};
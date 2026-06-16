import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const padClass = { none: '', sm: 'p-2', md: 'p-4', lg: 'p-6' }[padding];
  return (
    <div className={`bg-white dark:bg-card-dark rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 ${padClass} ${className}`}>
      {children}
    </div>
  );
}

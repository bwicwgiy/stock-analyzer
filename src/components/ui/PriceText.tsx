import { useEffect, useRef, useState } from 'react';
import { formatPrice, getTrend } from '@/utils';

interface PriceTextProps {
  price: number;
  preClose?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PriceText({ price, preClose, size = 'md', className = '' }: PriceTextProps) {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevPrice = useRef(price);

  useEffect(() => {
    if (prevPrice.current !== price) {
      setFlash(price > prevPrice.current ? 'up' : 'down');
      prevPrice.current = price;
      const timer = setTimeout(() => setFlash(null), 300);
      return () => clearTimeout(timer);
    }
  }, [price]);

  const trend = preClose ? getTrend(price - preClose) : 'flat';
  const colorClass = trend === 'up' ? 'text-rise' : trend === 'down' ? 'text-fall' : 'text-flat';
  const flashClass = flash === 'up' ? 'bg-red-100 dark:bg-red-900/40' : flash === 'down' ? 'bg-green-100 dark:bg-green-900/40' : '';
  const sizeClass = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <span className={`font-mono tabular-nums ${sizeClass} ${colorClass} ${flashClass} transition-colors duration-300 rounded px-0.5 ${className}`}>
      {formatPrice(price)}
    </span>
  );
}

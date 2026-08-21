import type { HTMLAttributes, ReactNode } from 'react';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export function Badge({ children, variant = 'default', ...props }: BadgeProps) {
  return (
    <span data-variant={variant} {...props}>
      {children}
    </span>
  );
}

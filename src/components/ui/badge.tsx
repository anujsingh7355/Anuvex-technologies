import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-300',
        violet: 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
        warning: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300',
        destructive: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300',
        outline: 'border-border text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
